import { type RefObject, useEffect, useRef } from 'react';
import {
  AUTO_DEMO_PRODUCT_ID,
  AUTO_DEMO_TIMELINE,
  computeAutoDemoLampPose,
} from '../../config/autoDemoTimeline';
import type { SpatialUiDomRefs } from '../SpatialViewport';

interface SpatialCursorProps {
  /** 自动演示是否处于开启状态（包含等待 3D 场景就绪期间，用于立即隐藏并屏蔽真实鼠标） */
  autoDemoLocked?: boolean;
  /** 自动演示时间轴是否正在播放（驱动模拟光标按脚本移动、悬停与点击） */
  autoDemoPlaying?: boolean;
  /** 自动演示起始时间戳（performance.now()） */
  autoDemoStartMs?: number | null;
  /** 当前是否开启 IO 负向阻碍开关（决定模拟光标是否走开屏会场与关闭干扰弹窗轨迹） */
  autoDemoIoEnabled?: boolean;
  /** 共享空间 UI 引用，用于向 3D 镜头跟随同步当前模拟光标位置 */
  spatialUiRefs?: RefObject<SpatialUiDomRefs>;
}

/**
 * 匹配所有可点击/可交互元素（排除 3D 场景背景拖拽容器）
 */
const INTERACTIVE_SELECTOR = [
  'button:not(:disabled)',
  'a[href]',
  'input:not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  'label',
  '[role="button"]:not([aria-disabled="true"])',
  '[role="tab"]:not([aria-disabled="true"])',
  '[role="menuitem"]:not([aria-disabled="true"])',
  '[role="checkbox"]:not([aria-disabled="true"])',
  '[role="switch"]:not([aria-disabled="true"])',
  '[role="slider"]:not([aria-disabled="true"])',
  '[data-clickable="true"]',
  '.cursor-pointer',
].join(',');

/**
 * 以 36×36 高清基座配合缩放绘制，避免放大时边缘发虚：
 * - 默认：0.50 -> 18px
 * - 悬停可点击元素：0.70 -> ~25px（轻微弹性放大）
 * - 按下：继续放大一圈（悬停态 0.90 -> ~32px，非悬停态 0.72 -> ~26px）
 */
const BASE_SIZE_PX = 36;
const SCALE_DEFAULT = 0.5;
const SCALE_HOVER = 0.7;
const SCALE_PRESSED_HOVER = 0.9;
const SCALE_PRESSED_DEFAULT = 0.72;

/** 放大与缩小分别采用带轻微回弹的弹簧物理参数 */
const SPRING_EXPAND = { stiffness: 470, damping: 20 };
const SPRING_SHRINK = { stiffness: 420, damping: 22 };

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return target.closest(INTERACTIVE_SELECTOR) !== null;
}

function getElementCenter(
  selector: string,
  offsetXRatio = 0,
  offsetYRatio = 0
): { x: number; y: number } | null {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2) return null;
  return {
    x: rect.left + rect.width * (0.5 + offsetXRatio),
    y: rect.top + rect.height * (0.5 + offsetYRatio),
  };
}

interface AutoDemoCursorFrame {
  x: number;
  y: number;
  hover: boolean;
  pressed: boolean;
  /** 可选光标可见度（用于收尾阶段自然柔和收敛） */
  opacity?: number;
}

interface GazeWaypoint {
  /** 到达该注视点的时间戳（毫秒） */
  atMs: number;
  /** 在该点自然停顿端详的时长（毫秒），之后开始下一次扫视（saccade） */
  holdMs?: number;
  x: number;
  y: number;
}

function smootherstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * c * (c * (c * 6 - 15) + 10);
}

/**
 * 模拟人眼“注视（Fixation）-> 扫视（Saccade）-> 注视”的真实视线走向：
 * - 在注视点停留期间加入极微弱的生理微漂移（±3px），避免死板钉死；
 * - 扫视切换使用五次缓动曲线，起步果断、落点柔和缓冲。
 */
function sampleGazePath(
  elapsedMs: number,
  waypoints: readonly GazeWaypoint[]
): { x: number; y: number } {
  if (waypoints.length === 0) return { x: 0, y: 0 };
  const microX = Math.sin(elapsedMs * 0.0023) * 2.8 + Math.cos(elapsedMs * 0.0014) * 1.6;
  const microY = Math.cos(elapsedMs * 0.0019 + 0.7) * 2.2 + Math.sin(elapsedMs * 0.0011) * 1.4;

  const first = waypoints[0];
  if (elapsedMs <= first.atMs) {
    return { x: first.x + microX, y: first.y + microY };
  }

  for (let i = 0; i < waypoints.length - 1; i++) {
    const cur = waypoints[i];
    const next = waypoints[i + 1];
    const holdEndMs = Math.min(cur.atMs + (cur.holdMs ?? 0), next.atMs);
    if (elapsedMs <= holdEndMs) {
      return { x: cur.x + microX, y: cur.y + microY };
    }
    if (elapsedMs <= next.atMs) {
      const t = smootherstep01((elapsedMs - holdEndMs) / Math.max(next.atMs - holdEndMs, 1));
      // 扫视途中加一点自然手腕/眼动轻微弧度，避免笔直拉线
      const arcOffset = Math.sin(t * Math.PI) * ((i % 2 === 0 ? 1 : -1) * 8);
      return {
        x: cur.x + (next.x - cur.x) * t + microX * 0.4,
        y: cur.y + (next.y - cur.y) * t + arcOffset + microY * 0.4,
      };
    }
  }

  const last = waypoints[waypoints.length - 1];
  return { x: last.x + microX, y: last.y + microY };
}

function isInClickWindow(elapsedMs: number, triggerMs: number): boolean {
  return elapsedMs >= triggerMs - 110 && elapsedMs <= triggerMs + 140;
}

/**
 * 根据 70s 自动演示时间轴与实时 DOM 元素坐标，计算当前帧模拟光标的目标位置、悬停与按下状态
 */
function resolveAutoDemoCursorFrame(
  elapsedMs: number,
  ioEnabled: boolean
): AutoDemoCursorFrame {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const T = AUTO_DEMO_TIMELINE;

  const fallback = (pt: { x: number; y: number } | null, fx: number, fy: number) =>
    pt ?? { x: vw * fx, y: vh * fy };

  // 1. 开场自然环顾客厅 (0 -> 2.85s：右看茶几停顿 -> 左看窗光停顿) -> 移向桌面商城图标点击启动 (2.85s -> 4.02s)
  if (elapsedMs < T.LAUNCH_APP_MS + 420) {
    if (elapsedMs < 2_820) {
      const pt = sampleGazePath(elapsedMs, [
        { atMs: 0, holdMs: 180, x: vw * 0.54, y: vh * 0.52 },
        { atMs: 1_050, holdMs: 420, x: vw * 0.69, y: vh * 0.57 }, // 看右侧客厅茶几与环境
        { atMs: 2_380, holdMs: 400, x: vw * 0.34, y: vh * 0.44 }, // 扫视左侧落地窗光影
      ]);
      return { x: pt.x, y: pt.y, hover: false, pressed: false };
    }
    const appIcon = fallback(
      getElementCenter('button[aria-label^="打开"][aria-label$="应用"]'),
      0.5,
      0.46
    );
    return {
      x: appIcon.x,
      y: appIcon.y,
      hover: elapsedMs >= T.LAUNCH_APP_MS - 480,
      pressed: isInClickWindow(elapsedMs, T.LAUNCH_APP_MS),
    };
  }

  // 2. Phase 1 首页多屏翻阅逛货架 / IO 会场返回后再翻阅 -> 点击墨黑台灯打开详情 (4.02s -> 19.32s)
  if (elapsedMs < T.OPEN_DETAIL_MS + 320) {
    if (ioEnabled) {
      if (elapsedMs < T.IO_REDIRECT_PROMO_MS + 320) {
        const splashPt = fallback(getElementCenter('[data-node-id="375:673"]'), 0.5, 0.56);
        return {
          x: splashPt.x,
          y: splashPt.y + vh * 0.04,
          hover: elapsedMs >= T.IO_REDIRECT_PROMO_MS - 500,
          pressed: isInClickWindow(elapsedMs, T.IO_REDIRECT_PROMO_MS),
        };
      }
      if (elapsedMs < T.IO_RETURN_SHELF_MS + 320) {
        if (elapsedMs < T.IO_RETURN_SHELF_MS - 920) {
          // 活动会场视线逐行扫视：横幅 -> 左侧卡片 -> 右侧卡片 -> 发现误入准备返回
          const pt = sampleGazePath(elapsedMs, [
            { atMs: T.IO_REDIRECT_PROMO_MS + 320, holdMs: 360, x: vw * 0.5, y: vh * 0.36 },
            { atMs: T.IO_REDIRECT_PROMO_MS + 1_350, holdMs: 420, x: vw * 0.38, y: vh * 0.56 },
            { atMs: T.IO_REDIRECT_PROMO_MS + 2_450, holdMs: 420, x: vw * 0.63, y: vh * 0.54 },
            { atMs: T.IO_RETURN_SHELF_MS - 920, holdMs: 120, x: vw * 0.44, y: vh * 0.42 },
          ]);
          return { x: pt.x, y: pt.y, hover: false, pressed: false };
        }
        const returnBtn = fallback(getElementCenter('[data-node-id="461:1235"]'), 0.22, 0.2);
        return {
          x: returnBtn.x,
          y: returnBtn.y,
          hover: elapsedMs >= T.IO_RETURN_SHELF_MS - 480,
          pressed: isInClickWindow(elapsedMs, T.IO_RETURN_SHELF_MS),
        };
      }
      if (elapsedMs < T.IO_HIGHLIGHT_MS - 180) {
        // 返回货架后两屏翻阅：模拟人眼在不同商品列之间跳看 + 短暂停留
        const pt = sampleGazePath(elapsedMs, [
          { atMs: T.IO_RETURN_SHELF_MS + 320, holdMs: 300, x: vw * 0.36, y: vh * 0.46 },
          { atMs: T.IO_SHELF_SCROLL_1_MS + 420, holdMs: 480, x: vw * 0.62, y: vh * 0.52 },
          { atMs: T.IO_SHELF_SCROLL_2_MS - 120, holdMs: 360, x: vw * 0.4, y: vh * 0.55 },
          { atMs: T.IO_SHELF_SCROLL_2_MS + 900, holdMs: 420, x: vw * 0.54, y: vh * 0.49 },
          { atMs: T.IO_HIGHLIGHT_MS - 180, holdMs: 100, x: vw * 0.52, y: vh * 0.53 },
        ]);
        return { x: pt.x, y: pt.y, hover: false, pressed: false };
      }
    } else if (elapsedMs < T.NON_IO_HIGHLIGHT_MS - 180) {
      // 正向货架深度逛街：首屏看灵感海报与右上商品 -> 三屏逐行左右扫视卡片 -> 向下发现墨黑台灯
      const pt = sampleGazePath(elapsedMs, [
        { atMs: T.LAUNCH_APP_MS + 520, holdMs: 520, x: vw * 0.38, y: vh * 0.41 }, // 左上主视觉海报
        { atMs: 5_500, holdMs: 520, x: vw * 0.65, y: vh * 0.42 }, // 右上首行商品
        { atMs: 6_850, holdMs: 360, x: vw * 0.48, y: vh * 0.61 }, // 第二行中间卡片
        { atMs: 8_350, holdMs: 560, x: vw * 0.35, y: vh * 0.52 }, // 第一屏下滑后看左侧商品
        { atMs: 9_650, holdMs: 420, x: vw * 0.64, y: vh * 0.56 }, // 扫到右侧商品
        { atMs: 11_250, holdMs: 560, x: vw * 0.41, y: vh * 0.48 }, // 第二屏下滑看中左卡片
        { atMs: 12_550, holdMs: 450, x: vw * 0.66, y: vh * 0.53 }, // 扫视右列商品
        { atMs: 14_350, holdMs: 520, x: vw * 0.47, y: vh * 0.54 }, // 第三屏下滑，视线落回中列
        { atMs: T.NON_IO_HIGHLIGHT_MS - 180, holdMs: 120, x: vw * 0.51, y: vh * 0.52 },
      ]);
      return { x: pt.x, y: pt.y, hover: false, pressed: false };
    }

    // 移动到目标商品「音律氛围台灯（墨黑）」卡片，短暂停顿确认后点击进入详情
    const productCard = fallback(
      getElementCenter(`[data-product-id="${AUTO_DEMO_PRODUCT_ID}"]`),
      0.52,
      0.52
    );
    return {
      x: productCard.x,
      y: productCard.y,
      hover: elapsedMs >= (ioEnabled ? T.IO_HIGHLIGHT_MS + 420 : T.NON_IO_HIGHLIGHT_MS + 450),
      pressed: isInClickWindow(elapsedMs, T.OPEN_DETAIL_MS),
    };
  }

  // 3. Phase 2 商品详情页（默认墨黑） -> 关闭 IO 弹窗 -> 翻看多张场景/细节图 -> 右侧阅读参数评价 -> 点击 3D (19.32s -> 31.32s)
  if (elapsedMs < T.ENTER_3D_MS + 320) {
    if (ioEnabled && elapsedMs < T.IO_DISMISS_DETAIL_COUPON_MS + 320) {
      const closeBtn = getElementCenter('button[aria-label="关闭活动推广弹窗"]');
      if (closeBtn && elapsedMs >= T.IO_DISMISS_DETAIL_COUPON_MS - 900) {
        return {
          x: closeBtn.x,
          y: closeBtn.y,
          hover: elapsedMs >= T.IO_DISMISS_DETAIL_COUPON_MS - 420,
          pressed: isInClickWindow(elapsedMs, T.IO_DISMISS_DETAIL_COUPON_MS),
        };
      }
      return { x: vw * 0.54, y: vh * 0.45, hover: false, pressed: false };
    }

    // 3.1 端详左侧白底主图（灯罩 -> 灯座）后点击第 2 个圆点切换客厅场景图
    const galleryStage = fallback(getElementCenter('[data-node-id="171:2004"]'), 0.4, 0.5);
    if (elapsedMs < T.DETAIL_SLIDE_1_MS - 580) {
      const pt = sampleGazePath(elapsedMs, [
        { atMs: T.OPEN_DETAIL_MS + 320, holdMs: 480, x: galleryStage.x - vw * 0.02, y: galleryStage.y - vh * 0.06 },
        { atMs: T.DETAIL_SLIDE_1_MS - 580, holdMs: 360, x: galleryStage.x + vw * 0.02, y: galleryStage.y + vh * 0.05 },
      ]);
      return { x: pt.x, y: pt.y, hover: false, pressed: false };
    }

    if (elapsedMs < T.DETAIL_SLIDE_1_MS + 240) {
      const dot2 = fallback(
        getElementCenter('[data-node-id="178:2509"] button:nth-of-type(2)'),
        0.58,
        0.49
      );
      return {
        x: dot2.x,
        y: dot2.y,
        hover: elapsedMs >= T.DETAIL_SLIDE_1_MS - 360,
        pressed: isInClickWindow(elapsedMs, T.DETAIL_SLIDE_1_MS),
      };
    }

    // 3.2 回到画面中心欣赏客厅茶几场景图，随后点击第 3 个圆点看棚拍细节图
    if (elapsedMs < T.DETAIL_SLIDE_2_MS - 540) {
      const pt = sampleGazePath(elapsedMs, [
        { atMs: T.DETAIL_SLIDE_1_MS + 420, holdMs: 520, x: galleryStage.x - vw * 0.01, y: galleryStage.y - vh * 0.01 },
      ]);
      return { x: pt.x, y: pt.y, hover: false, pressed: false };
    }

    if (elapsedMs < T.DETAIL_SLIDE_2_MS + 240) {
      const dot3 = fallback(
        getElementCenter('[data-node-id="178:2509"] button:nth-of-type(3)'),
        0.58,
        0.51
      );
      return {
        x: dot3.x,
        y: dot3.y,
        hover: elapsedMs >= T.DETAIL_SLIDE_2_MS - 360,
        pressed: isInClickWindow(elapsedMs, T.DETAIL_SLIDE_2_MS),
      };
    }

    // 3.3 扫一眼第 3 张细节图后，视线自然向右横移进入右侧商品信息栏，模拟真实从左到右逐行阅读
    if (elapsedMs < T.ENTER_3D_MS - 920) {
      const asidePt = fallback(getElementCenter('[data-detail-aside-scroll="true"]'), 0.68, 0.48);
      const pt = sampleGazePath(elapsedMs, [
        { atMs: T.DETAIL_SLIDE_2_MS + 420, holdMs: 360, x: galleryStage.x + vw * 0.03, y: galleryStage.y - vh * 0.03 },
        // 横移至右侧栏：读标题与实付价格
        { atMs: T.DETAIL_SCROLL_MID_MS - 120, holdMs: 380, x: asidePt.x - vw * 0.045, y: asidePt.y - vh * 0.14 },
        { atMs: T.DETAIL_SCROLL_MID_MS + 450, holdMs: 360, x: asidePt.x + vw * 0.035, y: asidePt.y - vh * 0.06 },
        // 伴随第一段下滑阅读颜色/尺寸规格与卖点
        { atMs: T.DETAIL_SCROLL_MID_MS + 1_350, holdMs: 420, x: asidePt.x - vw * 0.04, y: asidePt.y + vh * 0.02 },
        // 伴随第二段下滑阅读评价与售后条款
        { atMs: T.DETAIL_SCROLL_BOTTOM_MS + 550, holdMs: 420, x: asidePt.x + vw * 0.03, y: asidePt.y + vh * 0.08 },
        { atMs: T.DETAIL_SCROLL_BOTTOM_MS + 1_450, holdMs: 360, x: asidePt.x - vw * 0.03, y: asidePt.y + vh * 0.1 },
        // 回滚至顶部，目光收回准备点 3D
        { atMs: T.DETAIL_SCROLL_UP_MS + 700, holdMs: 220, x: asidePt.x - vw * 0.02, y: asidePt.y - vh * 0.02 },
      ]);
      return { x: pt.x, y: pt.y, hover: false, pressed: false };
    }

    const mode3dBtn = fallback(
      getElementCenter('[aria-label="商品详情操作栏"] button:nth-of-type(2)'),
      0.47,
      0.83
    );
    return {
      x: mode3dBtn.x,
      y: mode3dBtn.y,
      hover: elapsedMs >= T.ENTER_3D_MS - 460,
      pressed: isInClickWindow(elapsedMs, T.ENTER_3D_MS),
    };
  }

  // 4. Phase 3 3D 重点观察墨黑台灯 -> 换陶土粉对比 -> 切回墨黑 -> 放桌面弧线绕看 -> 开灯 -> 退出 3D 返回详情页 (31.32s -> 51.02s)
  if (elapsedMs < T.EXIT_3D_TO_DETAIL_MS + 420) {
    // IO 3D 弹窗关闭
    if (
      ioEnabled &&
      elapsedMs >= T.IO_DISMISS_3D_COUPON_MS - 1_100 &&
      elapsedMs <= T.IO_DISMISS_3D_COUPON_MS + 420
    ) {
      const closeBtn = getElementCenter('button[aria-label="关闭活动推广弹窗"]');
      if (closeBtn) {
        return {
          x: closeBtn.x,
          y: closeBtn.y,
          hover: elapsedMs >= T.IO_DISMISS_3D_COUPON_MS - 420,
          pressed: isInClickWindow(elapsedMs, T.IO_DISMISS_3D_COUPON_MS),
        };
      }
    }

    // 分两段自然拖拽把玩墨黑台灯（中间松手停顿端详，避免生硬长按）(31.32s -> 37.8s)
    if (elapsedMs < T.SWITCH_COLOR_ALT_MS - 600) {
      const pose = computeAutoDemoLampPose(elapsedMs);
      const isStroke1 = elapsedMs >= 31_800 && elapsedMs <= 34_450;
      const isStroke2 = elapsedMs >= 35_150 && elapsedMs <= 37_500;
      return {
        x: vw * 0.36 + pose.yaw * vw * 0.065,
        y: vh * 0.5 + pose.pitch * vh * 0.14,
        hover: false,
        pressed: isStroke1 || isStroke2,
      };
    }

    // 点击配色第 2 项预览「陶土粉」对比 (37.8s -> 38.75s)
    if (elapsedMs < T.SWITCH_COLOR_ALT_MS + 350) {
      const altColorBtn = fallback(
        getElementCenter('[data-node-id="215:2390"] button:nth-of-type(2)'),
        0.58,
        0.9
      );
      return {
        x: altColorBtn.x,
        y: altColorBtn.y,
        hover: elapsedMs >= T.SWITCH_COLOR_ALT_MS - 420,
        pressed: isInClickWindow(elapsedMs, T.SWITCH_COLOR_ALT_MS),
      };
    }

    // 轻转查看陶土粉效果 (38.75s -> 39.65s)
    if (elapsedMs < T.SWITCH_COLOR_RESET_MS - 550) {
      const pose = computeAutoDemoLampPose(elapsedMs);
      return {
        x: vw * 0.37 + pose.yaw * vw * 0.06,
        y: vh * 0.5 + pose.pitch * vh * 0.1,
        hover: false,
        pressed: elapsedMs >= 38_850 && elapsedMs <= 39_550,
      };
    }

    // 切回默认第 1 项「墨黑」 (39.65s -> 40.55s)
    if (elapsedMs < T.SWITCH_COLOR_RESET_MS + 320) {
      const blackBtn = fallback(
        getElementCenter('[data-node-id="215:2390"] button:nth-of-type(1)'),
        0.55,
        0.9
      );
      return {
        x: blackBtn.x,
        y: blackBtn.y,
        hover: elapsedMs >= T.SWITCH_COLOR_RESET_MS - 400,
        pressed: isInClickWindow(elapsedMs, T.SWITCH_COLOR_RESET_MS),
      };
    }

    // 点击「桌面试摆」按钮 (40.55s -> 41.75s)
    if (elapsedMs < T.PLACE_ON_TABLE_MS + 340) {
      const tableBtn = fallback(getElementCenter('button[aria-label="桌面试摆"]'), 0.48, 0.9);
      return {
        x: tableBtn.x,
        y: tableBtn.y,
        hover: elapsedMs >= T.PLACE_ON_TABLE_MS - 450,
        pressed: isInClickWindow(elapsedMs, T.PLACE_ON_TABLE_MS),
      };
    }

    // 桌面轻转墨黑台灯与弧线侧看观察 (41.75s -> 45.35s)
    if (elapsedMs < T.TURN_LAMP_ON_MS - 850) {
      const pose = computeAutoDemoLampPose(elapsedMs);
      const isDraggingLamp = elapsedMs >= 42_900 && elapsedMs <= 45_250;
      return {
        x: vw * 0.38 + pose.yaw * vw * 0.075,
        y: vh * 0.54,
        hover: false,
        pressed: isDraggingLamp,
      };
    }

    // 点击台灯开关按钮 (45.35s -> 46.55s)
    if (elapsedMs < T.TURN_LAMP_ON_MS + 340) {
      const lampBtn = fallback(
        getElementCenter('button[aria-label="开启灯光"], button[aria-label="关闭灯光"]'),
        0.52,
        0.9
      );
      return {
        x: lampBtn.x,
        y: lampBtn.y,
        hover: elapsedMs >= T.TURN_LAMP_ON_MS - 450,
        pressed: isInClickWindow(elapsedMs, T.TURN_LAMP_ON_MS),
      };
    }

    // 亮灯态柔和回转展示 (46.55s -> 49.7s)
    if (elapsedMs < T.EXIT_3D_TO_DETAIL_MS - 900) {
      const pose = computeAutoDemoLampPose(elapsedMs);
      const isDraggingLamp = elapsedMs >= 47_200 && elapsedMs <= 49_550;
      return {
        x: vw * 0.38 + pose.yaw * vw * 0.075,
        y: vh * 0.53,
        hover: false,
        pressed: isDraggingLamp,
      };
    }

    // 点击 3D 工具栏右侧「退出 3D 预览」按钮，返回全宽商品详情页 (49.7s -> 51.02s)
    const exit3dBtn = fallback(
      getElementCenter('button[aria-label="退出 3D 预览"]'),
      0.66,
      0.9
    );
    return {
      x: exit3dBtn.x,
      y: exit3dBtn.y,
      hover: elapsedMs >= T.EXIT_3D_TO_DETAIL_MS - 450,
      pressed: isInClickWindow(elapsedMs, T.EXIT_3D_TO_DETAIL_MS),
    };
  }

  // 4.5 已回到全宽商品详情页 -> 目光确认商品后移至底部居中「购买 / 立即抢购」按钮点击下单 (51.02s -> 52.82s)
  if (elapsedMs < T.ENTER_CHECKOUT_MS + 320) {
    if (elapsedMs < T.ENTER_CHECKOUT_MS - 900) {
      return { x: vw * 0.52, y: vh * 0.54, hover: false, pressed: false };
    }
    const buyBtn = fallback(
      getElementCenter('[data-node-id="177:2436"] button:last-of-type'),
      0.59,
      0.83
    );
    return {
      x: buyBtn.x,
      y: buyBtn.y,
      hover: elapsedMs >= T.ENTER_CHECKOUT_MS - 450,
      pressed: isInClickWindow(elapsedMs, T.ENTER_CHECKOUT_MS),
    };
  }

  // 5. Phase 4 结算核对 -> 关闭 IO 弹窗 -> 点击付款 -> Optic ID 确认 -> 查看完成页 -> 点击关闭窗口回到客厅 (52.82s -> 70.0s)
  if (ioEnabled && elapsedMs < T.IO_DISMISS_CHECKOUT_COUPON_MS + 360) {
    const closeBtn = getElementCenter('button[aria-label="关闭活动推广弹窗"]');
    if (closeBtn && elapsedMs >= T.IO_DISMISS_CHECKOUT_COUPON_MS - 900) {
      return {
        x: closeBtn.x,
        y: closeBtn.y,
        hover: elapsedMs >= T.IO_DISMISS_CHECKOUT_COUPON_MS - 420,
        pressed: isInClickWindow(elapsedMs, T.IO_DISMISS_CHECKOUT_COUPON_MS),
      };
    }
    return { x: vw * 0.54, y: vh * 0.46, hover: false, pressed: false };
  }

  if (elapsedMs < T.OPEN_APPLE_PAY_MS - 920) {
    // 真实核对结算页：收货信息 -> 商品金额 -> 优惠/券包明细
    const baseStart = ioEnabled ? T.IO_DISMISS_CHECKOUT_COUPON_MS + 360 : T.ENTER_CHECKOUT_MS + 320;
    const pt = sampleGazePath(elapsedMs, [
      { atMs: baseStart, holdMs: 520, x: vw * 0.46, y: vh * 0.36 },
      { atMs: baseStart + 1_250, holdMs: 550, x: vw * 0.55, y: vh * 0.48 },
      { atMs: T.OPEN_APPLE_PAY_MS - 920, holdMs: 420, x: vw * 0.51, y: vh * 0.61 },
    ]);
    return { x: pt.x, y: pt.y, hover: false, pressed: false };
  }

  if (elapsedMs < T.OPEN_APPLE_PAY_MS + 340) {
    const payBtn = fallback(
      getElementCenter('[data-node-id="359:690"], [data-node-id="236:1560"]'),
      0.56,
      0.83
    );
    return {
      x: payBtn.x,
      y: payBtn.y,
      hover: elapsedMs >= T.OPEN_APPLE_PAY_MS - 450,
      pressed: isInClickWindow(elapsedMs, T.OPEN_APPLE_PAY_MS),
    };
  }

  if (elapsedMs < T.CONFIRM_APPLE_PAY_MS - 920) {
    // 核对 Apple Pay 弹窗：商户信息 -> 实付总额 -> 准备确认
    const pt = sampleGazePath(elapsedMs, [
      { atMs: T.OPEN_APPLE_PAY_MS + 420, holdMs: 520, x: vw * 0.48, y: vh * 0.4 },
      { atMs: T.OPEN_APPLE_PAY_MS + 1_650, holdMs: 580, x: vw * 0.52, y: vh * 0.51 },
      { atMs: T.CONFIRM_APPLE_PAY_MS - 920, holdMs: 280, x: vw * 0.5, y: vh * 0.59 },
    ]);
    return { x: pt.x, y: pt.y, hover: false, pressed: false };
  }

  if (elapsedMs < T.CONFIRM_APPLE_PAY_MS + 380) {
    const confirmBtn = fallback(
      getElementCenter('[data-node-id="486:884"], [data-node-id="485:848"]'),
      0.5,
      0.73
    );
    return {
      x: confirmBtn.x,
      y: confirmBtn.y,
      hover: elapsedMs >= T.CONFIRM_APPLE_PAY_MS - 450,
      pressed: isInClickWindow(elapsedMs, T.CONFIRM_APPLE_PAY_MS),
    };
  }

  // 5.5 从容查看「已下单」确认页：看一眼成功图标 -> 读订单摘要卡片 -> 移向「关闭窗口」点击退出 (63.78s -> 67.14s)
  if (elapsedMs < T.CLOSE_ORDER_COMPLETE_MS - 880) {
    const orderCard = fallback(getElementCenter('[data-node-id="237:1631"]'), 0.5, 0.53);
    const pt = sampleGazePath(elapsedMs, [
      { atMs: T.CONFIRM_APPLE_PAY_MS + 480, holdMs: 620, x: vw * 0.5, y: vh * 0.35 }, // 看已下单成功提示
      { atMs: T.CONFIRM_APPLE_PAY_MS + 1_650, holdMs: 560, x: orderCard.x - vw * 0.04, y: orderCard.y }, // 读订单商品信息
      { atMs: T.CLOSE_ORDER_COMPLETE_MS - 880, holdMs: 220, x: orderCard.x + vw * 0.05, y: orderCard.y + vh * 0.01 }, // 确认金额
    ]);
    return { x: pt.x, y: pt.y, hover: false, pressed: false };
  }

  if (elapsedMs < T.CLOSE_ORDER_COMPLETE_MS + 340) {
    const closeWindowBtn = fallback(
      getElementCenter('[data-node-id="237:1623"]'),
      0.43,
      0.69
    );
    return {
      x: closeWindowBtn.x,
      y: closeWindowBtn.y,
      hover: elapsedMs >= T.CLOSE_ORDER_COMPLETE_MS - 450,
      pressed: isInClickWindow(elapsedMs, T.CLOSE_ORDER_COMPLETE_MS),
    };
  }

  // 5.6 窗口关闭回到客厅：视线自然漂移到客厅放松停靠点，并随最后 1.2s 柔和淡出光标，实现安静自然的结尾
  const restPt = sampleGazePath(elapsedMs, [
    { atMs: T.CLOSE_ORDER_COMPLETE_MS + 340, holdMs: 200, x: vw * 0.45, y: vh * 0.66 },
    { atMs: 68_450, holdMs: 650, x: vw * 0.55, y: vh * 0.51 },
    { atMs: 69_800, holdMs: 200, x: vw * 0.52, y: vh * 0.5 },
  ]);
  const outroFade =
    elapsedMs > 68_700
      ? Math.max(0.25, 1 - smootherstep01((elapsedMs - 68_700) / 1_200) * 0.75)
      : 1;
  return {
    x: restPt.x,
    y: restPt.y,
    hover: false,
    pressed: false,
    opacity: outroFade,
  };
}

/**
 * 全局 visionOS 风格半透明圆点光标
 * - 高对比度半透明深灰芯 + 清晰白边（无 backdrop-filter，降低每帧合成开销）
 * - 悬停可点击内容时弹性放大，按下继续放大一圈，松手后带轻微弹簧效果缩回默认状态
 * - 开启自动演示时隐藏并屏蔽真实电脑光标，仅保留由 70s 时间轴驱动的模拟演示光标
 */
export function SpatialCursor({
  autoDemoLocked = false,
  autoDemoPlaying = false,
  autoDemoStartMs = null,
  autoDemoIoEnabled = false,
  spatialUiRefs,
}: SpatialCursorProps) {
  const cursorRef = useRef<HTMLDivElement>(null);

  // 自动演示期间：隐藏原生光标并彻底拦截真实鼠标的所有点击/悬停/滚轮交互（仍保留 Esc 键中止）
  useEffect(() => {
    const rootEl = document.documentElement;
    if (!autoDemoLocked) {
      rootEl.classList.remove('auto-demo-cursor-hidden');
      return;
    }

    rootEl.classList.add('auto-demo-cursor-hidden');
    const blockEvent = (e: Event) => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    const blockedEvents = [
      'pointerdown',
      'pointerup',
      'pointermove',
      'pointerover',
      'pointerenter',
      'pointerleave',
      'mousedown',
      'mouseup',
      'mousemove',
      'click',
      'dblclick',
      'contextmenu',
      'wheel',
      'touchstart',
      'touchmove',
      'touchend',
    ] as const;

    for (const type of blockedEvents) {
      window.addEventListener(type, blockEvent, { capture: true, passive: false });
    }

    return () => {
      rootEl.classList.remove('auto-demo-cursor-hidden');
      for (const type of blockedEvents) {
        window.removeEventListener(type, blockEvent, { capture: true });
      }
    };
  }, [autoDemoLocked]);

  // 常规用户交互光标（自动演示未开启时生效）
  useEffect(() => {
    if (autoDemoLocked) {
      const el = cursorRef.current;
      if (el && !autoDemoPlaying) {
        el.style.opacity = '0';
      }
      return;
    }

    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function' ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }

    const rootEl = document.documentElement;
    rootEl.classList.add('spatial-cursor-active');

    let x = -100;
    let y = -100;
    let visible = false;
    let isHoveringInteractive = false;
    let isPressed = false;

    let currentScale = SCALE_DEFAULT;
    let velocity = 0;
    let targetScale = SCALE_DEFAULT;
    let rafId: number | null = null;
    let postClickCheckRafId: number | null = null;
    let lastTimeMs = 0;

    const applyVisuals = () => {
      const el = cursorRef.current;
      if (!el) return;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${currentScale.toFixed(4)})`;
      el.style.opacity = visible ? '1' : '0';

      if (isPressed) {
        el.style.backgroundColor = 'rgba(42, 46, 54, 0.66)';
        el.style.borderColor = 'rgba(255, 255, 255, 0.98)';
        el.style.boxShadow =
          '0 4px 14px rgba(0, 0, 0, 0.32), 0 0 0 1px rgba(0, 0, 0, 0.18)';
      } else if (isHoveringInteractive) {
        el.style.backgroundColor = 'rgba(54, 58, 66, 0.56)';
        el.style.borderColor = 'rgba(255, 255, 255, 0.92)';
        el.style.boxShadow =
          '0 3px 11px rgba(0, 0, 0, 0.26), 0 0 0 1px rgba(0, 0, 0, 0.16)';
      } else {
        el.style.backgroundColor = 'rgba(68, 72, 80, 0.46)';
        el.style.borderColor = 'rgba(255, 255, 255, 0.85)';
        el.style.boxShadow =
          '0 2px 8px rgba(0, 0, 0, 0.22), 0 0 0 1px rgba(0, 0, 0, 0.14)';
      }
    };

    const resolveTargetScale = () => {
      if (isPressed) {
        return isHoveringInteractive ? SCALE_PRESSED_HOVER : SCALE_PRESSED_DEFAULT;
      }
      return isHoveringInteractive ? SCALE_HOVER : SCALE_DEFAULT;
    };

    const stepSpring = (now: number) => {
      const dt = lastTimeMs > 0 ? Math.min((now - lastTimeMs) / 1000, 0.032) : 1 / 60;
      lastTimeMs = now;

      const isExpanding = targetScale > currentScale;
      const { stiffness, damping } = isExpanding ? SPRING_EXPAND : SPRING_SHRINK;

      const force = stiffness * (targetScale - currentScale) - damping * velocity;
      velocity += force * dt;
      currentScale += velocity * dt;

      if (currentScale < 0.2) {
        currentScale = 0.2;
        velocity = 0;
      }

      const settled =
        Math.abs(targetScale - currentScale) < 0.0006 && Math.abs(velocity) < 0.0006;

      if (settled) {
        currentScale = targetScale;
        velocity = 0;
        rafId = null;
        lastTimeMs = 0;
        applyVisuals();
        return;
      }

      applyVisuals();
      rafId = window.requestAnimationFrame(stepSpring);
    };

    const syncTargetScale = () => {
      const nextTarget = resolveTargetScale();
      if (nextTarget !== targetScale) {
        targetScale = nextTarget;
        if (rafId === null) {
          lastTimeMs = performance.now();
          rafId = window.requestAnimationFrame(stepSpring);
        }
      }
      applyVisuals();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      x = e.clientX;
      y = e.clientY;
      visible = true;
      isHoveringInteractive = isInteractiveElement(e.target);
      syncTargetScale();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || (e.button !== 0 && e.button !== 2)) return;
      x = e.clientX;
      y = e.clientY;
      visible = true;
      isHoveringInteractive = isInteractiveElement(e.target);
      isPressed = true;
      syncTargetScale();
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      isPressed = false;
      isHoveringInteractive = isInteractiveElement(document.elementFromPoint(e.clientX, e.clientY));
      syncTargetScale();

      if (postClickCheckRafId !== null) {
        window.cancelAnimationFrame(postClickCheckRafId);
      }
      postClickCheckRafId = window.requestAnimationFrame(() => {
        postClickCheckRafId = null;
        if (!visible) return;
        isHoveringInteractive = isInteractiveElement(document.elementFromPoint(x, y));
        syncTargetScale();
      });
    };

    const handlePointerLeaveWindow = () => {
      visible = false;
      isPressed = false;
      isHoveringInteractive = false;
      syncTargetScale();
    };

    window.addEventListener('pointermove', handlePointerMove, { capture: true, passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { capture: true, passive: true });
    window.addEventListener('pointerup', handlePointerUp, { capture: true, passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { capture: true, passive: true });
    document.addEventListener('mouseleave', handlePointerLeaveWindow);
    window.addEventListener('blur', handlePointerLeaveWindow);

    return () => {
      rootEl.classList.remove('spatial-cursor-active');
      window.removeEventListener('pointermove', handlePointerMove, { capture: true });
      window.removeEventListener('pointerdown', handlePointerDown, { capture: true });
      window.removeEventListener('pointerup', handlePointerUp, { capture: true });
      window.removeEventListener('pointercancel', handlePointerUp, { capture: true });
      document.removeEventListener('mouseleave', handlePointerLeaveWindow);
      window.removeEventListener('blur', handlePointerLeaveWindow);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (postClickCheckRafId !== null) {
        window.cancelAnimationFrame(postClickCheckRafId);
      }
    };
  }, [autoDemoLocked, autoDemoPlaying]);

  // 自动演示模拟光标动画循环（独立于真实鼠标，按 70s 时间轴以“注视+扫视”节奏平滑移动并触发悬停/点击弹簧动效）
  useEffect(() => {
    if (!autoDemoPlaying || autoDemoStartMs === null) {
      return;
    }

    let curX = window.innerWidth * 0.54;
    let curY = window.innerHeight * 0.52;
    let curScale = SCALE_DEFAULT;
    let scaleVelocity = 0;
    let lastNow = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - lastNow) / 1000, 0.001), 0.032);
      lastNow = now;

      const elapsedMs = Math.max(0, now - autoDemoStartMs);
      const frame = resolveAutoDemoCursorFrame(elapsedMs, autoDemoIoEnabled);

      // 眼动/手势阻尼：扫视果断、落点柔和，模拟真实视线领先头部转动
      const moveAlpha = 1 - Math.exp(-8.2 * dt);
      curX += (frame.x - curX) * moveAlpha;
      curY += (frame.y - curY) * moveAlpha;

      if (spatialUiRefs?.current?.demoCursorNorm) {
        const nx = (curX / Math.max(window.innerWidth, 1)) * 2 - 1;
        const ny = (curY / Math.max(window.innerHeight, 1)) * 2 - 1;
        spatialUiRefs.current.demoCursorNorm.x = Math.max(-1, Math.min(1, nx));
        spatialUiRefs.current.demoCursorNorm.y = Math.max(-1, Math.min(1, ny));
      }

      const distToTarget = Math.hypot(frame.x - curX, frame.y - curY);
      const isHoverActive = frame.hover && distToTarget < 42;
      const targetScale = frame.pressed
        ? isHoverActive
          ? SCALE_PRESSED_HOVER
          : SCALE_PRESSED_DEFAULT
        : isHoverActive
          ? SCALE_HOVER
          : SCALE_DEFAULT;

      const isExpanding = targetScale > curScale;
      const { stiffness, damping } = isExpanding ? SPRING_EXPAND : SPRING_SHRINK;
      const force = stiffness * (targetScale - curScale) - damping * scaleVelocity;
      scaleVelocity += force * dt;
      curScale += scaleVelocity * dt;
      if (curScale < 0.2) {
        curScale = 0.2;
        scaleVelocity = 0;
      }

      const el = cursorRef.current;
      if (el) {
        el.style.opacity = String(frame.opacity ?? 1);
        el.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${curScale.toFixed(4)})`;
        if (frame.pressed) {
          el.style.backgroundColor = 'rgba(42, 46, 54, 0.66)';
          el.style.borderColor = 'rgba(255, 255, 255, 0.98)';
          el.style.boxShadow =
            '0 4px 14px rgba(0, 0, 0, 0.32), 0 0 0 1px rgba(0, 0, 0, 0.18)';
        } else if (isHoverActive) {
          el.style.backgroundColor = 'rgba(54, 58, 66, 0.56)';
          el.style.borderColor = 'rgba(255, 255, 255, 0.92)';
          el.style.boxShadow =
            '0 3px 11px rgba(0, 0, 0, 0.26), 0 0 0 1px rgba(0, 0, 0, 0.16)';
        } else {
          el.style.backgroundColor = 'rgba(68, 72, 80, 0.46)';
          el.style.borderColor = 'rgba(255, 255, 255, 0.85)';
          el.style.boxShadow =
            '0 2px 8px rgba(0, 0, 0, 0.22), 0 0 0 1px rgba(0, 0, 0, 0.14)';
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (spatialUiRefs?.current?.demoCursorNorm) {
        spatialUiRefs.current.demoCursorNorm.x = 0;
        spatialUiRefs.current.demoCursorNorm.y = 0;
      }
    };
  }, [autoDemoPlaying, autoDemoStartMs, autoDemoIoEnabled, spatialUiRefs]);

  return (
    <>
      {/* 自动演示期间全屏透明屏蔽层：阻止真实电脑光标触发底层任何 :hover 态或调试栏显隐 */}
      {autoDemoLocked && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[99990] pointer-events-auto"
          style={{ backgroundColor: 'transparent' }}
        />
      )}

      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[99999] rounded-full border-[1.5px] will-change-transform"
        style={{
          width: `${BASE_SIZE_PX}px`,
          height: `${BASE_SIZE_PX}px`,
          opacity: 0,
          backgroundColor: 'rgba(68, 72, 80, 0.46)',
          borderColor: 'rgba(255, 255, 255, 0.85)',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.22), 0 0 0 1px rgba(0, 0, 0, 0.14)',
          transition:
            'opacity 150ms ease-out, background-color 180ms ease-out, border-color 180ms ease-out, box-shadow 180ms ease-out',
        }}
      />
    </>
  );
}
