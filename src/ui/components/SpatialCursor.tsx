import { useEffect, useRef } from 'react';
import {
  AUTO_DEMO_PRODUCT_ID,
  AUTO_DEMO_TIMELINE,
  computeAutoDemoYaw,
} from '../../config/autoDemoTimeline';

interface SpatialCursorProps {
  /** 自动演示是否处于开启状态（包含等待 3D 场景就绪期间，用于立即隐藏并屏蔽真实鼠标） */
  autoDemoLocked?: boolean;
  /** 自动演示时间轴是否正在播放（驱动模拟光标按脚本移动、悬停与点击） */
  autoDemoPlaying?: boolean;
  /** 自动演示起始时间戳（performance.now()） */
  autoDemoStartMs?: number | null;
  /** 当前是否开启 IO 负向阻碍开关（决定模拟光标是否走开屏会场与关闭干扰弹窗轨迹） */
  autoDemoIoEnabled?: boolean;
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
}

function isInClickWindow(elapsedMs: number, triggerMs: number): boolean {
  return elapsedMs >= triggerMs - 110 && elapsedMs <= triggerMs + 140;
}

/**
 * 根据 46s 自动演示时间轴与实时 DOM 元素坐标，计算当前帧模拟光标的目标位置、悬停与按下状态
 */
function resolveAutoDemoCursorFrame(
  elapsedMs: number,
  ioEnabled: boolean
): AutoDemoCursorFrame {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const center = { x: vw * 0.5, y: vh * 0.5 };
  const T = AUTO_DEMO_TIMELINE;

  const fallback = (pt: { x: number; y: number } | null, fx: number, fy: number) =>
    pt ?? { x: vw * fx, y: vh * fy };

  // 1. 桌面启动应用 (0 -> 1.3s)
  if (elapsedMs < T.LAUNCH_APP_MS + 420) {
    const appIcon = fallback(
      getElementCenter('button[aria-label^="打开"][aria-label$="应用"]'),
      0.5,
      0.46
    );
    if (elapsedMs < 220) {
      return { x: vw * 0.62, y: vh * 0.64, hover: false, pressed: false };
    }
    return {
      x: appIcon.x,
      y: appIcon.y,
      hover: elapsedMs >= 520,
      pressed: isInClickWindow(elapsedMs, T.LAUNCH_APP_MS),
    };
  }

  // 2. Phase 1 浏览 / IO 会场返回 -> 点击目标商品打开详情 (1.3s -> 9.35s)
  if (elapsedMs < T.OPEN_DETAIL_MS + 320) {
    if (ioEnabled) {
      if (elapsedMs < T.IO_REDIRECT_PROMO_MS + 320) {
        // 开屏摇一摇广告区悬停与触发跳转
        const splashPt = fallback(getElementCenter('[data-node-id="375:673"]'), 0.5, 0.56);
        return {
          x: splashPt.x,
          y: splashPt.y + vh * 0.04,
          hover: elapsedMs >= T.IO_REDIRECT_PROMO_MS - 500,
          pressed: isInClickWindow(elapsedMs, T.IO_REDIRECT_PROMO_MS),
        };
      }
      if (elapsedMs < T.IO_RETURN_SHELF_MS + 320) {
        if (elapsedMs < T.IO_RETURN_SHELF_MS - 950) {
          // 活动会场轻微浏览视线移动
          const drift = Math.sin((elapsedMs - T.IO_REDIRECT_PROMO_MS) * 0.0014) * vw * 0.07;
          return { x: vw * 0.52 + drift, y: vh * 0.46, hover: false, pressed: false };
        }
        const returnBtn = fallback(getElementCenter('[data-node-id="461:1235"]'), 0.22, 0.2);
        return {
          x: returnBtn.x,
          y: returnBtn.y,
          hover: elapsedMs >= T.IO_RETURN_SHELF_MS - 480,
          pressed: isInClickWindow(elapsedMs, T.IO_RETURN_SHELF_MS),
        };
      }
    } else if (elapsedMs < T.NON_IO_HIGHLIGHT_MS - 300) {
      // 正向启动过渡与首页货架轻松浏览
      const driftX = Math.sin((elapsedMs - 1400) * 0.0011) * vw * 0.08;
      const driftY = Math.cos((elapsedMs - 1400) * 0.0009) * vh * 0.04;
      return { x: vw * 0.52 + driftX, y: vh * 0.48 + driftY, hover: false, pressed: false };
    }

    // 移动到目标商品「音律氛围台灯」卡片并点击进入详情
    const productCard = fallback(
      getElementCenter(`[data-product-id="${AUTO_DEMO_PRODUCT_ID}"]`),
      0.56,
      0.52
    );
    return {
      x: productCard.x,
      y: productCard.y,
      hover: elapsedMs >= (ioEnabled ? T.IO_RETURN_SHELF_MS + 950 : T.NON_IO_HIGHLIGHT_MS + 350),
      pressed: isInClickWindow(elapsedMs, T.OPEN_DETAIL_MS),
    };
  }

  // 3. Phase 2 商品详情页 -> 关闭 IO 弹窗 -> 上下滚动参数与评价 -> 点击 3D (9.35s -> 17.85s)
  if (elapsedMs < T.ENTER_3D_MS + 320) {
    if (ioEnabled && elapsedMs < T.IO_DISMISS_DETAIL_COUPON_MS + 420) {
      const closeBtn = getElementCenter('button[aria-label="关闭活动推广弹窗"]');
      if (closeBtn && elapsedMs >= T.IO_DISMISS_DETAIL_COUPON_MS - 950) {
        return {
          x: closeBtn.x,
          y: closeBtn.y,
          hover: elapsedMs >= T.IO_DISMISS_DETAIL_COUPON_MS - 420,
          pressed: isInClickWindow(elapsedMs, T.IO_DISMISS_DETAIL_COUPON_MS),
        };
      }
      return { x: vw * 0.56, y: vh * 0.44, hover: false, pressed: false };
    }

    if (elapsedMs < T.ENTER_3D_MS - 950) {
      const asidePt = fallback(getElementCenter('[data-detail-aside-scroll="true"]'), 0.66, 0.48);
      let scrollOffsetY = 0;
      if (elapsedMs >= T.DETAIL_SCROLL_DOWN_MS && elapsedMs <= T.DETAIL_SCROLL_DOWN_MS + 900) {
        const p = (elapsedMs - T.DETAIL_SCROLL_DOWN_MS) / 900;
        scrollOffsetY = Math.sin(p * Math.PI) * vh * 0.06;
      } else if (elapsedMs >= T.DETAIL_SCROLL_UP_MS && elapsedMs <= T.DETAIL_SCROLL_UP_MS + 850) {
        const p = (elapsedMs - T.DETAIL_SCROLL_UP_MS) / 850;
        scrollOffsetY = -Math.sin(p * Math.PI) * vh * 0.06;
      }
      return { x: asidePt.x, y: asidePt.y + scrollOffsetY, hover: false, pressed: false };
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

  // 4. Phase 3 3D 观察 -> 关闭 IO 弹窗 -> 放桌面 -> 桌面试摆旋转 -> 开灯 -> 购买 (17.85s -> 32.35s)
  if (elapsedMs < T.ENTER_CHECKOUT_MS + 320) {
    // IO 3D 弹窗关闭
    if (
      ioEnabled &&
      elapsedMs >= T.IO_DISMISS_3D_COUPON_MS - 1100 &&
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

    // 居中旋转观察 (18.3s -> 22.6s)
    if (elapsedMs < T.PLACE_ON_TABLE_MS - 900) {
      const yaw = computeAutoDemoYaw(elapsedMs);
      const isDraggingLamp = elapsedMs >= 18_350 && elapsedMs <= 22_550;
      return {
        x: vw * 0.36 + yaw * vw * 0.09,
        y: vh * 0.5,
        hover: false,
        pressed: isDraggingLamp,
      };
    }

    // 点击「桌面试摆」按钮 (22.6s -> 23.85s)
    if (elapsedMs < T.PLACE_ON_TABLE_MS + 340) {
      const tableBtn = fallback(getElementCenter('button[aria-label="桌面试摆"]'), 0.48, 0.9);
      return {
        x: tableBtn.x,
        y: tableBtn.y,
        hover: elapsedMs >= T.PLACE_ON_TABLE_MS - 450,
        pressed: isInClickWindow(elapsedMs, T.PLACE_ON_TABLE_MS),
      };
    }

    // 桌面旋转观察 (23.85s -> 27.1s)
    if (elapsedMs < T.TURN_LAMP_ON_MS - 900) {
      const yaw = computeAutoDemoYaw(elapsedMs);
      const isDraggingLamp = elapsedMs >= 24_800 && elapsedMs <= 27_050;
      return {
        x: vw * 0.38 + yaw * vw * 0.09,
        y: vh * 0.54,
        hover: false,
        pressed: isDraggingLamp,
      };
    }

    // 点击台灯开关按钮 (27.1s -> 28.35s)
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

    // 亮灯态回转展示 (28.35s -> 31.1s)
    if (elapsedMs < T.ENTER_CHECKOUT_MS - 900) {
      const yaw = computeAutoDemoYaw(elapsedMs);
      const isDraggingLamp = elapsedMs >= 29_100 && elapsedMs <= 31_050;
      return {
        x: vw * 0.38 + yaw * vw * 0.09,
        y: vh * 0.53,
        hover: false,
        pressed: isDraggingLamp,
      };
    }

    // 点击「购买 / 立即抢购」按钮 (31.1s -> 32.35s)
    const buyBtn = fallback(
      getElementCenter('[data-node-id="177:2436"] button:last-of-type'),
      0.79,
      0.78
    );
    return {
      x: buyBtn.x,
      y: buyBtn.y,
      hover: elapsedMs >= T.ENTER_CHECKOUT_MS - 450,
      pressed: isInClickWindow(elapsedMs, T.ENTER_CHECKOUT_MS),
    };
  }

  // 5. Phase 4 结算核对 -> 关闭 IO 弹窗 -> 点击付款 -> Optic ID 确认 -> 完成页 (32.35s -> 46.0s)
  if (ioEnabled && elapsedMs < T.IO_DISMISS_CHECKOUT_COUPON_MS + 420) {
    const closeBtn = getElementCenter('button[aria-label="关闭活动推广弹窗"]');
    if (closeBtn && elapsedMs >= T.IO_DISMISS_CHECKOUT_COUPON_MS - 950) {
      return {
        x: closeBtn.x,
        y: closeBtn.y,
        hover: elapsedMs >= T.IO_DISMISS_CHECKOUT_COUPON_MS - 420,
        pressed: isInClickWindow(elapsedMs, T.IO_DISMISS_CHECKOUT_COUPON_MS),
      };
    }
    return { x: vw * 0.54, y: vh * 0.46, hover: false, pressed: false };
  }

  if (elapsedMs < T.OPEN_APPLE_PAY_MS - 950) {
    // 浏览核对订单信息
    const driftY = Math.sin((elapsedMs - T.ENTER_CHECKOUT_MS) * 0.0014) * vh * 0.05;
    return { x: vw * 0.52, y: vh * 0.48 + driftY, hover: false, pressed: false };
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

  if (elapsedMs < T.CONFIRM_APPLE_PAY_MS - 950) {
    // 核对 Apple Pay 弹窗金额与明细
    const driftY = Math.sin((elapsedMs - T.OPEN_APPLE_PAY_MS) * 0.0015) * vh * 0.04;
    return { x: vw * 0.5, y: vh * 0.46 + driftY, hover: false, pressed: false };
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

  // 完成页静置停靠
  return { x: center.x + vw * 0.14, y: center.y + vh * 0.12, hover: false, pressed: false };
}

/**
 * 全局 visionOS 风格半透明圆点光标
 * - 高对比度半透明深灰芯 + 清晰白边（无 backdrop-filter，降低每帧合成开销）
 * - 悬停可点击内容时弹性放大，按下继续放大一圈，松手后带轻微弹簧效果缩回默认状态
 * - 开启自动演示时隐藏并屏蔽真实电脑光标，仅保留由 46s 时间轴驱动的模拟演示光标
 */
export function SpatialCursor({
  autoDemoLocked = false,
  autoDemoPlaying = false,
  autoDemoStartMs = null,
  autoDemoIoEnabled = false,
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

  // 自动演示模拟光标动画循环（独立于真实鼠标，按 46s 时间轴平滑移动到各目标并触发悬停/点击弹簧动效）
  useEffect(() => {
    if (!autoDemoPlaying || autoDemoStartMs === null) {
      return;
    }

    let curX = window.innerWidth * 0.62;
    let curY = window.innerHeight * 0.64;
    let curScale = SCALE_DEFAULT;
    let scaleVelocity = 0;
    let lastNow = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - lastNow) / 1000, 0.001), 0.032);
      lastNow = now;

      const elapsedMs = Math.max(0, now - autoDemoStartMs);
      const frame = resolveAutoDemoCursorFrame(elapsedMs, autoDemoIoEnabled);

      // 位置采用柔和指数插值，模拟真实手势顺滑移动
      const moveAlpha = 1 - Math.exp(-9.5 * dt);
      curX += (frame.x - curX) * moveAlpha;
      curY += (frame.y - curY) * moveAlpha;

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
        el.style.opacity = '1';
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
    };
  }, [autoDemoPlaying, autoDemoStartMs, autoDemoIoEnabled]);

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
