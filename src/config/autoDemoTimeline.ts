import type { NegativeDimensionsState } from './stageConfig';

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
  // Phase 3 (17.5s -> 32.0s): 3D 居中旋转 -> 关闭 IO 弹窗 -> 桌面试摆 -> 开灯对比
  ENTER_3D_MS: 17_500,
  IO_DISMISS_3D_COUPON_MS: 20_600,
  PLACE_ON_TABLE_MS: 23_500,
  TURN_LAMP_ON_MS: 28_000,
  // Phase 4 (32.0s -> 46.0s): 下单核对 -> 关闭 IO 弹窗 -> 拉起 Optic ID -> 确认下单完成
  ENTER_CHECKOUT_MS: 32_000,
  IO_DISMISS_CHECKOUT_COUPON_MS: 34_500,
  OPEN_APPLE_PAY_MS: 39_300,
  CONFIRM_APPLE_PAY_MS: 43_800,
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
  // 亮灯态回转展示 (29.1s -> 31.7s): -0.82rad -> +0.28rad
  if (elapsedMs <= 31_700) {
    const t = smoothstep01((elapsedMs - 29_100) / (31_700 - 29_100));
    return -0.82 + 1.1 * t;
  }
  return 0.28;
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
    shortLabel: '启动选品',
    label: '启动与选品',
    startMs: 0,
    endMs: AUTO_DEMO_TIMELINE.OPEN_DETAIL_MS,
  },
  {
    index: 2,
    shortLabel: '商品详情',
    label: '商品详情页',
    startMs: AUTO_DEMO_TIMELINE.OPEN_DETAIL_MS,
    endMs: AUTO_DEMO_TIMELINE.ENTER_3D_MS,
  },
  {
    index: 3,
    shortLabel: '3D 试摆',
    label: '3D 预览与开灯',
    startMs: AUTO_DEMO_TIMELINE.ENTER_3D_MS,
    endMs: AUTO_DEMO_TIMELINE.ENTER_CHECKOUT_MS,
  },
  {
    index: 4,
    shortLabel: '结算支付',
    label: '下单与支付完成',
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
      timeRangeLabel: '0–9s',
      hasNegativeCue: dimensions.io,
      cueTag: dimensions.io ? 'IO 阻碍' : 'EOU 顺畅',
      summary: dimensions.io
        ? '开屏摇一摇误触跳活动会场 → 返回货架选台灯'
        : '纯净启动页过渡 → 货架选中音律氛围台灯',
    },
    {
      ...AUTO_DEMO_PHASES[1],
      timeRangeLabel: '9–17.5s',
      hasNegativeCue: ioOrDiTags.length > 0,
      cueTag: ioOrDiTags.length > 0 ? ioOrDiTags.join('+') : 'IT 透明',
      summary: `${dimensions.io ? '关闭详情干扰弹窗 → ' : ''}${
        dimensions.di ? '营销噱头屏 + 隐藏退换条款' : '实付透明 + 真实评价与售后'
      }`,
    },
    {
      ...AUTO_DEMO_PHASES[2],
      timeRangeLabel: '17.5–32s',
      hasNegativeCue: vdOrIoTags.length > 0,
      cueTag: vdOrIoTags.length > 0 ? vdOrIoTags.join('+') : 'PR 逼真',
      summary: `${dimensions.io ? '关闭3D助力打断窗 → ' : ''}${
        dimensions.vd ? '失真3D模型旋转 → 偏移落桌开灯' : '高质3D模型旋转 → 1:1 落桌开灯'
      }`,
    },
    {
      ...AUTO_DEMO_PHASES[3],
      timeRangeLabel: '32–46s',
      hasNegativeCue: ioOrDiTags.length > 0,
      cueTag: ioOrDiTags.length > 0 ? ioOrDiTags.join('+') : 'IT 透明',
      summary: `${dimensions.io ? '关闭结算提醒弹窗 → ' : ''}${
        dimensions.di ? '锁库倒计时 + 默选券包 → Optic ID' : '透明核对 → Optic ID 确认完成'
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
    let stepLabel = '桌面启动应用';
    if (clampedMs >= AUTO_DEMO_TIMELINE.LAUNCH_APP_MS) {
      if (ioEnabled) {
        if (clampedMs < AUTO_DEMO_TIMELINE.IO_REDIRECT_PROMO_MS) {
          stepLabel = '开屏摇一摇广告';
        } else if (clampedMs < AUTO_DEMO_TIMELINE.IO_RETURN_SHELF_MS) {
          stepLabel = '误触跳转活动会场';
        } else {
          stepLabel = '返回货架并定位商品';
        }
      } else if (clampedMs < AUTO_DEMO_TIMELINE.NON_IO_HIGHLIGHT_MS) {
        stepLabel = '启动页过渡 → 货架浏览';
      } else {
        stepLabel = '货架定位目标商品';
      }
    }
    return {
      phaseIndex: 1,
      phaseLabel: '启动与选品',
      stepLabel,
      progressPct,
    };
  }

  if (clampedMs < AUTO_DEMO_TIMELINE.ENTER_3D_MS) {
    let stepLabel = '进入商品详情页';
    if (ioEnabled && clampedMs < AUTO_DEMO_TIMELINE.IO_DISMISS_DETAIL_COUPON_MS) {
      stepLabel = '详情页干扰弹窗';
    } else if (ioEnabled && clampedMs < AUTO_DEMO_TIMELINE.DETAIL_SCROLL_DOWN_MS) {
      stepLabel = '点击关闭干扰弹窗';
    } else if (clampedMs < AUTO_DEMO_TIMELINE.DETAIL_SCROLL_UP_MS) {
      stepLabel = '下滑查看规格与条款';
    } else {
      stepLabel = '回滚准备进入 3D';
    }
    return {
      phaseIndex: 2,
      phaseLabel: '商品详情页',
      stepLabel,
      progressPct,
    };
  }

  if (clampedMs < AUTO_DEMO_TIMELINE.ENTER_CHECKOUT_MS) {
    let stepLabel = '进入 3D 居中旋转';
    if (ioEnabled && clampedMs < AUTO_DEMO_TIMELINE.IO_DISMISS_3D_COUPON_MS) {
      stepLabel = '3D 助力弹窗打断';
    } else if (clampedMs < AUTO_DEMO_TIMELINE.PLACE_ON_TABLE_MS) {
      stepLabel = '居中多角度旋转观察';
    } else if (clampedMs < AUTO_DEMO_TIMELINE.TURN_LAMP_ON_MS) {
      stepLabel = '落桌试摆观察';
    } else {
      stepLabel = '开灯漫射效果对比';
    }
    return {
      phaseIndex: 3,
      phaseLabel: '3D 预览与开灯',
      stepLabel,
      progressPct,
    };
  }

  let stepLabel = '核对订单与费用';
  if (ioEnabled && clampedMs < AUTO_DEMO_TIMELINE.IO_DISMISS_CHECKOUT_COUPON_MS) {
    stepLabel = '结算页消息提醒弹窗';
  } else if (clampedMs < AUTO_DEMO_TIMELINE.OPEN_APPLE_PAY_MS) {
    stepLabel = '核对结算页金额与券包';
  } else if (clampedMs < AUTO_DEMO_TIMELINE.CONFIRM_APPLE_PAY_MS) {
    stepLabel = 'Apple Pay 核对扣款明细';
  } else {
    stepLabel = 'Optic ID 确认 → 完成页';
  }
  return {
    phaseIndex: 4,
    phaseLabel: '下单与支付完成',
    stepLabel,
    progressPct,
  };
}
