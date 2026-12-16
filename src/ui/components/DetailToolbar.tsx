import { SpatialPillLayers, usePillSpotlight } from './GazeHoverSpotlight';
import { GlassSpecularBorder } from './GlassSpecularBorder';
import { type GlassLaunchControl, resolveGlassLaunchShell } from './glassLaunchStyle';
import { IconCartSemibold, IconStar } from './SfIcons';

export type DetailBarMode = 'overview' | 'specs' | '3d';
type DetailPillId = 'detail' | '3d' | 'favorite' | 'cart';

interface DetailToolbarProps {
  variant?: 'detail' | '3d-panel';
  detailMode: DetailBarMode;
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

  const detailSpot = getProps('detail');
  const mode3dSpot = getProps('3d');
  const favSpot = getProps('favorite');
  const cartSpot = getProps('cart');

  const isFloating3dPanel = variant === '3d-panel';
  const isSpecsActive = !isFloating3dPanel && detailMode === 'specs';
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
      data-node-id={isFloating3dPanel ? '190:1631' : isSpecsActive ? '188:670' : '177:2433'}
      className="pointer-events-auto absolute z-30 flex items-center overflow-hidden rounded-[100px] p-[12px]"
      style={{
        left: '640px',
        top: '686px',
        transformOrigin: '0% -276px',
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

      {/* 1. 商品详情（A-03 激活态为实心白底黑字；在 3D 模式点击可返回全宽详情页） */}
      <button
        type="button"
        aria-pressed={isSpecsActive}
        onPointerEnter={(e) => updatePointer('detail', e)}
        onPointerMove={(e) => updatePointer('detail', e)}
        onPointerLeave={() => clearHover('detail')}
        onClick={() =>
          onSelectMode(
            isFloating3dPanel ? 'overview' : isSpecsActive ? 'overview' : 'specs'
          )
        }
        className={`relative z-10 flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] px-[20px] text-[17px] leading-[22px] font-semibold whitespace-nowrap transition-all duration-200 active:opacity-85 ${
          isSpecsActive ? 'bg-[rgba(255,255,255,0.96)] shadow-xs' : ''
        }`}
      >
        {!isSpecsActive && (
          <SpatialPillLayers
            hasIdlePlatter
            isActive={false}
            isHovered={detailSpot.isHovered}
            x={detailSpot.x}
            y={detailSpot.y}
            hasCoords={detailSpot.hasCoords}
            spotlightSize={72}
          />
        )}
        <span
          className={`relative z-10 transition-colors duration-200 ${
            isSpecsActive ? 'text-black' : 'text-[rgba(255,255,255,0.96)]'
          }`}
        >
          商品详情
        </span>
      </button>

      {/* 2. 3D 视图（进入 3D 模式时向右收起折叠） */}
      <button
        type="button"
        aria-pressed={detailMode === '3d'}
        aria-hidden={isFloating3dPanel}
        tabIndex={isFloating3dPanel ? -1 : 0}
        onPointerEnter={(e) => updatePointer('3d', e)}
        onPointerMove={(e) => updatePointer('3d', e)}
        onPointerLeave={() => clearHover('3d')}
        onClick={() => onSelectMode('3d')}
        className={`relative z-10 flex h-[44px] shrink-0 items-center justify-center overflow-hidden rounded-[100px] text-[17px] leading-[22px] font-semibold whitespace-nowrap transition-[max-width,opacity,padding,margin] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] active:opacity-85 ${
          isFloating3dPanel
            ? 'pointer-events-none ml-0 max-w-0 px-0 opacity-0'
            : 'ml-[16px] max-w-[80px] cursor-pointer px-[20px] opacity-100'
        }`}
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

      {/* 3. 右侧动作组合：收藏 / 加购 / 购买 */}
      <div className="relative z-10 ml-[16px] flex shrink-0 items-center gap-[8px]" data-node-id="177:2436">
        {/* 收藏：左半圆胶囊 (100px) + 右侧标准 10px 圆角（不使用 superellipse） */}
        <button
          type="button"
          aria-label="收藏商品"
          aria-pressed={isFavorited}
          onPointerEnter={(e) => updatePointer('favorite', e)}
          onPointerMove={(e) => updatePointer('favorite', e)}
          onPointerLeave={() => clearHover('favorite')}
          onClick={onToggleFavorite}
          className="relative flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-bl-[100px] rounded-br-[10px] rounded-tl-[100px] rounded-tr-[10px] px-[20px] transition-opacity duration-150 active:opacity-85"
        >
          <SpatialPillLayers
            hasIdlePlatter
            isActive={isFavorited}
            isHovered={favSpot.isHovered}
            x={favSpot.x}
            y={favSpot.y}
            hasCoords={favSpot.hasCoords}
            spotlightSize={64}
            roundedClassName="rounded-bl-[100px] rounded-br-[10px] rounded-tl-[100px] rounded-tr-[10px]"
          />
          <IconStar
            filled={isFavorited}
            className="relative z-10 size-[21px] transition-colors duration-200"
            style={{
              color: isFavorited ? '#FFD166' : 'rgba(255, 255, 255, 0.96)',
            }}
          />
        </button>

        {/* 加入购物车：superellipse(1.5) + 12px 圆角（8px × 1.5） */}
        <button
          type="button"
          aria-label="加入购物车"
          aria-pressed={isAddedToCart}
          onPointerEnter={(e) => updatePointer('cart', e)}
          onPointerMove={(e) => updatePointer('cart', e)}
          onPointerLeave={() => clearHover('cart')}
          onClick={onAddToCart}
          className="corner-superellipse relative flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[12px] px-[20px] transition-opacity duration-150 active:opacity-85"
        >
          <SpatialPillLayers
            hasIdlePlatter
            isActive={isAddedToCart}
            isHovered={cartSpot.isHovered}
            x={cartSpot.x}
            y={cartSpot.y}
            hasCoords={cartSpot.hasCoords}
            spotlightSize={64}
            roundedClassName="corner-superellipse rounded-[12px]"
          />
          <IconCartSemibold
            className="relative z-10 size-[21px] transition-colors duration-200"
            style={{
              color: isAddedToCart ? '#FF926B' : 'rgba(255, 255, 255, 0.96)',
            }}
          />
        </button>

        {/* 购买 CTA：左侧标准 10px 圆角（不使用 superellipse）+ 右半圆胶囊 (100px)，固定宽 168px */}
        <button
          type="button"
          onClick={onBuyNow}
          className="relative flex h-[44px] w-[168px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-bl-[10px] rounded-br-[100px] rounded-tl-[10px] rounded-tr-[100px] bg-[#ff6842] px-[36px] text-[17px] leading-[22px] font-semibold whitespace-nowrap text-[rgba(255,255,255,0.96)] transition-all duration-150 hover:brightness-105 active:scale-[0.96]"
        >
          {primaryCtaLabel}
        </button>
      </div>
      </div>
    </div>
  );
}
