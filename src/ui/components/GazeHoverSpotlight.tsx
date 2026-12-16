import { type PointerEvent, useCallback, useRef, useState } from 'react';

/**
 * 计算指针在按钮局部未缩放坐标系中的位置（兼容 SpatialViewport 等比 transform: scale）
 */
export function getLocalSpotlightCoords(e: PointerEvent<HTMLElement>): { x: number; y: number } {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return { x: el.offsetWidth / 2, y: el.offsetHeight / 2 };
  }
  return {
    x: ((e.clientX - rect.left) / rect.width) * el.offsetWidth,
    y: ((e.clientY - rect.top) / rect.height) * el.offsetHeight,
  };
}

/**
 * 统一管理按钮组的高光位置记忆与悬停状态：
 * - 坐标直接通过 CSS 变量写入按钮自身 DOM（--pill-spot-x / --pill-spot-y），指针移动期间零 React 重渲染；
 * - 鼠标移出时保留最后坐标不重置，确保模糊圆形高光在原位平滑渐隐消失，不会瞬间跳回左侧。
 */
export function usePillSpotlight<T extends string>() {
  const [hoveredId, setHoveredId] = useState<T | null>(null);
  const hasCoordsRef = useRef<Partial<Record<T, boolean>>>({});

  const updatePointer = useCallback((id: T, e: PointerEvent<HTMLElement>) => {
    const coords = getLocalSpotlightCoords(e);
    const el = e.currentTarget;
    el.style.setProperty('--pill-spot-x', `${coords.x.toFixed(1)}px`);
    el.style.setProperty('--pill-spot-y', `${coords.y.toFixed(1)}px`);
    hasCoordsRef.current[id] = true;
    setHoveredId((prev) => (prev === id ? prev : id));
  }, []);

  const clearHover = useCallback((id?: T) => {
    setHoveredId((prev) => (id === undefined || prev === id ? null : prev));
  }, []);

  const getProps = (id: T) => {
    return {
      isHovered: hoveredId === id,
      x: 0,
      y: 0,
      hasCoords: Boolean(hasCoordsRef.current[id]),
    };
  };

  return { hoveredId, updatePointer, clearHover, getProps };
}

interface SpatialPillLayersProps {
  isActive: boolean;
  isHovered: boolean;
  x?: number;
  y?: number;
  hasCoords?: boolean;
  spotlightSize?: number;
  roundedClassName?: string;
  /** 是否默认显示胶囊磨砂底衬（如详情页 Toolbar 的 Controls/Idle 按钮组） */
  hasIdlePlatter?: boolean;
}

/**
 * visionOS 选项胶囊选中与悬停多层白色提亮材质：
 * 1. Selected / Hover 胶囊白色磨砂底色；
 * 2. Hover 底部柔和白色光泽过渡；
 * 3. 在胶囊底色之上叠加跟随鼠标指针移动的白色模糊圆形 Highlight（进入时柔光晕开，离开时在最后坐标原位渐隐）。
 */
export function SpatialPillLayers({
  isActive,
  isHovered,
  x = 0,
  y = 0,
  hasCoords = true,
  spotlightSize = 72,
  roundedClassName = 'rounded-[100px]',
  hasIdlePlatter = false,
}: SpatialPillLayersProps) {
  const baseBg = hasIdlePlatter
    ? isActive
      ? 'rgba(255, 255, 255, 0.28)'
      : isHovered
        ? 'rgba(255, 255, 255, 0.24)'
        : 'rgba(255, 255, 255, 0.17)'
    : isActive
      ? 'rgba(255, 255, 255, 0.22)'
      : isHovered
        ? 'rgba(255, 255, 255, 0.14)'
        : 'rgba(255, 255, 255, 0)';

  const showSpotlight = isHovered && hasCoords;

  return (
    <>
      {/* 1. 整颗选项胶囊白色底色 */}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 transition-colors duration-200 ease-out ${roundedClassName}`}
        style={{
          backgroundColor: baseBg,
        }}
      />

      {/* 2. Hover 时叠加在胶囊底部的柔和白色光泽过渡 */}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ease-out ${roundedClassName} ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(100% 100% at 50% 100%, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 100%)',
        }}
      />

      {/* 3. 跟随鼠标移动的白色模糊圆形 Highlight：由父元素 CSS 变量驱动，零 React 重渲染 */}
      <span
        aria-hidden
        className="pointer-events-none absolute rounded-full"
        style={{
          width: `${spotlightSize}px`,
          height: `${spotlightSize}px`,
          left: hasCoords ? `var(--pill-spot-x, ${x}px)` : '50%',
          top: hasCoords ? `var(--pill-spot-y, ${y}px)` : '50%',
          opacity: showSpotlight ? 1 : 0,
          transform: `translate(-50%, -50%) scale(${showSpotlight ? 1 : 0.78})`,
          transition: showSpotlight
            ? 'opacity 220ms cubic-bezier(0.22, 1, 0.36, 1), transform 260ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'opacity 240ms ease-out, transform 240ms ease-out',
          background:
            'radial-gradient(circle, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0.16) 45%, rgba(255, 255, 255, 0.04) 72%, rgba(255, 255, 255, 0) 100%)',
          filter: 'blur(10px)',
        }}
      />
    </>
  );
}
