import type { GlassLaunchControl } from './glassLaunchStyle';

interface WindowControlsProps {
  onCloseClick?: () => void;
  onGrabberClick?: () => void;
  /** 'window' 为带外置底部 Toolbar 的主窗口（offset +34px），'3d-panel' 为 510px 右侧面板直连窗口底部，'splash' 为无 Toolbar 全宽直连窗口底部 */
  variant?: 'window' | '3d-panel' | 'splash';
  glassControl?: GlassLaunchControl;
}

/**
 * visionOS 底部窗口控制条（对应 Figma node 161:735 / 161:652）
 * 外层容器保持 pointer-events-none，仅圆形关闭点与居中拖拽条接受交互事件
 */
export function WindowControls({
  onCloseClick,
  onGrabberClick,
  variant = 'window',
  glassControl,
}: WindowControlsProps) {
  const is3dPanel = variant === '3d-panel';
  const isSplash = variant === 'splash';
  const isClosing = glassControl?.phase === 'closing';
  const isCollapsed = Boolean(glassControl?.isOpeningFrom) || isClosing;
  const controlTransition = isClosing
    ? 'transform 200ms cubic-bezier(0.32, 0.72, 0, 1), background-color 160ms ease-out, backdrop-filter 160ms ease-out, -webkit-backdrop-filter 160ms ease-out'
    : undefined;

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
        {/* 左侧关闭小圆点 (14×14, left: calc(50% - 99px), top: 22px)：hover 不放大，按压缩小 */}
        <button
          type="button"
          aria-label="关闭窗口"
          onClick={onCloseClick}
          data-node-id="161:654"
          className={`pointer-events-auto absolute left-[calc(50%-99px)] top-[22px] size-[14px] cursor-pointer rounded-[100px] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.85] ${
            isClosing
              ? 'bg-[rgba(255,255,255,0)]'
              : isCollapsed
                ? 'bg-[rgba(255,255,255,0.08)]'
                : 'bg-[rgba(255,255,255,0.3)] hover:bg-[rgba(255,255,255,0.68)]'
          }`}
          style={{
            transform: isCollapsed
              ? `translateX(-50%) scale(${isClosing ? 0.8 : 0.84})`
              : 'translateX(-50%) scale(1)',
            backdropFilter: isClosing ? 'blur(0px)' : 'blur(10px)',
            WebkitBackdropFilter: isClosing ? 'blur(0px)' : 'blur(10px)',
            ...(controlTransition ? { transition: controlTransition } : {}),
          }}
        />

        {/* 居中窗口拖拽条 Grabber (136×10, top: 24px)：hover 不放大，按压缩小 */}
        <button
          type="button"
          aria-label="窗口拖拽控制条"
          onClick={onGrabberClick}
          data-node-id="161:653"
          className={`pointer-events-auto absolute left-1/2 top-[24px] h-[10px] w-[136px] cursor-grab rounded-[100px] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.94] active:cursor-grabbing ${
            isClosing
              ? 'bg-[rgba(255,255,255,0)]'
              : isCollapsed
                ? 'bg-[rgba(255,255,255,0.08)]'
                : 'bg-[rgba(255,255,255,0.3)] hover:bg-[rgba(255,255,255,0.62)]'
          }`}
          style={{
            transform: isCollapsed
              ? `translateX(-50%) scale(${isClosing ? 0.84 : 0.88})`
              : 'translateX(-50%) scale(1)',
            backdropFilter: isClosing ? 'blur(0px)' : 'blur(10px)',
            WebkitBackdropFilter: isClosing ? 'blur(0px)' : 'blur(10px)',
            ...(controlTransition ? { transition: controlTransition } : {}),
          }}
        />
      </div>
    </div>
  );
}
