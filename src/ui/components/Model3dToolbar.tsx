import type { ProductColorOption } from '../../data/products';
import { SpatialPillLayers, usePillSpotlight } from './GazeHoverSpotlight';
import { GlassSpecularBorder } from './GlassSpecularBorder';
import {
  IconArrowCounterclockwise,
  IconGuidepointVerticalNumbers,
  IconLightbulb,
  IconSquareArrowtriangleOutward,
  IconTabletopPlace,
  IconXmarkCircleFill,
} from './SfIcons';

type Model3dControlId = 'one-to-one' | 'bounds' | 'dimensions' | 'tabletop' | 'lamp' | 'reset';

interface Model3dToolbarProps {
  colors: ProductColorOption[];
  selectedColorIndex: number;
  onSelectColor: (index: number) => void;
  isOneToOne: boolean;
  onToggleOneToOne: () => void;
  isBoundsActive: boolean;
  onToggleBounds: () => void;
  showDimensions: boolean;
  onToggleDimensions: () => void;
  isPlacedOnTable: boolean;
  onTogglePlaceOnTable: () => void;
  isLampOn: boolean;
  onToggleLamp: () => void;
  onReset: () => void;
  onClose: () => void;
  animClassName?: string;
}

/**
 * A-04 3D 模型空间调试控制栏（1:1 还原 Figma node 91:58 / 214:2262）
 * - 定位在 1920×1080 画布底部居中的空间舞台下方（x=688, y=835, w=544, h=70，相对主窗 left=592px -translate-x-1/2 top=674px）
 * - 独立挂载于 15° 倾角右侧面板外层，保证 50px visionOS 毛玻璃背景模糊穿透生效
 */
export function Model3dToolbar({
  colors,
  selectedColorIndex,
  onSelectColor,
  isOneToOne,
  onToggleOneToOne,
  isBoundsActive,
  onToggleBounds,
  showDimensions,
  onToggleDimensions,
  isPlacedOnTable,
  onTogglePlaceOnTable,
  isLampOn,
  onToggleLamp,
  onReset,
  onClose,
  animClassName = '',
}: Model3dToolbarProps) {
  const { updatePointer, clearHover, getProps } = usePillSpotlight<Model3dControlId>();

  const scaleSpot = getProps('one-to-one');
  const boundsSpot = getProps('bounds');
  const dimensionsSpot = getProps('dimensions');
  const tabletopSpot = getProps('tabletop');
  const lampSpot = getProps('lamp');
  const resetSpot = getProps('reset');

  const visibleColors = colors.slice(0, 2);
  const safeSelectedColorIndex =
    visibleColors.length > 0 ? selectedColorIndex % visibleColors.length : 0;

  return (
    <div className="pointer-events-none absolute left-[592px] top-[674px] z-20 -translate-x-1/2">
      <div
        role="toolbar"
        aria-label="3D 模型调试工具栏"
        data-node-id="214:2262"
        className={`pointer-events-auto relative flex h-[70px] items-center gap-[28px] overflow-hidden rounded-[100px] py-[12px] pl-[12px] pr-[24px] ${animClassName}`}
        style={{
          backgroundColor: 'rgba(128, 128, 128, 0.3)',
          backdropFilter: 'blur(50px) saturate(1.12)',
          WebkitBackdropFilter: 'blur(50px) saturate(1.12)',
          boxShadow: '0 18px 44px rgba(0, 0, 0, 0.24)',
        }}
      >

          {/* 随空间光影变化的 Glass Specular 描边（1.4px） */}
          <GlassSpecularBorder
            strokeWidth={1.4}
            roundedClassName="rounded-[100px]"
            className="z-20"
          />

          {/* 左侧 5 项 3D 模型控制区 */}
          <div
            data-node-id="215:2410"
            className="relative z-10 flex shrink-0 items-center gap-[16px]"
          >
            {/* 1. 1:1 真实比例切换 */}
            <button
              type="button"
              data-node-id="215:2384"
              aria-label="1:1 真实比例"
              aria-pressed={isOneToOne}
              onPointerEnter={(e) => updatePointer('one-to-one', e)}
              onPointerMove={(e) => updatePointer('one-to-one', e)}
              onPointerLeave={() => clearHover('one-to-one')}
              onClick={onToggleOneToOne}
              className={`relative flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] px-[20px] text-[18px] leading-[24px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-all duration-200 active:opacity-85 ${
                isOneToOne ? 'bg-[rgba(255,255,255,0.95)]' : ''
              }`}
            >
              {!isOneToOne && (
                <SpatialPillLayers
                  hasIdlePlatter
                  isActive={false}
                  isHovered={scaleSpot.isHovered}
                  x={scaleSpot.x}
                  y={scaleSpot.y}
                  hasCoords={scaleSpot.hasCoords}
                  spotlightSize={64}
                />
              )}
              <span
                className={`relative z-10 transition-colors duration-200 ${
                  isOneToOne ? 'text-[#2c2c2e]' : 'text-[rgba(255,255,255,0.96)]'
                }`}
              >
                1:1
              </span>
            </button>

            {/* 2. 边界缩放控制框开关 */}
            <button
              type="button"
              data-node-id="214:2373"
              aria-label="自由缩放边界"
              aria-pressed={isBoundsActive}
              onPointerEnter={(e) => updatePointer('bounds', e)}
              onPointerMove={(e) => updatePointer('bounds', e)}
              onPointerLeave={() => clearHover('bounds')}
              onClick={onToggleBounds}
              className={`relative flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] px-[20px] transition-all duration-200 active:opacity-85 ${
                isBoundsActive ? 'bg-[rgba(255,255,255,0.95)]' : ''
              }`}
            >
              {!isBoundsActive && (
                <SpatialPillLayers
                  hasIdlePlatter
                  isActive={false}
                  isHovered={boundsSpot.isHovered}
                  x={boundsSpot.x}
                  y={boundsSpot.y}
                  hasCoords={boundsSpot.hasCoords}
                  spotlightSize={64}
                />
              )}
              <IconSquareArrowtriangleOutward
                className={`relative z-10 size-[22px] transition-colors duration-200 ${
                  isBoundsActive ? 'text-[#2c2c2e]' : 'text-[rgba(255,255,255,0.96)]'
                }`}
              />
            </button>

            {/* 3. 实时尺寸标尺标注（需先开启外框才可激活） */}
            <button
              type="button"
              data-node-id="215:2386"
              aria-label="显示模型尺寸"
              aria-pressed={isBoundsActive && showDimensions}
              aria-disabled={!isBoundsActive}
              disabled={!isBoundsActive}
              onPointerEnter={(e) => {
                if (isBoundsActive) updatePointer('dimensions', e);
              }}
              onPointerMove={(e) => {
                if (isBoundsActive) updatePointer('dimensions', e);
              }}
              onPointerLeave={() => clearHover('dimensions')}
              onClick={onToggleDimensions}
              className={`relative flex h-[44px] shrink-0 items-center justify-center overflow-hidden rounded-[100px] px-[20px] transition-all duration-200 ${
                !isBoundsActive
                  ? 'cursor-not-allowed opacity-35'
                  : showDimensions
                    ? 'cursor-pointer bg-[rgba(255,255,255,0.95)] active:opacity-85'
                    : 'cursor-pointer active:opacity-85'
              }`}
            >
              {!(isBoundsActive && showDimensions) && (
                <SpatialPillLayers
                  hasIdlePlatter
                  isActive={false}
                  isHovered={isBoundsActive && dimensionsSpot.isHovered}
                  x={dimensionsSpot.x}
                  y={dimensionsSpot.y}
                  hasCoords={dimensionsSpot.hasCoords}
                  spotlightSize={64}
                />
              )}
              <IconGuidepointVerticalNumbers
                className={`relative z-10 size-[24px] transition-colors duration-200 ${
                  isBoundsActive && showDimensions
                    ? 'text-[#2c2c2e]'
                    : 'text-[rgba(255,255,255,0.96)]'
                }`}
              />
            </button>

            {/* 3.5 放置到客厅桌面（始终保持「桌面试摆」文案与 ARKit 图标，激活态白底深灰无阴影） */}
            <button
              type="button"
              aria-label="桌面试摆"
              aria-pressed={isPlacedOnTable}
              onPointerEnter={(e) => updatePointer('tabletop', e)}
              onPointerMove={(e) => updatePointer('tabletop', e)}
              onPointerLeave={() => clearHover('tabletop')}
              onClick={onTogglePlaceOnTable}
              className={`relative flex h-[44px] shrink-0 cursor-pointer items-center justify-center gap-[6px] overflow-hidden rounded-[100px] px-[16px] text-[15px] leading-[20px] font-medium whitespace-nowrap transition-all duration-200 active:opacity-85 ${
                isPlacedOnTable ? 'bg-[rgba(255,255,255,0.95)]' : ''
              }`}
            >
              {!isPlacedOnTable && (
                <SpatialPillLayers
                  hasIdlePlatter
                  isActive={false}
                  isHovered={tabletopSpot.isHovered}
                  x={tabletopSpot.x}
                  y={tabletopSpot.y}
                  hasCoords={tabletopSpot.hasCoords}
                  spotlightSize={72}
                />
              )}
              <IconTabletopPlace
                className={`relative z-10 size-[20px] transition-colors duration-200 ${
                  isPlacedOnTable ? 'text-[#2c2c2e]' : 'text-[rgba(255,255,255,0.96)]'
                }`}
              />
              <span
                className={`relative z-10 transition-colors duration-200 ${
                  isPlacedOnTable ? 'text-[#2c2c2e]' : 'text-[rgba(255,255,255,0.96)]'
                }`}
              >
                桌面试摆
              </span>
            </button>

            {/* 3.6 灯光开关纯图标按钮（激活时白底深灰图标无阴影） */}
            <button
              type="button"
              aria-label={isLampOn ? '关闭灯光' : '开启灯光'}
              aria-pressed={isLampOn}
              onPointerEnter={(e) => updatePointer('lamp', e)}
              onPointerMove={(e) => updatePointer('lamp', e)}
              onPointerLeave={() => clearHover('lamp')}
              onClick={onToggleLamp}
              className={`relative flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] px-[20px] transition-all duration-200 active:opacity-85 ${
                isLampOn ? 'bg-[rgba(255,255,255,0.95)]' : ''
              }`}
            >
              {!isLampOn && (
                <SpatialPillLayers
                  hasIdlePlatter
                  isActive={false}
                  isHovered={lampSpot.isHovered}
                  x={lampSpot.x}
                  y={lampSpot.y}
                  hasCoords={lampSpot.hasCoords}
                  spotlightSize={64}
                />
              )}
              <IconLightbulb
                lit={isLampOn}
                className={`relative z-10 size-[22px] transition-colors duration-200 ${
                  isLampOn ? 'text-[#2c2c2e]' : 'text-[rgba(255,255,255,0.96)]'
                }`}
              />
            </button>

            {/* 4. 2 款商品配色快速切换胶囊（黑白 / 橙白） */}
            <div
              role="radiogroup"
              aria-label="3D 模型配色切换"
              data-node-id="215:2390"
              className="relative flex h-[44px] shrink-0 items-center gap-[12px] overflow-hidden rounded-[100px] bg-[rgba(255,255,255,0.17)] px-[6px]"
            >
              {visibleColors.map((color, index) => {
                const isSelected = index === safeSelectedColorIndex;
                return (
                  <button
                    key={color.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={color.label}
                    onClick={() => onSelectColor(index)}
                    className={`relative size-[32px] shrink-0 cursor-pointer overflow-hidden rounded-full transition-all duration-150 hover:scale-105 active:scale-95 ${
                      isSelected
                        ? 'ring-2 ring-[rgba(255,255,255,0.92)]'
                        : 'border border-[rgba(255,255,255,0.22)]'
                    }`}
                  >
                    <svg viewBox="0 0 32 32" className="size-full">
                      <path d="M0 0H32L0 32V0Z" fill={color.primaryHex} />
                      <path d="M32 32H0L32 0V32Z" fill={color.secondaryHex} />
                    </svg>
                  </button>
                );
              })}
            </div>

            {/* 5. 重置模型位置与参数 */}
            <button
              type="button"
              data-node-id="215:2407"
              aria-label="重置 3D 模型设置"
              onPointerEnter={(e) => updatePointer('reset', e)}
              onPointerMove={(e) => updatePointer('reset', e)}
              onPointerLeave={() => clearHover('reset')}
              onClick={onReset}
              className="relative flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] px-[20px] transition-opacity duration-150 active:opacity-85"
            >
              <SpatialPillLayers
                hasIdlePlatter
                isActive={false}
                isHovered={resetSpot.isHovered}
                x={resetSpot.x}
                y={resetSpot.y}
                hasCoords={resetSpot.hasCoords}
                spotlightSize={64}
              />
              <IconArrowCounterclockwise className="relative z-10 size-[22px] text-[rgba(255,255,255,0.96)]" />
            </button>
          </div>

          {/* 右侧关闭 3D 模式按钮 */}
          <button
            type="button"
            data-node-id="215:2409"
            aria-label="退出 3D 预览"
            onClick={onClose}
            className="relative z-10 -mx-[3px] flex size-[28px] shrink-0 cursor-pointer items-center justify-center rounded-full text-[rgba(255,255,255,0.96)] transition-transform duration-150 hover:scale-105 active:scale-95"
          >
            <IconXmarkCircleFill className="size-[23px]" />
          </button>
      </div>
    </div>
  );
}
