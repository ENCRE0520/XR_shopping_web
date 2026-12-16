import { type ReactNode, useEffect, useRef, useState } from 'react';
import { SpatialPillLayers, usePillSpotlight } from './GazeHoverSpotlight';
import { GlassSpecularBorder } from './GlassSpecularBorder';
import { type GlassLaunchControl, resolveGlassLaunchShell } from './glassLaunchStyle';
import {
  IconCart,
  IconEllipsisMessage,
  IconMagnifyingGlass,
  IconPerson,
  IconSquareGrid2x2,
} from './SfIcons';

export type NavTabId = 'home' | 'search' | 'messages' | 'cart' | 'profile';

interface NavTabItem {
  id: NavTabId;
  label: string;
  renderIcon: (className: string) => ReactNode;
}

const NAV_TABS: NavTabItem[] = [
  {
    id: 'home',
    label: '首页',
    renderIcon: (className) => <IconSquareGrid2x2 className={className} />,
  },
  {
    id: 'search',
    label: '搜索',
    renderIcon: (className) => <IconMagnifyingGlass className={className} />,
  },
  {
    id: 'messages',
    label: '消息',
    renderIcon: (className) => <IconEllipsisMessage className={className} />,
  },
  {
    id: 'cart',
    label: '购物车',
    renderIcon: (className) => <IconCart className={className} />,
  },
  {
    id: 'profile',
    label: '我的',
    renderIcon: (className) => <IconPerson className={className} />,
  },
];

const TABBAR_COLLAPSED_WIDTH = 68;
const TABBAR_EXPANDED_WIDTH = 156;
const TABBAR_DWELL_MS = 2000;

interface TabBarProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  /** 在 A-04 3D 落桌模式下向左侧扩展留白至 x=170px（相对 1280 窗口容器为 -198px） */
  leftOffsetPx?: number;
  glassControl?: GlassLaunchControl;
}

/**
 * 左侧悬浮 visionOS 垂直 Tab Bar（1:1 还原 Figma 139:738 / 164:909 / 190:1629）
 */
export function TabBar({
  activeTab,
  onSelectTab,
  leftOffsetPx = -96,
  glassControl,
}: TabBarProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { updatePointer, clearHover, getProps } = usePillSpotlight<NavTabId>();
  const dwellTimerRef = useRef<number | null>(null);
  const lockedCollapsedRef = useRef(false);

  const clearDwellTimer = () => {
    if (dwellTimerRef.current !== null) {
      window.clearTimeout(dwellTimerRef.current);
      dwellTimerRef.current = null;
    }
  };

  useEffect(() => clearDwellTimer, []);

  const scheduleExpand = () => {
    if (lockedCollapsedRef.current || isExpanded || dwellTimerRef.current !== null) return;
    dwellTimerRef.current = window.setTimeout(() => {
      setIsExpanded(true);
      dwellTimerRef.current = null;
    }, TABBAR_DWELL_MS);
  };

  const handlePointerLeave = () => {
    clearDwellTimer();
    lockedCollapsedRef.current = false;
    clearHover();
    setIsExpanded(false);
  };

  const handleTabClick = (tabId: NavTabId) => {
    if (!isExpanded) {
      clearDwellTimer();
      lockedCollapsedRef.current = true;
    }
    onSelectTab(tabId);
  };

  const glassShell = resolveGlassLaunchShell({
    control: glassControl,
    baseTransform: `translate3d(${leftOffsetPx + 96}px, 0, 0)`,
    idleBoxShadow: isExpanded
      ? '0 18px 44px rgba(0, 0, 0, 0.22)'
      : '0 10px 28px rgba(0, 0, 0, 0.14)',
  });

  return (
    <nav
      aria-label="主导航栏"
      data-node-id={isExpanded ? '164:909' : '139:738'}
      data-expanded={isExpanded ? 'true' : 'false'}
      onPointerEnter={scheduleExpand}
      onPointerMove={scheduleExpand}
      onPointerLeave={handlePointerLeave}
      className="pointer-events-auto absolute top-[214px] z-30 flex flex-col items-start overflow-hidden rounded-[34px] p-[12px]"
      style={{
        left: '-96px',
        width: `${isExpanded ? TABBAR_EXPANDED_WIDTH : TABBAR_COLLAPSED_WIDTH}px`,
        ...glassShell.style,
        transition:
          glassControl && glassControl.phase !== 'idle'
            ? glassShell.style.transition
            : isExpanded
              ? 'width 380ms cubic-bezier(0.22, 1, 0.36, 1) 0ms, transform 230ms cubic-bezier(0.16, 1, 0.3, 1), background-color 180ms ease-out, box-shadow 220ms ease-out'
              : 'width 340ms cubic-bezier(0.22, 1, 0.36, 1) 70ms, transform 230ms cubic-bezier(0.16, 1, 0.3, 1), background-color 180ms ease-out, box-shadow 220ms ease-out',
      }}
    >
      {/* 随空间光影变化的 Glass Specular 描边（1.4px） */}
      <div
        className={`pointer-events-none absolute inset-0 z-20 ${glassShell.contentOpacityDurationClass}`}
        style={{ opacity: glassShell.isCollapsed ? 0 : 1 }}
      >
        <GlassSpecularBorder
          strokeWidth={1.4}
          roundedClassName="rounded-[34px]"
          className="z-20"
        />
      </div>

      <div
        className={`relative z-10 flex w-full flex-col items-start gap-[12px] ${glassShell.contentOpacityDurationClass}`}
        style={{ opacity: glassShell.isCollapsed ? 0 : 1 }}
      >
      {NAV_TABS.map((tab) => {
        const isActive = tab.id === activeTab;
        const spot = getProps(tab.id);
        const textStyle = isActive
          ? { color: 'rgba(255, 255, 255, 0.98)' }
          : spot.isHovered
            ? { color: 'rgba(255, 255, 255, 0.94)' }
            : { color: 'rgba(255, 255, 255, 0.72)' };

        return (
          <button
            key={tab.id}
            type="button"
            aria-label={tab.label}
            aria-pressed={isActive}
            onPointerEnter={(e) => updatePointer(tab.id, e)}
            onPointerMove={(e) => updatePointer(tab.id, e)}
            onPointerLeave={() => clearHover(tab.id)}
            onClick={() => handleTabClick(tab.id)}
            className="relative z-10 flex h-[44px] w-full shrink-0 cursor-pointer items-center gap-[4px] overflow-hidden rounded-[100px] transition-opacity duration-150 active:opacity-85"
          >
            <SpatialPillLayers
              isActive={isActive}
              isHovered={spot.isHovered}
              x={spot.x}
              y={spot.y}
              hasCoords={spot.hasCoords}
              spotlightSize={68}
            />

            {/* 图标容器固定 44×44：展开过程中图标位置锁定 */}
            <span
              className="relative z-10 flex size-[44px] shrink-0 items-center justify-center transition-colors duration-200"
              style={textStyle}
            >
              {tab.renderIcon('size-[44px]')}
            </span>

            {/* 展开文本标签：禁用截断省略号，纯透明度过渡 */}
            <span
              className={`relative z-10 shrink-0 pr-[28px] text-[17px] leading-[22px] font-medium whitespace-nowrap transition-opacity ${
                isExpanded
                  ? 'opacity-100 duration-[240ms] delay-[100ms] ease-out'
                  : 'pointer-events-none opacity-0 duration-[140ms] delay-0 ease-out'
              }`}
              style={textStyle}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
      </div>
    </nav>
  );
}
