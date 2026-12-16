import type { CSSProperties } from 'react';

export type WindowLaunchPhase = 'idle' | 'opening' | 'closing';

export interface GlassLaunchControl {
  phase: WindowLaunchPhase;
  isOpeningFrom: boolean;
}

interface ResolveGlassLaunchStyleOptions {
  control?: GlassLaunchControl;
  baseTransform: string;
  idleBackgroundColor?: string;
  idleBoxShadow?: string;
  /** 关闭退场时的缩放比例，默认 0.90（开启初始为 0.92） */
  closingScale?: number;
}

const CLOSING_GLASS_TRANSITION =
  'transform 200ms cubic-bezier(0.32, 0.72, 0, 1), background-color 170ms ease-out, backdrop-filter 185ms ease-out, -webkit-backdrop-filter 185ms ease-out, box-shadow 160ms ease-out';

const OPENING_GLASS_TRANSITION =
  'transform 230ms cubic-bezier(0.16, 1, 0.3, 1), background-color 180ms ease-out, box-shadow 220ms ease-out';

/**
 * 统一计算 visionOS 悬浮玻璃壳层在应用启动/关闭转场中的 GPU 变换、材质模糊与透明度样式：
 * - 开启首帧保持 50px 实时模糊 + 淡底，仅内容淡入，防止 Chromium compositor 闪白/丢模糊
 * - 关闭时同步淡出底色、阴影与 blur(0px)，在卸载前完全透明无突变
 */
export function resolveGlassLaunchShell({
  control,
  baseTransform,
  idleBackgroundColor = 'rgba(128, 128, 128, 0.3)',
  idleBoxShadow = '0 10px 28px rgba(0, 0, 0, 0.14)',
  closingScale = 0.9,
}: ResolveGlassLaunchStyleOptions): {
  isCollapsed: boolean;
  isClosing: boolean;
  style: CSSProperties;
  contentOpacityDurationClass: string;
} {
  const phase = control?.phase ?? 'idle';
  const isOpeningFrom = Boolean(control?.isOpeningFrom);
  const isClosing = phase === 'closing';
  const isCollapsed = isOpeningFrom || isClosing;

  const scale = isClosing ? closingScale : isOpeningFrom ? 0.92 : 1;
  const backgroundColor = isClosing
    ? 'rgba(128, 128, 128, 0)'
    : isOpeningFrom
      ? 'rgba(128, 128, 128, 0.14)'
      : idleBackgroundColor;
  const backdropFilter = isClosing ? 'blur(0px) saturate(1)' : 'blur(50px) saturate(1.12)';
  const boxShadow = isCollapsed ? '0 0 0 rgba(0, 0, 0, 0)' : idleBoxShadow;

  return {
    isCollapsed,
    isClosing,
    contentOpacityDurationClass: isClosing
      ? 'transition-opacity duration-[130ms] ease-out'
      : 'transition-opacity duration-200 ease-out',
    style: {
      transform: `${baseTransform} scale(${scale})`,
      backgroundColor,
      backdropFilter,
      WebkitBackdropFilter: backdropFilter,
      boxShadow,
      transition: isClosing ? CLOSING_GLASS_TRANSITION : OPENING_GLASS_TRANSITION,
    },
  };
}
