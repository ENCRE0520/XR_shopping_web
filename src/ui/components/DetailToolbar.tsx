import { SpatialPillLayers, usePillSpotlight } from './GazeHoverSpotlight';
import { GlassSpecularBorder } from './GlassSpecularBorder';
import { type GlassLaunchControl, resolveGlassLaunchShell } from './glassLaunchStyle';
import { IconCartSemibold, IconFlameFill, IconStar } from './SfIcons';

export type DetailBarMode = 'overview' | 'specs' | '3d';
type DetailPillId = 'promo' | 'compare' | 'service' | '3d' | 'favorite' | 'cart';

interface DetailToolbarProps {
  variant?: 'detail' | '3d-panel';
  detailMode: DetailBarMode;
  negativeDI?: boolean;
  onSelectMode: (mode: DetailBarMode) => void;
  isFavorited: boolean;
  onToggleFavorite: () => void;
  isAddedToCart: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
  primaryCtaLabel?: string;
  glassControl?: GlassLaunchControl;
}

/**
 * 商品详情页底部居中悬浮 Ornament Toolbar（支持 A-02 底部居中 与 A-04 3D 右侧面板内嵌两种形态无缝过渡）
 * - backdropFilter 直接挂载在定位根元素上，确保在 3D 倾斜状态下毛玻璃背景模糊依然生效
 */
export function DetailToolbar({
  variant = 'detail',
  detailMode,
  negativeDI = false,
  onSelectMode,
  isFavorited,
  onToggleFavorite,
  isAddedToCart,
  onAddToCart,
  onBuyNow,
  primaryCtaLabel = '购买',
  glassControl,
}: DetailToolbarProps) {
  const { updatePointer, clearHover, getProps } = usePillSpotlight<DetailPillId>();

  const promoSpot = getProps('promo');
  const compareSpot = getProps('compare');
  const serviceSpot = getProps('service');
  const mode3dSpot = getProps('3d');
  const favSpot = getProps('favorite');
  const cartSpot = getProps('cart');

  const isFloating3dPanel = variant === '3d-panel';
  const baseTransform = isFloating3dPanel
    ? 'translate3d(619px, -50px, 0) perspective(1200px) rotateY(-15deg) translateX(-50%)'
    : 'translate3d(0px, 0px, 0) perspective(1200px) rotateY(0deg) translateX(-50%)';
  const glassShell = resolveGlassLaunchShell({
    control: glassControl,
    baseTransform,
    idleBackgroundColor: isFloating3dPanel
      ? 'rgba(88, 88, 92, 0.58)'
      : 'rgba(128, 128, 128, 0.3)',
  });

  return (
    <div
      role="toolbar"
      aria-label="商品详情操作栏"
      data-node-id={isFloating3dPanel ? '190:1631' : detailMode === 'specs' ? '188:670' : '177:2433'}
      className="pointer-events-auto absolute z-30 flex items-center overflow-hidden rounded-[100px] p-[12px]"
      style={{
        left: '640px',
        top: '686px',
        transformOrigin: '0% -276px',
        willChange: 'transform',
        // 全程由纯 GPU transform 驱动位移与 15° 共面倾斜，避免 left/top 布局重排与模糊半径变化重绘
        ...glassShell.style,
        transition:
          glassControl && glassControl.phase !== 'idle'
            ? glassShell.style.transition
            : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), background-color 260ms ease, box-shadow 220ms ease',
      }}
    >
      {/* 随空间光影变化的 Glass Specular 描边（1.4px） */}
      <div
        className={`pointer-events-none absolute inset-0 z-20 ${glassShell.contentOpacityDurationClass}`}
        style={{ opacity: glassShell.isCollapsed ? 0 : 1 }}
      >
        <GlassSpecularBorder
          strokeWidth={1.4}
          roundedClassName="rounded-[100px]"
          className="z-20"
        />
      </div>

      <div
        className={`relative z-10 flex items-center ${glassShell.contentOpacityDurationClass}`}
        style={{ opacity: glassShell.isCollapsed ? 0 : 1 }}
      >

      {/* 1. 左侧辅助与视图按钮组（进入 3D 模式时直接卸载，避免在 50px 毛玻璃胶囊平移动画期间逐帧触发重排；所有按钮均不使用 superellipse） */}
      {!isFloating3dPanel && (
        <div className="relative z-10 flex shrink-0 items-center gap-[8px]">
          {negativeDI && (
            <button
              type="button"
              aria-label="大促活动"
              onPointerEnter={(e) => updatePointer('promo', e)}
              onPointerMove={(e) => updatePointer('promo', e)}
              onPointerLeave={() => clearHover('promo')}
              className="relative z-10 flex h-[44px] shrink-0 cursor-pointer items-center justify-center gap-[5px] overflow-hidden rounded-[100px] border border-[rgba(255,104,66,0.48)] bg-[rgba(255,104,66,0.24)] px-[18px] text-[16px] leading-[22px] font-semibold whitespace-nowrap active:opacity-85"
            >
              <SpatialPillLayers
                isActive={false}
                isHovered={promoSpot.isHovered}
                x={promoSpot.x}
                y={promoSpot.y}
                hasCoords={promoSpot.hasCoords}
                spotlightSize={68}
              />
              <IconFlameFill className="relative z-10 size-[16px] shrink-0 text-[#ff8a65]" />
              <span className="relative z-10 text-[rgba(255,255,255,0.96)]">大促</span>
            </button>
          )}

          <button
            type="button"
            aria-label="对比商品"
            onPointerEnter={(e) => updatePointer('compare', e)}
            onPointerMove={(e) => updatePointer('compare', e)}
            onPointerLeave={() => clearHover('compare')}
            className="relative z-10 flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] px-[18px] text-[16px] leading-[22px] font-semibold whitespace-nowrap active:opacity-85"
          >
            <SpatialPillLayers
              hasIdlePlatter
              isActive={false}
              isHovered={compareSpot.isHovered}
              x={compareSpot.x}
              y={compareSpot.y}
              hasCoords={compareSpot.hasCoords}
              spotlightSize={68}
            />
            <span className="relative z-10 text-[rgba(255,255,255,0.96)]">对比</span>
          </button>

          <button
            type="button"
            aria-label="客服咨询"
            onPointerEnter={(e) => updatePointer('service', e)}
            onPointerMove={(e) => updatePointer('service', e)}
            onPointerLeave={() => clearHover('service')}
            className="relative z-10 flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] px-[18px] text-[16px] leading-[22px] font-semibold whitespace-nowrap active:opacity-85"
          >
            <SpatialPillLayers
              hasIdlePlatter
              isActive={false}
              isHovered={serviceSpot.isHovered}
              x={serviceSpot.x}
              y={serviceSpot.y}
              hasCoords={serviceSpot.hasCoords}
              spotlightSize={68}
            />
            <span className="relative z-10 text-[rgba(255,255,255,0.96)]">客服</span>
          </button>

          <button
            type="button"
            aria-pressed={detailMode === '3d'}
            onPointerEnter={(e) => updatePointer('3d', e)}
            onPointerMove={(e) => updatePointer('3d', e)}
            onPointerLeave={() => clearHover('3d')}
            onClick={() => onSelectMode('3d')}
            className="relative z-10 flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] px-[20px] text-[17px] leading-[22px] font-semibold whitespace-nowrap active:opacity-85"
          >
            <SpatialPillLayers
              hasIdlePlatter
              isActive={detailMode === '3d'}
              isHovered={mode3dSpot.isHovered}
              x={mode3dSpot.x}
              y={mode3dSpot.y}
              hasCoords={mode3dSpot.hasCoords}
              spotlightSize={64}
            />
            <span className="relative z-10 text-[rgba(255,255,255,0.96)]">3D</span>
          </button>
        </div>
      )}

      {/* 2. 右侧动作组合：收藏 / 加购 / 购买 */}
      <div
        className={`relative z-10 flex shrink-0 items-center gap-[8px] ${!isFloating3dPanel ? 'ml-[16px]' : ''}`}
        data-node-id="177:2436"
      >
        {/* 收藏：左侧半圆胶囊 (100px) + 右侧统一 8px 标准圆角 */}
        <button
          type="button"
          aria-label="收藏商品"
          aria-pressed={isFavorited}
          onPointerEnter={(e) => updatePointer('favorite', e)}
          onPointerMove={(e) => updatePointer('favorite', e)}
          onPointerLeave={() => clearHover('favorite')}
          onClick={onToggleFavorite}
          className="relative flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-bl-[100px] rounded-br-[8px] rounded-tl-[100px] rounded-tr-[8px] px-[20px] transition-opacity duration-150 active:opacity-85"
        >
          <SpatialPillLayers
            hasIdlePlatter
            isActive={isFavorited}
            isHovered={favSpot.isHovered}
            x={favSpot.x}
            y={favSpot.y}
            hasCoords={favSpot.hasCoords}
            spotlightSize={64}
            roundedClassName="rounded-bl-[100px] rounded-br-[8px] rounded-tl-[100px] rounded-tr-[8px]"
          />
          <IconStar
            filled={isFavorited}
            className="relative z-10 size-[21px] transition-colors duration-200"
            style={{
              color: isFavorited ? '#FFD166' : 'rgba(255, 255, 255, 0.96)',
            }}
          />
        </button>

        {/* 加入购物车：四侧统一 8px 标准圆角，与左右两侧相邻按钮内侧圆角完全对齐 */}
        <button
          type="button"
          aria-label="加入购物车"
          aria-pressed={isAddedToCart}
          onPointerEnter={(e) => updatePointer('cart', e)}
          onPointerMove={(e) => updatePointer('cart', e)}
          onPointerLeave={() => clearHover('cart')}
          onClick={onAddToCart}
          className="relative flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[8px] px-[20px] transition-opacity duration-150 active:opacity-85"
        >
          <SpatialPillLayers
            hasIdlePlatter
            isActive={isAddedToCart}
            isHovered={cartSpot.isHovered}
            x={cartSpot.x}
            y={cartSpot.y}
            hasCoords={cartSpot.hasCoords}
            spotlightSize={64}
            roundedClassName="rounded-[8px]"
          />
          <IconCartSemibold
            className="relative z-10 size-[21px] transition-colors duration-200"
            style={{
              color: isAddedToCart ? '#FF926B' : 'rgba(255, 255, 255, 0.96)',
            }}
          />
        </button>

        {/* 购买 CTA：左侧统一 8px 标准圆角 + 右侧半圆胶囊 (100px)，固定宽 168px */}
        <button
          type="button"
          onClick={onBuyNow}
          className="relative flex h-[44px] w-[168px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-bl-[8px] rounded-br-[100px] rounded-tl-[8px] rounded-tr-[100px] bg-[#ff6842] px-[36px] text-[17px] leading-[22px] font-semibold whitespace-nowrap text-[rgba(255,255,255,0.96)] transition-all duration-150 hover:brightness-105 active:scale-[0.96]"
        >
          {primaryCtaLabel}
        </button>
      </div>
      </div>
    </div>
  );
}
