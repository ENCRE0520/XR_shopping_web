import { SpatialPillLayers, usePillSpotlight } from './GazeHoverSpotlight';
import { GlassSpecularBorder } from './GlassSpecularBorder';
import { type GlassLaunchControl, resolveGlassLaunchShell } from './glassLaunchStyle';

export type ToolbarFilterId = 'recommended' | 'following' | 'categories';

interface ToolbarItem {
  id: ToolbarFilterId;
  label: string;
}

const TOOLBAR_ITEMS: ToolbarItem[] = [
  { id: 'recommended', label: '推荐' },
  { id: 'following', label: '关注' },
  { id: 'categories', label: '类别' },
];

interface ToolbarProps {
  activeFilter: ToolbarFilterId;
  onSelectFilter: (filter: ToolbarFilterId) => void;
  glassControl?: GlassLaunchControl;
}

/**
 * 底部居中悬浮 Ornament Toolbar（1:1 还原 Apple Design Resources & Figma 164:910）
 */
export function Toolbar({
  activeFilter,
  onSelectFilter,
  glassControl,
}: ToolbarProps) {
  const { updatePointer, clearHover, getProps } = usePillSpotlight<ToolbarFilterId>();
  const glassShell = resolveGlassLaunchShell({
    control: glassControl,
    baseTransform: 'translateX(-50%)',
  });

  return (
    <div
      role="tablist"
      aria-label="货架频道切换"
      data-node-id="164:910"
      className="pointer-events-auto absolute bottom-[-34px] left-1/2 z-30 flex items-start overflow-hidden rounded-[100px] p-[12px]"
      style={glassShell.style}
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
        className={`relative z-10 flex items-start gap-[8px] ${glassShell.contentOpacityDurationClass}`}
        style={{ opacity: glassShell.isCollapsed ? 0 : 1 }}
      >
      {TOOLBAR_ITEMS.map((item) => {
        const isActive = item.id === activeFilter;
        const spot = getProps(item.id);

        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onPointerEnter={(e) => updatePointer(item.id, e)}
            onPointerMove={(e) => updatePointer(item.id, e)}
            onPointerLeave={() => clearHover(item.id)}
            onClick={() => onSelectFilter(item.id)}
            className="relative z-10 flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] px-[20px] text-[17px] leading-[22px] font-semibold whitespace-nowrap transition-opacity duration-150 active:opacity-85"
          >
            <SpatialPillLayers
              isActive={isActive}
              isHovered={spot.isHovered}
              x={spot.x}
              y={spot.y}
              hasCoords={spot.hasCoords}
              spotlightSize={72}
            />

            <span
              className="relative z-10 transition-colors duration-200"
              style={
                isActive
                  ? { color: 'rgba(255, 255, 255, 0.98)' }
                  : spot.isHovered
                    ? { color: 'rgba(255, 255, 255, 0.94)' }
                    : { color: 'rgba(255, 255, 255, 0.72)' }
              }
            >
              {item.label}
            </span>
          </button>
        );
      })}
      </div>
    </div>
  );
}
