import {
  createContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { DESIGN_CANVAS } from '../config/stageConfig';

export interface SpatialUiDomRefs {
  objectEl: HTMLDivElement | null;
  foregroundEl: HTMLDivElement | null;
  demoCursorNorm?: { x: number; y: number };
}

const SpatialForegroundPortalContext = createContext<HTMLDivElement | null>(null);

/**
 * 将悬浮 Tab Bar、底部工具栏等前景控件挂载到独立靠前的 3D 空间平面（foregroundEl），
 * 使其在右键公转切换相机视角时与主窗口呈现真实的 Z 轴纵深视差，同时完全保留 backdrop-filter 毛玻璃模糊。
 */
export function SpatialForegroundLayer({ children }: { children: ReactNode }) {
  const foregroundContainer = useContext(SpatialForegroundPortalContext);
  if (foregroundContainer) {
    return createPortal(children, foregroundContainer);
  }
  return <>{children}</>;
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
 * - 3D 模式（is3DMode = true）：分别对主窗口平面（objectEl）与靠前 Tab/工具栏平面（foregroundEl）
 *   施加相互独立的扁平 perspective() + matrix3d()，不使用 transform-style: preserve-3d 或
 *   will-change: transform，避免触发浏览器 Backdrop Root 而导致子元素 backdrop-filter 高斯模糊失效。
 * - 两种模式共享同一棵 React 根组件树结构，确保静图 <-> 3D 切换（如在静图模式下点击 3D 预览）
 *   不会卸载重建子窗口而丢失当前页面状态。
 */
export function SpatialViewport({
  children,
  is3DMode = false,
  spatialUiRefs,
}: SpatialViewportProps) {
  const [scale, setScale] = useState<number>(() =>
    computeScale(window.innerWidth, window.innerHeight)
  );
  const objectElRef = useRef<HTMLDivElement | null>(null);
  const [foregroundNode, setForegroundNode] = useState<HTMLDivElement | null>(null);

  const attachObjectRef = useCallback(
    (el: HTMLDivElement | null) => {
      objectElRef.current = el;
      if (spatialUiRefs?.current) {
        spatialUiRefs.current.objectEl = is3DMode ? el : null;
      }
    },
    [is3DMode, spatialUiRefs]
  );

  const attachForegroundRef = useCallback(
    (el: HTMLDivElement | null) => {
      if (spatialUiRefs?.current) {
        spatialUiRefs.current.foregroundEl = is3DMode ? el : null;
      }
      setForegroundNode((prev) => (prev === el ? prev : el));
    },
    [is3DMode, spatialUiRefs]
  );

  useEffect(() => {
    if (is3DMode) {
      if (spatialUiRefs?.current) {
        spatialUiRefs.current.objectEl = objectElRef.current;
      }
      return;
    }
    if (spatialUiRefs?.current) {
      spatialUiRefs.current.objectEl = null;
      spatialUiRefs.current.foregroundEl = null;
    }
    setForegroundNode(null);
  }, [is3DMode, spatialUiRefs]);

  useEffect(() => {
    const handleResize = () => {
      setScale(computeScale(window.innerWidth, window.innerHeight));
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <SpatialForegroundPortalContext.Provider value={is3DMode ? foregroundNode : null}>
      <div
        className={`pointer-events-none fixed inset-0 z-10 overflow-hidden select-none ${
          is3DMode ? '' : 'flex items-center justify-center'
        }`}
      >
        {/* 主窗口平面（静图模式 2D 居中等比缩放，3D 模式为 z = 0 空间平面） */}
        <div
          ref={attachObjectRef}
          className={
            is3DMode
              ? 'pointer-events-none absolute left-1/2 top-1/2 z-10 shrink-0'
              : 'pointer-events-none relative shrink-0'
          }
          style={
            is3DMode
              ? {
                  width: `${DESIGN_CANVAS.width}px`,
                  height: `${DESIGN_CANVAS.height}px`,
                  transform: `scale(${scale}) translate(-50%, -50%)`,
                  transformOrigin: '0 0',
                }
              : {
                  width: `${DESIGN_CANVAS.width}px`,
                  height: `${DESIGN_CANVAS.height}px`,
                  transform: `scale(${scale})`,
                  transformOrigin: 'center center',
                }
          }
        >
          {children}
        </div>

        {/* 靠前悬浮 Tab / 工具栏 3D 平面（z = +0.08m，仅 3D 模式挂载） */}
        {is3DMode && (
          <div
            ref={attachForegroundRef}
            className="pointer-events-none absolute left-1/2 top-1/2 z-20 shrink-0"
            style={{
              width: `${DESIGN_CANVAS.width}px`,
              height: `${DESIGN_CANVAS.height}px`,
              transform: `scale(${scale}) translate(-50%, -50%)`,
              transformOrigin: '0 0',
            }}
          />
        )}
      </div>
    </SpatialForegroundPortalContext.Provider>
  );
}
