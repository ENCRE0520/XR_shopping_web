import {
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { GlassLaunchControl } from './glassLaunchStyle';

interface WindowControlsProps {
  onCloseClick?: () => void;
  onGrabberClick?: () => void;
  onGrabberDragStart?: () => void;
  onGrabberDragMove?: (dxScreen: number, dyScreen: number) => void;
  onGrabberDragEnd?: () => void;
  onGrabberDoubleClick?: () => void;
  /** 'window' 为带外置底部 Toolbar 的主窗口（offset +34px），'3d-panel' 为 510px 右侧面板直连窗口底部，'splash' 为无 Toolbar 全宽直连窗口底部 */
  variant?: 'window' | '3d-panel' | 'splash';
  glassControl?: GlassLaunchControl;
}

/** 鼠标悬停在左侧关闭小圆点上展开为白色关闭按钮的驻留时长（ms） */
const CLOSE_HOVER_EXPAND_DELAY_MS = 320;

/**
 * visionOS 底部窗口控制条（对应 Figma node 161:735 / 161:652）
 * - 左侧关闭圆点：默认 14×14 磨砂白点，鼠标悬停片刻后展开为白色带「×」图标的关闭按钮，点击直接返回主页；
 * - 居中横向白条 Grabber：按住拖拽可实时调整主窗口位置，双击可复位至默认居中位置。
 */
export function WindowControls({
  onCloseClick,
  onGrabberClick,
  onGrabberDragStart,
  onGrabberDragMove,
  onGrabberDragEnd,
  onGrabberDoubleClick,
  variant = 'window',
  glassControl,
}: WindowControlsProps) {
  const is3dPanel = variant === '3d-panel';
  const isSplash = variant === 'splash';
  const isClosing = glassControl?.phase === 'closing';
  const isCollapsed = Boolean(glassControl?.isOpeningFrom) || isClosing;

  const [isCloseHovered, setIsCloseHovered] = useState(false);
  const [isCloseExpanded, setIsCloseExpanded] = useState(false);
  const [isClosePressed, setIsClosePressed] = useState(false);
  const [isGrabberDragging, setIsGrabberDragging] = useState(false);

  const closeHoverTimerRef = useRef<number | null>(null);
  const grabberDragRef = useRef<{
    pointerId: number | null;
    lastX: number;
    lastY: number;
    moved: boolean;
  }>({
    pointerId: null,
    lastX: 0,
    lastY: 0,
    moved: false,
  });

  const clearCloseHoverTimer = useCallback(() => {
    if (closeHoverTimerRef.current !== null) {
      window.clearTimeout(closeHoverTimerRef.current);
      closeHoverTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearCloseHoverTimer();
    };
  }, [clearCloseHoverTimer]);

  const handleClosePointerEnter = useCallback(() => {
    setIsCloseHovered(true);
    clearCloseHoverTimer();
    closeHoverTimerRef.current = window.setTimeout(() => {
      closeHoverTimerRef.current = null;
      setIsCloseExpanded(true);
    }, CLOSE_HOVER_EXPAND_DELAY_MS);
  }, [clearCloseHoverTimer]);

  const handleClosePointerLeave = useCallback(() => {
    clearCloseHoverTimer();
    setIsCloseHovered(false);
    setIsCloseExpanded(false);
    setIsClosePressed(false);
  }, [clearCloseHoverTimer]);

  const handleClosePointerDown = useCallback((e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    setIsClosePressed(true);
  }, []);

  const handleClosePointerUp = useCallback(() => {
    setIsClosePressed(false);
  }, []);

  const handleCloseClick = useCallback(
    (e: ReactMouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      onCloseClick?.();
    },
    [onCloseClick]
  );

  const handleGrabberPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      e.preventDefault();
      grabberDragRef.current = {
        pointerId: e.pointerId,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false,
      };
      setIsGrabberDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      onGrabberDragStart?.();
    },
    [onGrabberDragStart]
  );

  const handleGrabberPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLButtonElement>) => {
      if (grabberDragRef.current.pointerId !== e.pointerId) return;
      e.stopPropagation();
      const dx = e.clientX - grabberDragRef.current.lastX;
      const dy = e.clientY - grabberDragRef.current.lastY;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        grabberDragRef.current.moved = true;
      }
      grabberDragRef.current.lastX = e.clientX;
      grabberDragRef.current.lastY = e.clientY;
      onGrabberDragMove?.(dx, dy);
    },
    [onGrabberDragMove]
  );

  const finishGrabberDrag = useCallback(
    (e: ReactPointerEvent<HTMLButtonElement>) => {
      if (grabberDragRef.current.pointerId !== e.pointerId) return;
      e.stopPropagation();
      const didMove = grabberDragRef.current.moved;
      grabberDragRef.current.pointerId = null;
      grabberDragRef.current.moved = false;
      setIsGrabberDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      onGrabberDragEnd?.();
      if (!didMove) {
        onGrabberClick?.();
      }
    },
    [onGrabberClick, onGrabberDragEnd]
  );

  const handleGrabberDoubleClick = useCallback(
    (e: ReactMouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      onGrabberDoubleClick?.();
    },
    [onGrabberDoubleClick]
  );

  const closeScale = isCollapsed
    ? isClosing
      ? 0.8
      : 0.84
    : isClosePressed
      ? 0.88
      : 1;
  const grabberScale = isCollapsed
    ? isClosing
      ? 0.84
      : 0.88
    : isGrabberDragging
      ? 0.96
      : 1;

  const showCloseGlyph = isCloseExpanded && !isCollapsed;

  return (
    <div
      data-node-id={is3dPanel ? '190:1628' : '161:735'}
      className="pointer-events-none absolute bottom-[-37px] z-30 h-[37px] rounded-[44px]"
      style={{
        left: '640px',
        width: '510px',
        transform: is3dPanel
          ? 'translate3d(619px, 0px, 0) perspective(1200px) rotateY(-15deg) translateX(-50%)'
          : isSplash
            ? 'translate3d(0px, 0px, 0) perspective(1200px) rotateY(0deg) translateX(-50%)'
            : 'translate3d(0px, 34px, 0) perspective(1200px) rotateY(0deg) translateX(-50%)',
        transformOrigin: '0% -360px',
        transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div
        data-node-id="161:652"
        className="pointer-events-none absolute left-0 right-0 top-0 h-[37px]"
      >
        {/* 左侧关闭小圆点：默认 14×14，鼠标悬停片刻后展开为 28×28 白色带关闭图标的按钮，点击直接返回主页 */}
        <button
          type="button"
          aria-label="关闭窗口并返回主页"
          onPointerEnter={handleClosePointerEnter}
          onPointerLeave={handleClosePointerLeave}
          onPointerDown={handleClosePointerDown}
          onPointerUp={handleClosePointerUp}
          onPointerCancel={handleClosePointerUp}
          onClick={handleCloseClick}
          data-node-id="161:654"
          className="pointer-events-auto absolute left-[calc(50%-99px)] top-[29px] flex cursor-pointer items-center justify-center rounded-full before:absolute before:-inset-[8px] before:rounded-full before:content-['']"
          style={{
            width: showCloseGlyph ? '28px' : '14px',
            height: showCloseGlyph ? '28px' : '14px',
            backgroundColor: isClosing
              ? 'rgba(255, 255, 255, 0)'
              : isCollapsed
                ? 'rgba(255, 255, 255, 0.08)'
                : showCloseGlyph
                  ? 'rgba(255, 255, 255, 0.98)'
                  : isCloseHovered
                    ? 'rgba(255, 255, 255, 0.6)'
                    : 'rgba(255, 255, 255, 0.3)',
            boxShadow: showCloseGlyph ? '0 4px 14px rgba(0, 0, 0, 0.22)' : 'none',
            transform: `translate(-50%, -50%) scale(${closeScale})`,
            backdropFilter: isClosing ? 'blur(0px)' : 'blur(10px)',
            WebkitBackdropFilter: isClosing ? 'blur(0px)' : 'blur(10px)',
            transition: isClosing
              ? 'transform 200ms cubic-bezier(0.32, 0.72, 0, 1), background-color 160ms ease-out, backdrop-filter 160ms ease-out, -webkit-backdrop-filter 160ms ease-out'
              : 'width 240ms cubic-bezier(0.22, 1, 0.36, 1), height 240ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms ease-out, box-shadow 220ms ease-out, transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <svg
            aria-hidden="true"
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            className="pointer-events-none shrink-0"
            style={{
              opacity: showCloseGlyph ? 1 : 0,
              transform: showCloseGlyph ? 'scale(1)' : 'scale(0.45)',
              transition:
                'opacity 180ms ease-out, transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <path
              d="M2.6 2.6L9.4 9.4M9.4 2.6L2.6 9.4"
              stroke="rgba(29, 29, 31, 0.86)"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* 居中窗口拖拽条 Grabber (136×10, 垂直中心 29px)：按住可拖动窗口位置，双击复位 */}
        <button
          type="button"
          aria-label="按住拖动调整窗口位置"
          onPointerDown={handleGrabberPointerDown}
          onPointerMove={handleGrabberPointerMove}
          onPointerUp={finishGrabberDrag}
          onPointerCancel={finishGrabberDrag}
          onLostPointerCapture={finishGrabberDrag}
          onDoubleClick={handleGrabberDoubleClick}
          data-node-id="161:653"
          className={`pointer-events-auto absolute left-1/2 top-[29px] h-[10px] w-[136px] touch-none rounded-[100px] before:absolute before:-inset-x-[6px] before:-inset-y-[9px] before:rounded-[100px] before:content-[''] ${
            isGrabberDragging ? 'cursor-grabbing' : 'cursor-grab'
          } ${
            isClosing
              ? 'bg-[rgba(255,255,255,0)]'
              : isCollapsed
                ? 'bg-[rgba(255,255,255,0.08)]'
                : isGrabberDragging
                  ? 'bg-[rgba(255,255,255,0.92)]'
                  : 'bg-[rgba(255,255,255,0.3)] hover:bg-[rgba(255,255,255,0.68)]'
          }`}
          style={{
            transform: `translate(-50%, -50%) scale(${grabberScale})`,
            backdropFilter: isClosing ? 'blur(0px)' : 'blur(10px)',
            WebkitBackdropFilter: isClosing ? 'blur(0px)' : 'blur(10px)',
            transition: isClosing
              ? 'transform 200ms cubic-bezier(0.32, 0.72, 0, 1), background-color 160ms ease-out, backdrop-filter 160ms ease-out, -webkit-backdrop-filter 160ms ease-out'
              : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease-out',
          }}
        />
      </div>
    </div>
  );
}
