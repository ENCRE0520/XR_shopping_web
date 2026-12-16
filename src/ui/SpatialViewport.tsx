import { type ReactNode, type RefObject, useEffect, useState } from 'react';
import { DESIGN_CANVAS } from '../config/stageConfig';

export interface SpatialUiDomRefs {
  objectEl: HTMLDivElement | null;
}

interface SpatialViewportProps {
  children: ReactNode;
  is3DMode?: boolean;
  spatialUiRefs?: RefObject<SpatialUiDomRefs>;
}

function computeScale(width: number, height: number): number {
  return Math.min(width / DESIGN_CANVAS.width, height / DESIGN_CANVAS.height);
}

/**
 * 顶层 Layer 1 16:9 空间 UI 视口容器
 *
 * - 静图模式（is3DMode = false）：以 1920 × 1080 做 2D 居中等比缩放；
 * - 3D 模式（is3DMode = true）：直接对单层 objectEl 施加扁平的 perspective() + matrix3d()，
 *   不使用 transform-style: preserve-3d 或 will-change: transform，避免触发浏览器 Backdrop Root
 *   而导致子元素 backdrop-filter 高斯模糊失效。
 */
export function SpatialViewport({
  children,
  is3DMode = false,
  spatialUiRefs,
}: SpatialViewportProps) {
  const [scale, setScale] = useState<number>(() =>
    computeScale(window.innerWidth, window.innerHeight)
  );

  useEffect(() => {
    const handleResize = () => {
      setScale(computeScale(window.innerWidth, window.innerHeight));
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!is3DMode) {
    return (
      <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center overflow-hidden select-none">
        <div
          className="pointer-events-none relative shrink-0"
          style={{
            width: `${DESIGN_CANVAS.width}px`,
            height: `${DESIGN_CANVAS.height}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
          }}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none">
      <div
        ref={(el) => {
          if (spatialUiRefs?.current) {
            spatialUiRefs.current.objectEl = el;
          }
        }}
        className="pointer-events-none absolute left-1/2 top-1/2 shrink-0"
        style={{
          width: `${DESIGN_CANVAS.width}px`,
          height: `${DESIGN_CANVAS.height}px`,
          transform: `scale(${scale}) translate(-50%, -50%)`,
          transformOrigin: '0 0',
        }}
      >
        {children}
      </div>
    </div>
  );
}
