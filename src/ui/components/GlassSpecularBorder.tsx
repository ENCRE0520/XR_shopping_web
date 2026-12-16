interface GlassSpecularBorderProps {
  /** 描边宽度（Figma Window 为 1px，TabBar / Toolbar 为 1.4px） */
  strokeWidth?: number;
  /** 圆角类名（如 rounded-[34px]、rounded-[100px]、rounded-[69px]） */
  roundedClassName: string;
  /** 是否叠加连续超椭圆曲线（非胶囊/非纯圆容器开启） */
  superellipse?: boolean;
  /** 额外层级类名 */
  className?: string;
}

/**
 * visionOS 玻璃高光描边层（对应 Figma Windows/(Stroke) Glass Specular）
 *
 * - 直接读取 CSS 变量 --spatial-specular-angle，零 React 订阅开销；
 * - 移除 background 过渡以避免每帧重绘渐变图，保持流畅高帧率。
 */
export function GlassSpecularBorder({
  strokeWidth = 1.4,
  roundedClassName,
  superellipse = false,
  className = '',
}: GlassSpecularBorderProps) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 ${roundedClassName} ${
        superellipse ? 'corner-superellipse' : ''
      } ${className}`}
      style={{
        padding: `${strokeWidth}px`,
        background:
          'linear-gradient(var(--spatial-specular-angle, 135deg), rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.24) 26%, rgba(255, 255, 255, 0.08) 52%, rgba(255, 255, 255, 0.22) 78%, rgba(255, 255, 255, 0.46) 100%)',
        WebkitMask:
          'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        maskComposite: 'exclude',
      }}
    />
  );
}
