import { SpatialPillLayers, usePillSpotlight } from './GazeHoverSpotlight';
import { GlassSpecularBorder } from './GlassSpecularBorder';
import { IconCheckmark } from './SfIcons';
import type { ProductColorOption } from '../../data/products';

export type ActiveSpecMenu = 'color' | 'size' | null;

interface SpecContextMenuProps {
  mode: 'color' | 'size';
  topPx: number;
  colors: ProductColorOption[];
  selectedColorIndex: number;
  onSelectColor: (index: number) => void;
  sizes: string[];
  selectedSizeIndex: number;
  onSelectSize: (index: number) => void;
  onClose: () => void;
}

/**
 * A-02 规格选择 Context Menu（1:1 还原 Figma node 188:1093 / Apple visionOS Menus）
 * - 挂载于主玻璃 Window 之外的同级顶层，避开 Window 内 Backdrop Root，确保 backdrop-filter: blur(50px)
 *   能够真正将后方规格行与评论文字柔和虚化；
 * - 位置锚定于右侧 24px（对应 Figma x=206, y=221, width: 280px, padding: 12px, gap: 8px, item: 56px）。
 */
export function SpecContextMenu({
  mode,
  topPx,
  colors,
  selectedColorIndex,
  onSelectColor,
  sizes,
  selectedSizeIndex,
  onSelectSize,
  onClose,
}: SpecContextMenuProps) {
  const { updatePointer, clearHover, getProps } = usePillSpotlight<string>();

  const itemCount = mode === 'color' ? colors.length : sizes.length;

  return (
    <div
      role="menu"
      aria-label={mode === 'color' ? '选择商品颜色' : '选择商品尺寸'}
      data-node-id="188:1093"
      data-menu-mode={mode}
      onClick={(e) => e.stopPropagation()}
      className="corner-superellipse pointer-events-auto absolute right-[24px] z-40 flex w-[280px] flex-col gap-[8px] overflow-hidden rounded-[51px] p-[12px]"
      style={{
        top: `${topPx}px`,
        minHeight: `${24 + itemCount * 56 + Math.max(0, itemCount - 1) * 8}px`,
        boxShadow: '0 20px 48px rgba(0, 0, 0, 0.34)',
      }}
    >
      {/* 底层 visionOS 玻璃质感材质：位于 Window 之外，使用强虚化抹除后方高对比文本锐边 */}
      <div
        aria-hidden
        className="corner-superellipse pointer-events-none absolute inset-0 rounded-[51px]"
        style={{
          backgroundColor: 'rgba(112, 110, 108, 0.56)',
          backdropFilter: 'blur(64px) saturate(1.12)',
          WebkitBackdropFilter: 'blur(64px) saturate(1.12)',
        }}
      />

      {/* 随空间光影变化的 Glass Specular 描边（1.4px + superellipse(1.5)） */}
      <GlassSpecularBorder
        strokeWidth={1.4}
        roundedClassName="rounded-[51px]"
        superellipse
        className="z-20"
      />

      {mode === 'color'
        ? colors.map((color, index) => {
            const itemId = `color-${color.id}`;
            const isSelected = index === selectedColorIndex;
            const spot = getProps(itemId);

            return (
              <button
                key={color.id}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onPointerEnter={(e) => updatePointer(itemId, e)}
                onPointerMove={(e) => updatePointer(itemId, e)}
                onPointerLeave={() => clearHover(itemId)}
                onClick={() => {
                  onSelectColor(index);
                  onClose();
                }}
                className="relative z-10 flex h-[56px] w-full shrink-0 cursor-pointer items-center gap-[10px] overflow-hidden rounded-[100px] px-[14px] text-left transition-opacity duration-150 active:opacity-85"
              >
                <SpatialPillLayers
                  isActive={isSelected}
                  isHovered={spot.isHovered}
                  x={spot.x}
                  y={spot.y}
                  hasCoords={spot.hasCoords}
                  spotlightSize={84}
                />

                <span className="relative z-10 flex size-[18px] shrink-0 items-center justify-center text-[rgba(255,255,255,0.96)]">
                  {isSelected && <IconCheckmark className="size-[16px]" />}
                </span>

                <span className="relative z-10 size-[26px] shrink-0 overflow-hidden rounded-full border border-[rgba(255,255,255,0.28)]">
                  <svg viewBox="0 0 32 32" className="size-full">
                    <path d="M0 0H32L0 32V0Z" fill={color.primaryHex} />
                    <path d="M32 32H0L32 0V32Z" fill={color.secondaryHex} />
                  </svg>
                </span>

                <span className="relative z-10 flex-1 overflow-hidden text-[15px] leading-[20px] font-medium text-ellipsis whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                  {color.label}
                </span>
              </button>
            );
          })
        : sizes.map((sizeLabel, index) => {
            const itemId = `size-${index}`;
            const isSelected = index === selectedSizeIndex;
            const spot = getProps(itemId);

            return (
              <button
                key={sizeLabel}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onPointerEnter={(e) => updatePointer(itemId, e)}
                onPointerMove={(e) => updatePointer(itemId, e)}
                onPointerLeave={() => clearHover(itemId)}
                onClick={() => {
                  onSelectSize(index);
                  onClose();
                }}
                className="relative z-10 flex h-[56px] w-full shrink-0 cursor-pointer items-center gap-[10px] overflow-hidden rounded-[100px] px-[14px] text-left transition-opacity duration-150 active:opacity-85"
              >
                <SpatialPillLayers
                  isActive={isSelected}
                  isHovered={spot.isHovered}
                  x={spot.x}
                  y={spot.y}
                  hasCoords={spot.hasCoords}
                  spotlightSize={84}
                />

                <span className="relative z-10 flex size-[18px] shrink-0 items-center justify-center text-[rgba(255,255,255,0.96)]">
                  {isSelected && <IconCheckmark className="size-[16px]" />}
                </span>

                <span className="relative z-10 flex-1 overflow-hidden text-[15px] leading-[20px] font-medium text-ellipsis whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                  {sizeLabel}
                </span>
              </button>
            );
          })}
    </div>
  );
}
