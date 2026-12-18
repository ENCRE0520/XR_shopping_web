import type { NegativeDimensionsState } from './stageConfig';

export const AUTO_DEMO_DURATION_MS = 70_000;
export const AUTO_DEMO_PRODUCT_ID = 'lamp-acoustic-glow';

/**
 * 8 组实验条件严格对齐的 70 秒自动演示里程碑（毫秒）
 * - 无论 VD/IO/DI 如何组合，四个核心阶段（环顾逛货架 -> 详情看图深读 -> 3D 重点观察墨黑台灯与试摆 -> 详情页下单支付与从容收尾）
 *   起止时间戳完全一致，确保跨条件录屏的浏览节奏与停留时长可重复。
 */
export const AUTO_DEMO_TIMELINE = {
  TOTAL_MS: AUTO_DEMO_DURATION_MS,
  // Phase 1 (0.0s -> 19.0s): 自然环顾客厅 -> 启动应用 -> 首页多屏翻阅浏览商品（或 IO 误触会场返回后再翻阅） -> 选中墨黑台灯
  SCENE_LOOK_END_MS: 3_400,
  LAUNCH_APP_MS: 3_600,
  IO_REDIRECT_PROMO_MS: 5_800,
  IO_RETURN_SHELF_MS: 10_200,
  IO_SHELF_SCROLL_1_MS: 11_400,
  IO_SHELF_SCROLL_2_MS: 13_800,
  IO_HIGHLIGHT_MS: 16_000,
  NON_IO_SHELF_SCROLL_1_MS: 7_400,
  NON_IO_SHELF_SCROLL_2_MS: 10_200,
  NON_IO_SHELF_SCROLL_3_MS: 13_200,
  NON_IO_HIGHLIGHT_MS: 15_800,
  OPEN_DETAIL_MS: 19_000,
  // Phase 2 (19.0s -> 31.0s): 详情主屏（默认墨黑） -> 关闭 IO 弹窗 -> 翻看多张场景/细节图 -> 分段阅读参数、评价与售后条款
  IO_DISMISS_DETAIL_COUPON_MS: 21_200,
  DETAIL_SLIDE_1_MS: 22_000,
  DETAIL_SLIDE_2_MS: 23_600,
  DETAIL_SCROLL_MID_MS: 25_000,
  DETAIL_SCROLL_BOTTOM_MS: 27_200,
  DETAIL_SCROLL_UP_MS: 29_200,
  // Phase 3 (31.0s -> 52.5s): 3D 重点观察墨黑台灯（分步旋转/俯仰/推近） -> 轻看陶土粉对比 -> 切回墨黑 -> 桌面试摆弧线绕看 -> 开灯 -> 退出 3D 返回详情页
  ENTER_3D_MS: 31_000,
  IO_DISMISS_3D_COUPON_MS: 33_800,
  SWITCH_COLOR_ALT_MS: 38_400,
  SWITCH_COLOR_RESET_MS: 40_200,
  PLACE_ON_TABLE_MS: 41_400,
  TURN_LAMP_ON_MS: 46_200,
  EXIT_3D_TO_DETAIL_MS: 50_600,
  // Phase 4 (52.5s -> 70.0s): 详情页点击购买 -> 核对结算 -> 关闭 IO 弹窗 -> Optic ID 确认 -> 从容查看下单成功页 -> 关闭窗口回到客厅收尾
  ENTER_CHECKOUT_MS: 52_500,
  IO_DISMISS_CHECKOUT_COUPON_MS: 55_000,
  OPEN_APPLE_PAY_MS: 59_200,
  CONFIRM_APPLE_PAY_MS: 63_400,
  CLOSE_ORDER_COMPLETE_MS: 66_800,
} as const;

/**
 * 五次多项式缓动（C² 连续，起止加速度均为 0），彻底消除分段衔接时的生硬顿挫感
 */
function smootherstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * c * (c * (c * 6 - 15) + 10);
}

function lerpSegment(
  elapsedMs: number,
  startMs: number,
  endMs: number,
  from: number,
  to: number
): number {
  if (elapsedMs <= startMs) return from;
  if (elapsedMs >= endMs) return to;
  const t = smootherstep01((elapsedMs - startMs) / Math.max(endMs - startMs, 1));
  return from + (to - from) * t;
}

/**
 * 平滑包络函数：在 [startMs, endMs] 区间内以 C² 曲线从 0 缓升至 1 再缓降至 0
 */
function smoothWindow(
  elapsedMs: number,
  startMs: number,
  fadeInEndMs: number,
  fadeOutStartMs: number,
  endMs: number
): number {
  if (elapsedMs <= startMs || elapsedMs >= endMs) return 0;
  if (elapsedMs < fadeInEndMs) {
    return smootherstep01((elapsedMs - startMs) / Math.max(fadeInEndMs - startMs, 1));
  }
  if (elapsedMs > fadeOutStartMs) {
    return 1 - smootherstep01((elapsedMs - fadeOutStartMs) / Math.max(endMs - fadeOutStartMs, 1));
  }
  return 1;
}

export interface AutoDemoLampPose {
  yaw: number;
  pitch: number;
  scale: number;
}

/**
 * 计算 3D 模型预览阶段的自然分步把玩姿态（水平旋转 yaw + 俯仰观察 pitch + 推近缩放 scale）：
 * - 以默认「墨黑」台灯为核心，加入真实用户的停顿端详与惯性余韵，避免机械往复摆动；
 * - 居中把玩分两段：柔和右转微俯推近细看磨砂灯罩与墨黑机身 -> 停顿 -> 回扫看另一侧与底座；
 * - 切陶土粉快速对比后立刻切回墨黑，落桌后配合柔和单程绕桌弧线观察接地与开灯漫射。
 */
export function computeAutoDemoLampPose(elapsedMs: number): AutoDemoLampPose {
  // 进入 3D 后先自然静置片刻看正面全貌 (31.0s -> 31.8s)
  if (elapsedMs <= 31_800) {
    return { yaw: 0, pitch: 0, scale: 1 };
  }
  // 1) 第一段把玩墨黑台灯：柔和右转至 3/4 侧面 + 轻俯看灯罩顶部 + 缓缓推近 (31.8s -> 34.5s)
  if (elapsedMs <= 34_500) {
    return {
      yaw: lerpSegment(elapsedMs, 31_800, 34_500, 0, 1.18),
      pitch: lerpSegment(elapsedMs, 32_200, 34_400, 0, 0.22),
      scale: lerpSegment(elapsedMs, 32_400, 34_400, 1, 1.2),
    };
  }
  // 短暂停留端详墨黑哑光质感与磨砂玻璃过渡 (34.5s -> 35.15s)
  if (elapsedMs <= 35_150) {
    return { yaw: 1.18, pitch: 0.22, scale: 1.2 };
  }
  // 2) 第二段回扫：一边拉回原尺寸，一边从容转向左侧 3/4 并微仰看底座声学网罩 (35.15s -> 37.55s)
  if (elapsedMs <= 37_550) {
    return {
      yaw: lerpSegment(elapsedMs, 35_150, 37_550, 1.18, -0.92),
      pitch: lerpSegment(elapsedMs, 35_300, 37_400, 0.22, -0.14),
      scale: lerpSegment(elapsedMs, 35_150, 36_800, 1.2, 1),
    };
  }
  // 停留准备点击配色对比 (37.55s -> 38.65s)
  if (elapsedMs <= 38_650) {
    return { yaw: -0.92, pitch: -0.14, scale: 1 };
  }
  // 3) 切换陶土粉配色后轻轻转向正面偏右对比一下 (38.65s -> 39.95s)
  if (elapsedMs <= 39_950) {
    return {
      yaw: lerpSegment(elapsedMs, 38_650, 39_950, -0.92, -0.25),
      pitch: lerpSegment(elapsedMs, 38_650, 39_700, -0.14, 0.04),
      scale: 1,
    };
  }
  // 切回墨黑并柔和归正，准备落桌 (39.95s -> 41.25s)
  if (elapsedMs <= 41_250) {
    return {
      yaw: lerpSegment(elapsedMs, 40_100, 41_250, -0.25, 0),
      pitch: lerpSegment(elapsedMs, 40_100, 41_250, 0.04, 0),
      scale: 1,
    };
  }

  // 落桌过渡保持稳定正面 (41.25s -> 42.9s)
  if (elapsedMs <= 42_900) {
    return { yaw: 0, pitch: 0, scale: 1 };
  }
  // 4) 桌面轻转墨黑台灯检查底座接地与边缘反光 (42.9s -> 45.3s)
  if (elapsedMs <= 45_300) {
    return {
      yaw: lerpSegment(elapsedMs, 42_900, 45_300, 0, -0.78),
      pitch: 0,
      scale: 1,
    };
  }
  // 开灯前后短暂停顿，让暖光漫射瞬间清晰可见 (45.3s -> 47.2s)
  if (elapsedMs <= 47_200) {
    return { yaw: -0.78, pitch: 0, scale: 1 };
  }
  // 亮灯态柔和回转展示暖光下的墨黑机身质感 (47.2s -> 49.6s)
  if (elapsedMs <= 49_600) {
    return {
      yaw: lerpSegment(elapsedMs, 47_200, 49_600, -0.78, 0.24),
      pitch: 0,
      scale: 1,
    };
  }
  return { yaw: 0.24, pitch: 0, scale: 1 };
}

/**
 * 兼容导出：返回当前帧的台灯水平偏航角（弧度）
 */
export function computeAutoDemoYaw(elapsedMs: number): number {
  return computeAutoDemoLampPose(elapsedMs).yaw;
}

export interface AutoDemoCameraPose {
  /** 第一人称原地左右转头偏移（弧度，正值向左、负值向右） */
  dragYaw: number;
  /** 第一人称原地上下抬头/低头偏移（弧度，正值向上、负值向下） */
  dragPitch: number;
  /** 绕客厅茶几中心公转水平角（弧度，用于桌面试摆时侧身观察） */
  orbitAzimuth: number;
  /** 绕客厅茶几中心公转俯仰角（弧度） */
  orbitElevation: number;
}

const DEG_TO_RAD = Math.PI / 180;

/**
 * 计算自动演示期间的第一人称自然头部/身体观察镜头：
 * - 开场 0–3.45s：柔和右看茶几 -> 注视停顿 -> 平滑左看落地窗光 -> 停顿 -> 柔和回正
 * - 全程拟人头部/身体姿态耦合：
 *   1) 多频非整数倍有机呼吸与重心微晃（消除机械正弦节拍感）；
 *   2) 浏览货架时随视线轻轻低头扫视；看详情左图时头部微向左转，读右侧参数评价时柔和转向右侧并轻微低头阅读；
 *   3) 3D 居中把玩时微微向左倾斜专注观察模型；桌面试摆时单程大弧线侧身绕看并伴随开灯停顿；
 *   4) 下单完成后点击「关闭窗口」回到客厅，镜头放松舒缓回望客厅并平稳定格，杜绝戛然而止。
 */
export function computeAutoDemoCamera(elapsedMs: number): AutoDemoCameraPose {
  const sec = elapsedMs / 1000;
  // 三频非整数倍极轻幅有机呼吸 + 身体重心微晃（末尾 68.2s–70s 逐渐收敛平稳）
  const settleFade =
    elapsedMs > 68_000 ? 1 - smootherstep01((elapsedMs - 68_000) / 2_000) * 0.65 : 1;
  const breathYaw =
    (Math.sin(sec * 0.37) * 0.32 +
      Math.sin(sec * 0.21 + 1.15) * 0.24 +
      Math.cos(sec * 0.13 + 0.4) * 0.14) *
    DEG_TO_RAD *
    settleFade;
  const breathPitch =
    (Math.sin(sec * 0.29 + 0.6) * 0.18 +
      Math.cos(sec * 0.16 + 0.3) * 0.12 +
      Math.sin(sec * 0.11) * 0.08) *
    DEG_TO_RAD *
    settleFade;

  // 1. 开场客厅自然环顾（0.0s -> 3.45s，含注视停顿）
  if (elapsedMs < 1_150) {
    return {
      dragYaw: lerpSegment(elapsedMs, 150, 1_150, 0, -5.4 * DEG_TO_RAD),
      dragPitch: lerpSegment(elapsedMs, 150, 1_150, 0, -1.25 * DEG_TO_RAD),
      orbitAzimuth: 0,
      orbitElevation: 0,
    };
  }
  if (elapsedMs < 1_520) {
    // 右侧自然注视停顿（看茶几与推拉门方向）
    return {
      dragYaw: -5.4 * DEG_TO_RAD,
      dragPitch: -1.25 * DEG_TO_RAD,
      orbitAzimuth: 0,
      orbitElevation: 0,
    };
  }
  if (elapsedMs < 2_560) {
    return {
      dragYaw: lerpSegment(elapsedMs, 1_520, 2_560, -5.4 * DEG_TO_RAD, 4.0 * DEG_TO_RAD),
      dragPitch: lerpSegment(elapsedMs, 1_520, 2_560, -1.25 * DEG_TO_RAD, 1.45 * DEG_TO_RAD),
      orbitAzimuth: 0,
      orbitElevation: 0,
    };
  }
  if (elapsedMs < 2_840) {
    // 左侧短暂停留（看落地窗日光方向）
    return {
      dragYaw: 4.0 * DEG_TO_RAD,
      dragPitch: 1.45 * DEG_TO_RAD,
      orbitAzimuth: 0,
      orbitElevation: 0,
    };
  }
  if (elapsedMs < 3_450) {
    return {
      dragYaw: lerpSegment(elapsedMs, 2_840, 3_450, 4.0 * DEG_TO_RAD, breathYaw),
      dragPitch: lerpSegment(elapsedMs, 2_840, 3_450, 1.45 * DEG_TO_RAD, breathPitch),
      orbitAzimuth: 0,
      orbitElevation: 0,
    };
  }

  // 2. 3D 桌面试摆从容绕看（42.4s -> 50.5s：单程舒缓弧线 + 注视停顿，退出 3D 前柔和回正）
  if (elapsedMs >= 42_400 && elapsedMs <= 50_500) {
    let orbitAzimuth = 0;
    let orbitElevation = 0;
    if (elapsedMs < 45_000) {
      // 柔和移至右前方 3/4 视角微俯观察接地
      orbitAzimuth = lerpSegment(elapsedMs, 42_400, 45_000, 0, 12.5 * DEG_TO_RAD);
      orbitElevation = lerpSegment(elapsedMs, 42_400, 45_000, 0, 4.4 * DEG_TO_RAD);
    } else if (elapsedMs < 45_900) {
      // 停顿端详
      orbitAzimuth = 12.5 * DEG_TO_RAD;
      orbitElevation = 4.4 * DEG_TO_RAD;
    } else if (elapsedMs < 48_800) {
      // 伴随开灯缓缓弧线移至左前方，感受暖光在木桌上的漫射变化
      orbitAzimuth = lerpSegment(
        elapsedMs,
        45_900,
        48_800,
        12.5 * DEG_TO_RAD,
        -9.5 * DEG_TO_RAD
      );
      orbitElevation = lerpSegment(
        elapsedMs,
        45_900,
        48_800,
        4.4 * DEG_TO_RAD,
        2.6 * DEG_TO_RAD
      );
    } else if (elapsedMs < 49_350) {
      // 左侧短暂停留
      orbitAzimuth = -9.5 * DEG_TO_RAD;
      orbitElevation = 2.6 * DEG_TO_RAD;
    } else {
      // 准备退出 3D 返回详情页，柔和归位
      orbitAzimuth = lerpSegment(elapsedMs, 49_350, 50_500, -9.5 * DEG_TO_RAD, 0);
      orbitElevation = lerpSegment(elapsedMs, 49_350, 50_500, 2.6 * DEG_TO_RAD, 0);
    }
    return {
      dragYaw: 0,
      dragPitch: 0,
      orbitAzimuth,
      orbitElevation,
    };
  }

  // 3. 关闭窗口后的客厅放松收尾（66.8s -> 70.0s）：柔和偏头看一眼客厅与茶几，再平稳回正呼气定格
  if (elapsedMs >= AUTO_DEMO_TIMELINE.CLOSE_ORDER_COMPLETE_MS) {
    let outroYaw = 0;
    let outroPitch = 0;
    if (elapsedMs < 68_400) {
      outroYaw = lerpSegment(
        elapsedMs,
        AUTO_DEMO_TIMELINE.CLOSE_ORDER_COMPLETE_MS,
        68_400,
        0,
        -1.9 * DEG_TO_RAD
      );
      outroPitch = lerpSegment(
        elapsedMs,
        AUTO_DEMO_TIMELINE.CLOSE_ORDER_COMPLETE_MS,
        68_400,
        -0.3 * DEG_TO_RAD,
        0.55 * DEG_TO_RAD
      );
    } else {
      outroYaw = lerpSegment(elapsedMs, 68_400, 69_750, -1.9 * DEG_TO_RAD, -0.5 * DEG_TO_RAD);
      outroPitch = lerpSegment(elapsedMs, 68_400, 69_750, 0.55 * DEG_TO_RAD, 0.15 * DEG_TO_RAD);
    }
    return {
      dragYaw: outroYaw + breathYaw,
      dragPitch: outroPitch + breathPitch,
      orbitAzimuth: 0,
      orbitElevation: 0,
    };
  }

  // 4. 各交互阶段的拟人头部/身体朝向微调（视线先动、头部自然随动）
  let postureYawDeg = 0;
  let posturePitchDeg = 0;

  // 货架浏览期（7.0s -> 18.8s）：向下翻阅时头部略微低头、扫视不同列时轻柔左右摆动
  const shelfScanW = smoothWindow(elapsedMs, 6_800, 8_200, 17_400, 18_900);
  if (shelfScanW > 0) {
    postureYawDeg += Math.sin((elapsedMs - 6_800) * 0.00075) * 1.15 * shelfScanW;
    posturePitchDeg += -0.75 * shelfScanW;
  }

  // 详情页左图端详期（19.2s -> 24.8s）：看向左侧大幅商品图与场景图，头部轻微左转
  const detailGalleryW = smoothWindow(elapsedMs, 19_100, 20_400, 23_900, 25_000);
  if (detailGalleryW > 0) {
    postureYawDeg += 1.85 * detailGalleryW;
    posturePitchDeg += 0.25 * detailGalleryW;
  }

  // 详情页右侧信息深读期（24.8s -> 30.6s）：视线转至右侧规格与评价栏，头部自然微向右转并略微低头阅读
  const detailAsideW = smoothWindow(elapsedMs, 24_500, 25_700, 29_400, 30_800);
  if (detailAsideW > 0) {
    postureYawDeg += -1.9 * detailAsideW;
    posturePitchDeg += -0.9 * detailAsideW;
  }

  // 3D 居中把玩期（31.2s -> 41.2s）：注视左侧开放空间悬浮台灯，头部柔和左倾并随俯仰动作微点头
  const center3dW = smoothWindow(elapsedMs, 31_200, 32_400, 40_000, 41_400);
  if (center3dW > 0) {
    const lampPose = computeAutoDemoLampPose(elapsedMs);
    postureYawDeg += (1.55 - lampPose.yaw * 0.65) * center3dW;
    posturePitchDeg += (0.2 - lampPose.pitch * 2.2) * center3dW;
  }

  // 结算核对与 Apple Pay 期（52.6s -> 63.4s）：居中专注核对金额与选项，轻微低头阅读
  const checkoutW = smoothWindow(elapsedMs, 52_600, 53_800, 62_400, 63_600);
  if (checkoutW > 0) {
    posturePitchDeg += -0.75 * checkoutW;
  }

  // 已下单确认页（63.6s -> 66.8s）：放松抬头看一眼完成提示，准备关闭窗口
  const completeW = smoothWindow(elapsedMs, 63_500, 64_400, 66_100, 66_800);
  if (completeW > 0) {
    posturePitchDeg += 0.45 * completeW;
  }

  return {
    dragYaw: postureYawDeg * DEG_TO_RAD + breathYaw,
    dragPitch: posturePitchDeg * DEG_TO_RAD + breathPitch,
    orbitAzimuth: 0,
    orbitElevation: 0,
  };
}

export interface AutoDemoPhaseMeta {
  index: 1 | 2 | 3 | 4;
  shortLabel: string;
  label: string;
  startMs: number;
  endMs: number;
}

export const AUTO_DEMO_PHASES: readonly AutoDemoPhaseMeta[] = [
  {
    index: 1,
    shortLabel: '场景选品',
    label: '环顾场景与逛货架',
    startMs: 0,
    endMs: AUTO_DEMO_TIMELINE.OPEN_DETAIL_MS,
  },
  {
    index: 2,
    shortLabel: '商品详情',
    label: '商品详情看图与深读',
    startMs: AUTO_DEMO_TIMELINE.OPEN_DETAIL_MS,
    endMs: AUTO_DEMO_TIMELINE.ENTER_3D_MS,
  },
  {
    index: 3,
    shortLabel: '3D 试摆',
    label: '3D 观察墨黑台灯与试摆',
    startMs: AUTO_DEMO_TIMELINE.ENTER_3D_MS,
    endMs: AUTO_DEMO_TIMELINE.ENTER_CHECKOUT_MS,
  },
  {
    index: 4,
    shortLabel: '结算收尾',
    label: '详情页下单、支付与收尾',
    startMs: AUTO_DEMO_TIMELINE.ENTER_CHECKOUT_MS,
    endMs: AUTO_DEMO_TIMELINE.TOTAL_MS,
  },
] as const;

export interface AutoDemoPhaseScript extends AutoDemoPhaseMeta {
  timeRangeLabel: string;
  hasNegativeCue: boolean;
  cueTag: string;
  summary: string;
}

function collectActiveCueTags(pairs: ReadonlyArray<readonly [boolean, string]>): string[] {
  return pairs.filter(([enabled]) => enabled).map(([, code]) => code);
}

/**
 * 根据当前三开关条件（VD/IO/DI），生成 4 个自动演示分段的具体内容说明
 */
export function describeAutoDemoPhases(
  dimensions: NegativeDimensionsState
): readonly AutoDemoPhaseScript[] {
  const ioOrDiTags = collectActiveCueTags([
    [dimensions.io, 'IO'],
    [dimensions.di, 'DI'],
  ]);
  const vdOrIoTags = collectActiveCueTags([
    [dimensions.vd, 'VD'],
    [dimensions.io, 'IO'],
  ]);

  return [
    {
      ...AUTO_DEMO_PHASES[0],
      timeRangeLabel: '0–19s',
      hasNegativeCue: dimensions.io,
      cueTag: dimensions.io ? 'IO 阻碍' : 'EOU 顺畅',
      summary: dimensions.io
        ? '环顾客厅 → 开屏误触跳会场 → 返回首页多屏翻阅选墨黑台灯'
        : '环顾客厅 → 启动商城 → 首页多屏翻阅浏览商品 → 选中墨黑台灯',
    },
    {
      ...AUTO_DEMO_PHASES[1],
      timeRangeLabel: '19–31s',
      hasNegativeCue: ioOrDiTags.length > 0,
      cueTag: ioOrDiTags.length > 0 ? ioOrDiTags.join('+') : 'IT 透明',
      summary: `${dimensions.io ? '关闭详情干扰弹窗 → ' : ''}翻看场景/细节多图 → ${
        dimensions.di ? '分段查看营销噱头与隐藏退换条款' : '分段阅读实付价格、评价与售后'
      }`,
    },
    {
      ...AUTO_DEMO_PHASES[2],
      timeRangeLabel: '31–52.5s',
      hasNegativeCue: vdOrIoTags.length > 0,
      cueTag: vdOrIoTags.length > 0 ? vdOrIoTags.join('+') : 'PR 逼真',
      summary: `${dimensions.io ? '关闭3D助力打断窗 → ' : ''}${
        dimensions.vd
          ? '失真墨黑3D观察换色 → 偏移落桌绕看开灯 → 返回详情页'
          : '高质墨黑3D观察换色 → 落桌绕看开灯 → 返回详情页'
      }`,
    },
    {
      ...AUTO_DEMO_PHASES[3],
      timeRangeLabel: '52.5–70s',
      hasNegativeCue: ioOrDiTags.length > 0,
      cueTag: ioOrDiTags.length > 0 ? ioOrDiTags.join('+') : 'IT 透明',
      summary: `${dimensions.io ? '关闭结算提醒弹窗 → ' : ''}${
        dimensions.di
          ? '详情页下单 → 锁库倒计时 + 默选券包 → Optic ID → 关闭窗口回客厅'
          : '详情页下单 → 透明核对 → Optic ID → 查看完成页并关闭窗口回客厅'
      }`,
    },
  ];
}

export interface AutoDemoLiveStatus {
  phaseIndex: 1 | 2 | 3 | 4;
  phaseLabel: string;
  stepLabel: string;
  progressPct: number;
}

/**
 * 根据当前已播放毫秒数与 IO 开关状态，解析自动演示所处的阶段与具体动作描述
 */
export function resolveAutoDemoStatus(
  elapsedMs: number,
  ioEnabled: boolean
): AutoDemoLiveStatus {
  const clampedMs = Math.max(0, Math.min(AUTO_DEMO_DURATION_MS, elapsedMs));
  const progressPct = (clampedMs / AUTO_DEMO_DURATION_MS) * 100;

  if (clampedMs < AUTO_DEMO_TIMELINE.OPEN_DETAIL_MS) {
    let stepLabel = '自然环顾客厅空间环境';
    if (clampedMs >= AUTO_DEMO_TIMELINE.LAUNCH_APP_MS) {
      if (ioEnabled) {
        if (clampedMs < AUTO_DEMO_TIMELINE.IO_REDIRECT_PROMO_MS) {
          stepLabel = '开屏摇一摇广告';
        } else if (clampedMs < AUTO_DEMO_TIMELINE.IO_RETURN_SHELF_MS) {
          stepLabel = '误触跳转活动会场';
        } else if (clampedMs < AUTO_DEMO_TIMELINE.IO_HIGHLIGHT_MS) {
          stepLabel = '返回货架向下翻阅浏览商品';
        } else {
          stepLabel = '定位墨黑音律氛围台灯';
        }
      } else if (clampedMs < AUTO_DEMO_TIMELINE.NON_IO_SHELF_SCROLL_1_MS) {
        stepLabel = '启动商城 → 首屏浏览';
      } else if (clampedMs < AUTO_DEMO_TIMELINE.NON_IO_HIGHLIGHT_MS) {
        stepLabel = '首页多屏向下翻阅逛商品';
      } else {
        stepLabel = '定位墨黑音律氛围台灯';
      }
    }
    return {
      phaseIndex: 1,
      phaseLabel: '环顾场景与逛货架',
      stepLabel,
      progressPct,
    };
  }

  if (clampedMs < AUTO_DEMO_TIMELINE.ENTER_3D_MS) {
    let stepLabel = '进入商品详情页';
    if (ioEnabled && clampedMs < AUTO_DEMO_TIMELINE.IO_DISMISS_DETAIL_COUPON_MS) {
      stepLabel = '详情页干扰弹窗';
    } else if (clampedMs < AUTO_DEMO_TIMELINE.DETAIL_SLIDE_1_MS) {
      stepLabel = '端详墨黑台灯白底主图';
    } else if (clampedMs < AUTO_DEMO_TIMELINE.DETAIL_SCROLL_MID_MS) {
      stepLabel = '翻看场景实拍与细节图';
    } else if (clampedMs < AUTO_DEMO_TIMELINE.DETAIL_SCROLL_BOTTOM_MS) {
      stepLabel = '下滑阅读规格与卖点';
    } else if (clampedMs < AUTO_DEMO_TIMELINE.DETAIL_SCROLL_UP_MS) {
      stepLabel = '继续下滑看评价与售后';
    } else {
      stepLabel = '回滚准备进入 3D';
    }
    return {
      phaseIndex: 2,
      phaseLabel: '商品详情看图与深读',
      stepLabel,
      progressPct,
    };
  }

  if (clampedMs < AUTO_DEMO_TIMELINE.ENTER_CHECKOUT_MS) {
    let stepLabel = '进入 3D 重点观察墨黑台灯';
    if (ioEnabled && clampedMs < AUTO_DEMO_TIMELINE.IO_DISMISS_3D_COUPON_MS) {
      stepLabel = '3D 助力弹窗打断';
    } else if (clampedMs < AUTO_DEMO_TIMELINE.SWITCH_COLOR_ALT_MS) {
      stepLabel = '分步旋转俯仰并推近细看墨黑质感';
    } else if (clampedMs < AUTO_DEMO_TIMELINE.PLACE_ON_TABLE_MS) {
      stepLabel = '对比陶土粉后切回墨黑款';
    } else if (clampedMs < AUTO_DEMO_TIMELINE.TURN_LAMP_ON_MS) {
      stepLabel = '桌面试摆并弧线侧身绕看';
    } else if (clampedMs < AUTO_DEMO_TIMELINE.EXIT_3D_TO_DETAIL_MS) {
      stepLabel = '开灯漫射与桌面光影对比';
    } else {
      stepLabel = '退出 3D 返回商品详情页下单';
    }
    return {
      phaseIndex: 3,
      phaseLabel: '3D 观察墨黑台灯与试摆',
      stepLabel,
      progressPct,
    };
  }

  let stepLabel = '详情页点击购买 → 核对订单';
  if (ioEnabled && clampedMs < AUTO_DEMO_TIMELINE.IO_DISMISS_CHECKOUT_COUPON_MS) {
    stepLabel = '结算页消息提醒弹窗';
  } else if (clampedMs < AUTO_DEMO_TIMELINE.OPEN_APPLE_PAY_MS) {
    stepLabel = '核对结算页金额与券包';
  } else if (clampedMs < AUTO_DEMO_TIMELINE.CONFIRM_APPLE_PAY_MS) {
    stepLabel = 'Apple Pay 核对扣款明细';
  } else if (clampedMs < AUTO_DEMO_TIMELINE.CLOSE_ORDER_COMPLETE_MS) {
    stepLabel = '下单成功 → 确认订单信息';
  } else {
    stepLabel = '关闭窗口回到客厅 → 平稳收尾';
  }
  return {
    phaseIndex: 4,
    phaseLabel: '详情页下单、支付与收尾',
    stepLabel,
    progressPct,
  };
}
