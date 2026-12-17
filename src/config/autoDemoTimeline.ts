export const AUTO_DEMO_DURATION_MS = 46_000;
export const AUTO_DEMO_PRODUCT_ID = 'lamp-acoustic-glow';

/**
 * 8 组实验条件严格对齐的 46 秒自动演示里程碑（毫秒）
 * - 无论 VD/IO/DI 如何组合，四个核心阶段（启动浏览 -> 详情 -> 3D 预览 -> 下单支付）起止时间戳完全一致，
 *   确保跨条件录屏的浏览节奏与停留时长可重复。
 */
export const AUTO_DEMO_TIMELINE = {
  TOTAL_MS: AUTO_DEMO_DURATION_MS,
  // Phase 1 (0.0s -> 9.0s): 桌面启动 -> 启动页/会场或首页浏览 -> 打开目标商品
  LAUNCH_APP_MS: 900,
  IO_REDIRECT_PROMO_MS: 3_000,
  IO_RETURN_SHELF_MS: 7_000,
  NON_IO_HIGHLIGHT_MS: 4_800,
  OPEN_DETAIL_MS: 9_000,
  // Phase 2 (9.0s -> 17.5s): 详情主屏 -> 关闭 IO 弹窗 -> 顺滑滚动阅读参数与评价
  IO_DISMISS_DETAIL_COUPON_MS: 11_500,
  DETAIL_SCROLL_DOWN_MS: 12_200,
  DETAIL_SCROLL_UP_MS: 15_600,
  // Phase 3 (17.5s -> 33.5s): 3D 居中旋转 -> 关闭 IO 弹窗 -> 桌面试摆 -> 开灯对比
  ENTER_3D_MS: 17_500,
  IO_DISMISS_3D_COUPON_MS: 20_600,
  PLACE_ON_TABLE_MS: 23_500,
  TURN_LAMP_ON_MS: 28_000,
  // Phase 4 (33.5s -> 46.0s): 下单核对 -> 关闭 IO 弹窗 -> 拉起 Optic ID -> 确认下单完成
  ENTER_CHECKOUT_MS: 33_500,
  IO_DISMISS_CHECKOUT_COUPON_MS: 36_000,
  OPEN_APPLE_PAY_MS: 39_200,
  CONFIRM_APPLE_PAY_MS: 42_300,
} as const;

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * 计算 3D 模型预览阶段的确定性偏航角（弧度），确保 8 组视频旋转幅度与节奏完全一致
 */
export function computeAutoDemoYaw(elapsedMs: number): number {
  // 居中观察扫视 (18.3s -> 23.3s): 0 -> +1.15rad -> 0（落桌切换瞬间归零避免跳变）
  if (elapsedMs <= 18_300) return 0;
  if (elapsedMs <= 21_100) {
    return 1.15 * smoothstep01((elapsedMs - 18_300) / (21_100 - 18_300));
  }
  if (elapsedMs <= 23_300) {
    return 1.15 * (1 - smoothstep01((elapsedMs - 21_100) / (23_300 - 21_100)));
  }
  // 落桌过渡保持正面角度 (23.3s -> 24.8s)
  if (elapsedMs <= 24_800) return 0;
  // 桌面多角度观察底座接地/穿模与高光 (24.8s -> 27.9s): 0 -> -0.82rad
  if (elapsedMs <= 27_900) {
    return -0.82 * smoothstep01((elapsedMs - 24_800) / (27_900 - 24_800));
  }
  // 开灯瞬间停顿展示桌面漫射对比 (27.9s -> 29.1s)
  if (elapsedMs <= 29_100) return -0.82;
  // 亮灯态回转展示 (29.1s -> 33.2s): -0.82rad -> +0.28rad
  if (elapsedMs <= 33_200) {
    const t = smoothstep01((elapsedMs - 29_100) / (33_200 - 29_100));
    return -0.82 + 1.1 * t;
  }
  return 0.28;
}
