import { SpatialPillLayers, usePillSpotlight } from './GazeHoverSpotlight';
import { IconChevronBackward, IconEllipsis, IconShare } from './SfIcons';

type NavIconId = 'back' | 'share' | 'more';

interface DetailNavBarProps {
  onBack: () => void;
  backAriaLabel?: string;
  /** A-02 详情左栏为白底，返回按钮采用偏深半透明衬底；A-04 3D 栏全磨砂灰底与右侧保持一致 */
  backOnLightBackdrop?: boolean;
  /** 仅在 460ms 3D 裁切过渡期间驱动纯 GPU 关键帧平移，结束后立即回归零位移避免回弹 */
  backTransitionPhase?: 'idle' | 'entering-3d' | 'exiting-3d';
  nodeId?: string;
}

/**
 * 详情视口顶部 Navigation Bar（返回 / 分享 / 更多）
 * 共用于 A-02 全宽详情窗与 A-04 3D 落桌右侧 510px 面板
 */
export function DetailNavBar({
  onBack,
  backAriaLabel = '返回货架首页',
  backOnLightBackdrop = false,
  backTransitionPhase = 'idle',
  nodeId = '171:1991',
}: DetailNavBarProps) {
  const { updatePointer, clearHover, getProps } = usePillSpotlight<NavIconId>();

  const backSpot = getProps('back');
  const shareSpot = getProps('share');
  const moreSpot = getProps('more');

  const backBgClass = backOnLightBackdrop
    ? 'bg-[rgba(116,116,122,0.28)]'
    : 'bg-[rgba(255,255,255,0.14)]';

  return (
    <header
      data-node-id={nodeId}
      className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-[92px] items-center justify-between px-[24px]"
    >
      {/* 左侧返回按钮（过渡期使用与窗口 clip-path 同步的关键帧位移，过渡结束后无 transition 残留） */}
      <div
        className={`pointer-events-auto ${
          backTransitionPhase === 'entering-3d'
            ? 'animate-detail-enter-3d-back'
            : backTransitionPhase === 'exiting-3d'
              ? 'animate-detail-exit-3d-back'
              : ''
        }`}
      >
        <button
          type="button"
          aria-label={backAriaLabel}
          onPointerEnter={(e) => updatePointer('back', e)}
          onPointerMove={(e) => updatePointer('back', e)}
          onPointerLeave={() => clearHover('back')}
          onClick={(e) => {
            e.stopPropagation();
            onBack();
          }}
          className={`relative flex size-[44px] cursor-pointer items-center justify-center overflow-hidden rounded-[100px] ${backBgClass} text-[rgba(255,255,255,0.96)] transition-[transform,background-color] duration-150 active:scale-95`}
          style={{
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          <SpatialPillLayers
            isActive={false}
            isHovered={backSpot.isHovered}
            x={backSpot.x}
            y={backSpot.y}
            hasCoords={backSpot.hasCoords}
            spotlightSize={52}
          />
          <IconChevronBackward className="relative z-10 size-[22px]" />
        </button>
      </div>

      {/* 右侧分享与更多按钮 */}
      <div className="pointer-events-auto flex items-center gap-[16px]">
        <button
          type="button"
          aria-label="分享商品"
          onPointerEnter={(e) => updatePointer('share', e)}
          onPointerMove={(e) => updatePointer('share', e)}
          onPointerLeave={() => clearHover('share')}
          className="relative flex size-[44px] cursor-pointer items-center justify-center overflow-hidden rounded-[100px] bg-[rgba(255,255,255,0.14)] text-[rgba(255,255,255,0.96)] transition-transform duration-150 active:scale-95"
          style={{
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
          }}
        >
          <SpatialPillLayers
            isActive={false}
            isHovered={shareSpot.isHovered}
            x={shareSpot.x}
            y={shareSpot.y}
            hasCoords={shareSpot.hasCoords}
            spotlightSize={52}
          />
          <IconShare className="relative z-10 size-[20px]" />
        </button>

        <button
          type="button"
          aria-label="更多操作"
          onPointerEnter={(e) => updatePointer('more', e)}
          onPointerMove={(e) => updatePointer('more', e)}
          onPointerLeave={() => clearHover('more')}
          className="relative flex size-[44px] cursor-pointer items-center justify-center overflow-hidden rounded-[100px] bg-[rgba(255,255,255,0.14)] text-[rgba(255,255,255,0.96)] transition-transform duration-150 active:scale-95"
          style={{
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
          }}
        >
          <SpatialPillLayers
            isActive={false}
            isHovered={moreSpot.isHovered}
            x={moreSpot.x}
            y={moreSpot.y}
            hasCoords={moreSpot.hasCoords}
            spotlightSize={52}
          />
          <IconEllipsis className="relative z-10 size-[22px]" />
        </button>
      </div>
    </header>
  );
}
