import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_PLATFORM_BRAND,
  PLATFORM_BRAND_META,
  type PlatformBrand,
} from '../../config/stageConfig';
import { SpatialForegroundLayer } from '../SpatialViewport';
import { SpatialPillLayers, usePillSpotlight } from './GazeHoverSpotlight';
import { GlassSpecularBorder } from './GlassSpecularBorder';
import { IconBagFill } from './SfIcons';

interface VisionHomeViewProps {
  brand?: PlatformBrand;
  onLaunchShoppingApp: (withIconGrid?: boolean) => void;
  launchPhase?: 'idle' | 'launching' | 'opening' | 'closing';
  launchSeed?: number;
}

type HomeTabId = 'apps' | 'people' | 'environments';

interface HomeAppItem {
  id: string;
  label: string;
  iconUrl?: string;
  isPrimaryApp?: boolean;
  nodeId: string;
}

const HOME_TABS: ReadonlyArray<{ id: HomeTabId; label: string; iconUrl: string }> = [
  { id: 'apps', label: '应用', iconUrl: '/assets/home/tab-apps.png' },
  { id: 'people', label: '联系人', iconUrl: '/assets/home/tab-people.png' },
  { id: 'environments', label: '环境', iconUrl: '/assets/home/tab-environments.png' },
];

const FIRST_ROW_APPS: ReadonlyArray<HomeAppItem> = [
  { id: 'tv', label: 'TV', iconUrl: '/assets/home/app-tv.png', nodeId: '372:907' },
  { id: 'music', label: 'Music', iconUrl: '/assets/home/app-music.png', nodeId: '372:908' },
  {
    id: 'mindfulness',
    label: 'Mindfulness',
    iconUrl: '/assets/home/app-mindfulness.png',
    nodeId: '372:909',
  },
  {
    id: 'settings',
    label: 'Settings',
    iconUrl: '/assets/home/app-settings.png',
    nodeId: '372:910',
  },
];

const SECOND_ROW_APPS: ReadonlyArray<HomeAppItem> = [
  {
    id: 'freeform',
    label: 'Freeform',
    iconUrl: '/assets/home/app-freeform.png',
    nodeId: '372:912',
  },
  { id: 'safari', label: 'Safari', iconUrl: '/assets/home/app-safari.png', nodeId: '372:913' },
  { id: 'photos', label: 'Photos', iconUrl: '/assets/home/app-photos.png', nodeId: '372:914' },
  { id: 'notes', label: 'Notes', iconUrl: '/assets/home/app-notes.png', nodeId: '372:915' },
  {
    id: 'app-store',
    label: 'App Store',
    iconUrl: '/assets/home/app-appstore.png',
    nodeId: '372:916',
  },
];

const THIRD_ROW_APPS: ReadonlyArray<HomeAppItem> = [
  {
    id: 'spatial-shop',
    label: '空间购',
    isPrimaryApp: true,
    nodeId: '372:918',
  },
  {
    id: 'messages',
    label: 'Messages',
    iconUrl: '/assets/home/app-messages.png',
    nodeId: '372:919',
  },
  {
    id: 'keynote',
    label: 'Keynote',
    iconUrl: '/assets/home/app-keynote.png',
    nodeId: '372:920',
  },
  {
    id: 'compatible',
    label: 'Compatible Apps',
    iconUrl: '/assets/home/app-compatible.png',
    nodeId: '372:921',
  },
];

const SELECTED_APP_ID = 'spatial-shop';
const SELECTED_APP_EXIT_DELAY_MS = 105;
export const HOME_ICON_EXIT_SETTLE_MS = 320;
export const HOME_PANEL_EXIT_SETTLE_MS = 195;

const SCREEN_CENTER_X = 960;
const SCREEN_CENTER_Y = 540;
const HOME_CELL_WIDTH = 164;
const HOME_CELL_HEIGHT = 148;
const HOME_GRID_TOP = 318;
const TAB_BAR_LEFT = 236;
const TAB_BAR_TOP = 450;

const ALL_HOME_APP_IDS: readonly string[] = [
  ...FIRST_ROW_APPS,
  ...SECOND_ROW_APPS,
  ...THIRD_ROW_APPS,
].map((item) => item.id);

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * 为非选中的桌面软件图标分配随机错落延迟（0~79ms，190ms 动画呈紧凑波浪重叠散开），
 * 被点击打开的选中软件排在末尾（105ms 起，210ms 动画至 315ms）收尾后再弹出应用界面。
 */
function buildStaggeredExitDelays(
  ids: readonly string[],
  seed: number,
  selectedAppId: string
): Record<string, number> {
  const rng = createSeededRng(seed);
  const otherIds = ids.filter((id) => id !== selectedAppId);
  const slotStepMs = 7;
  const slots = otherIds.map((_, index) => index * slotStepMs);
  for (let i = slots.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  const result: Record<string, number> = {
    [selectedAppId]: SELECTED_APP_EXIT_DELAY_MS,
  };
  otherIds.forEach((id, index) => {
    const jitter = Math.round((rng() - 0.5) * 4);
    result[id] = Math.max(0, slots[index] + jitter);
  });
  return result;
}

/**
 * 为退出至桌面的图标分配反向错落延迟：当前关闭的「空间购」图标率先于 0ms 锚定回位，
 * 其余 12 个图标以 14~68ms 轻错落波浪紧随飞入，与启动散开呈对称空间动线。
 */
function buildStaggeredEnterDelays(
  ids: readonly string[],
  seed: number,
  selectedAppId: string
): Record<string, number> {
  const rng = createSeededRng(seed + 97);
  const otherIds = ids.filter((id) => id !== selectedAppId);
  const slotStepMs = 5;
  const slots = otherIds.map((_, index) => 16 + index * slotStepMs);
  for (let i = slots.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  const result: Record<string, number> = {
    [selectedAppId]: 0,
  };
  otherIds.forEach((id, index) => {
    const jitter = Math.round((rng() - 0.5) * 4);
    result[id] = Math.max(12, slots[index] + jitter);
  });
  return result;
}

function HomeAppButton({
  item,
  highlightPulse,
  isLaunching,
  isClosing,
  exitDelayMs,
  enterDelayMs,
  rowIndex,
  colIndex,
  rowLength,
  onClick,
}: {
  item: HomeAppItem;
  highlightPulse: boolean;
  isLaunching: boolean;
  isClosing: boolean;
  exitDelayMs: number;
  enterDelayMs: number;
  rowIndex: number;
  colIndex: number;
  rowLength: number;
  onClick: () => void;
}) {
  const isTransitioning = isLaunching || isClosing;
  const motionClass = isLaunching
    ? item.isPrimaryApp
      ? 'animate-home-selected-icon-exit pointer-events-none'
      : 'animate-home-icon-exit pointer-events-none'
    : isClosing
      ? item.isPrimaryApp
        ? 'animate-home-selected-icon-enter pointer-events-none'
        : 'animate-home-icon-enter pointer-events-none'
      : '';
  const blurDelayMs = exitDelayMs + (item.isPrimaryApp ? 35 : 30);
  const opacityDelayMs = exitDelayMs + (item.isPrimaryApp ? 50 : 40);

  const rowStartX = SCREEN_CENTER_X - (rowLength * HOME_CELL_WIDTH) / 2;
  const cellLeft = rowStartX + colIndex * HOME_CELL_WIDTH;
  const cellTop = HOME_GRID_TOP + rowIndex * HOME_CELL_HEIGHT;
  const originX = SCREEN_CENTER_X - cellLeft;
  const originY = SCREEN_CENTER_Y - cellTop;

  return (
    <button
      type="button"
      data-node-id={item.nodeId}
      data-app-id={item.id}
      data-exit-delay-ms={isLaunching ? String(exitDelayMs) : undefined}
      data-enter-delay-ms={isClosing ? String(enterDelayMs) : undefined}
      aria-label={item.isPrimaryApp ? `打开${item.label}应用` : item.label}
      onClick={onClick}
      style={
        isLaunching
          ? {
              transformOrigin: `${originX}px ${originY}px`,
              animationDelay: `${exitDelayMs}ms, ${blurDelayMs}ms, ${opacityDelayMs}ms`,
            }
          : isClosing
            ? {
                transformOrigin: `${originX}px ${originY}px`,
                animationDelay: `${enterDelayMs}ms, ${enterDelayMs}ms, ${enterDelayMs}ms`,
              }
            : undefined
      }
      className={`group flex h-[148px] w-[164px] shrink-0 cursor-pointer flex-col items-center gap-[10px] px-[12px] pt-[22px] pb-[20px] text-center focus:outline-none ${motionClass}`}
    >
      <span
        className={`relative flex size-[76px] shrink-0 items-center justify-center overflow-hidden rounded-[500px] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isTransitioning
            ? ''
            : 'group-hover:scale-[1.06] group-active:scale-[0.95]'
        } ${
          item.isPrimaryApp
            ? 'border-2 border-[rgba(255,255,255,0.24)] bg-[#ff6842] shadow-[0_10px_22px_rgba(0,0,0,0.28)]'
            : 'shadow-[0_8px_18px_rgba(0,0,0,0.24)]'
        } ${!isTransitioning && highlightPulse && item.isPrimaryApp ? 'ring-4 ring-white/75 scale-[1.07]' : ''}`}
      >
        {item.isPrimaryApp ? (
          <IconBagFill className="relative z-10 size-[34px] text-white" />
        ) : (
          item.iconUrl && (
            <img
              src={item.iconUrl}
              alt={item.label}
              draggable={false}
              className="pointer-events-none absolute inset-0 size-full rounded-[500px] object-cover"
            />
          )
        )}

        <img
          src="/assets/home/specular-highlight.png"
          alt=""
          aria-hidden
          draggable={false}
          className="pointer-events-none absolute inset-0 z-20 size-full rounded-[500px] object-cover mix-blend-screen"
        />
      </span>

      <span
        className={`flex h-[20px] items-center justify-center leading-[20px] whitespace-nowrap drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)] transition-colors duration-150 ${
          item.isPrimaryApp
            ? 'text-[14px] font-medium text-[rgba(255,255,255,0.94)] group-hover:text-white'
            : 'text-[13px] font-normal text-[rgba(255,255,255,0.74)] group-hover:text-[rgba(255,255,255,0.92)]'
        }`}
      >
        {item.label}
      </span>
    </button>
  );
}

/**
 * A-00 visionOS 空间桌面首页启动器（1:1 还原 Figma node 372:592）
 * - 左侧悬浮垂直三入口 Tab Bar（应用 / 联系人 / 环境）
 * - 中央 4-5-4 错位圆角应用图标网格
 * - 点击第三行左侧珊瑚色「空间购」图标平滑拉起 SpatialShopWindow 进入购物体验
 */
export function VisionHomeView({
  brand = DEFAULT_PLATFORM_BRAND,
  onLaunchShoppingApp,
  launchPhase = 'idle',
  launchSeed = 1,
}: VisionHomeViewProps) {
  const brandName = PLATFORM_BRAND_META[brand].name;
  const thirdRowApps = useMemo(
    () =>
      THIRD_ROW_APPS.map((item) =>
        item.isPrimaryApp ? { ...item, label: brandName } : item
      ),
    [brandName]
  );
  const [activeHomeTab, setActiveHomeTab] = useState<HomeTabId>('apps');
  const [hintText, setHintText] = useState<string | null>(null);
  const [pulsePrimary, setPulsePrimary] = useState(false);
  const hintTimerRef = useRef<number | null>(null);

  const isLaunching = launchPhase === 'launching';
  const isClosing = launchPhase === 'closing';
  const [isReturningGlassFrom, setIsReturningGlassFrom] = useState(() => isClosing);
  const iconExitDelays = useMemo(
    () => buildStaggeredExitDelays(ALL_HOME_APP_IDS, launchSeed, SELECTED_APP_ID),
    [launchSeed]
  );
  const iconEnterDelays = useMemo(
    () => buildStaggeredEnterDelays(ALL_HOME_APP_IDS, launchSeed, SELECTED_APP_ID),
    [launchSeed]
  );

  useEffect(() => {
    if (!isClosing) {
      setIsReturningGlassFrom(false);
      return;
    }
    setIsReturningGlassFrom(true);
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setIsReturningGlassFrom(false);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [isClosing]);

  const { updatePointer, clearHover, getProps } = usePillSpotlight<HomeTabId>();

  useEffect(() => {
    return () => {
      if (hintTimerRef.current !== null) {
        window.clearTimeout(hintTimerRef.current);
      }
    };
  }, []);

  const showLaunchHint = (appLabel: string) => {
    setHintText(`「${appLabel}」未参与本次实验  请点击「${brandName}」图标进入`);
    setPulsePrimary(true);
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
    }
    hintTimerRef.current = window.setTimeout(() => {
      setHintText(null);
      setPulsePrimary(false);
      hintTimerRef.current = null;
    }, 2200);
  };

  const handleTabSelect = (tabId: HomeTabId) => {
    setActiveHomeTab(tabId);
    if (tabId !== 'apps') {
      setHintText(null);
    }
  };

  return (
    <div
      data-node-id="372:592"
      data-name="A-00 桌面"
      className={`pointer-events-none absolute inset-0 h-[1080px] w-[1920px] ${
        isLaunching ? 'z-20' : 'z-10'
      }`}
    >
      {/* 左侧悬浮 visionOS Home Tab Bar（372:895，挂载到靠前 3D 前景平面） */}
      <SpatialForegroundLayer>
        <nav
          aria-label="桌面视图切换栏"
          data-node-id="372:895"
          className={`absolute left-[236px] top-[450px] z-20 flex flex-col items-center gap-[12px] overflow-hidden rounded-[34px] px-[12px] py-[12px] ${
            isLaunching
              ? 'pointer-events-none animate-home-tabbar-exit'
              : isClosing
                ? 'pointer-events-none'
                : 'pointer-events-auto'
          }`}
          style={{
            transformOrigin:
              isLaunching || isClosing
                ? `${SCREEN_CENTER_X - TAB_BAR_LEFT}px ${SCREEN_CENTER_Y - TAB_BAR_TOP}px`
                : undefined,
            transform: isClosing
              ? `translate3d(0, 0, 0) scale(${isReturningGlassFrom ? 1.12 : 1})`
              : undefined,
            backgroundColor: isReturningGlassFrom
              ? 'rgba(128, 128, 128, 0.08)'
              : 'rgba(128, 128, 128, 0.3)',
            backdropFilter: 'blur(50px) saturate(1.12)',
            WebkitBackdropFilter: 'blur(50px) saturate(1.12)',
            boxShadow: isReturningGlassFrom
              ? '0 0 0 rgba(0, 0, 0, 0)'
              : '0 10px 28px rgba(0, 0, 0, 0.14)',
            transition: isClosing
              ? 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1), background-color 180ms ease-out, box-shadow 220ms ease-out'
              : undefined,
          }}
        >
          <div
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200 ease-out"
            style={{ opacity: isReturningGlassFrom ? 0 : 1 }}
          >
            <GlassSpecularBorder
              strokeWidth={1.4}
              roundedClassName="rounded-[34px]"
              className="z-20"
            />
          </div>

          <div
            className="relative z-10 flex flex-col items-center gap-[12px] transition-opacity duration-200 ease-out"
            style={{ opacity: isReturningGlassFrom ? 0 : 1 }}
          >
            {HOME_TABS.map((tab) => {
              const isActive = tab.id === activeHomeTab;
              const spot = getProps(tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-label={tab.label}
                  aria-pressed={isActive}
                  onPointerEnter={(e) => updatePointer(tab.id, e)}
                  onPointerMove={(e) => updatePointer(tab.id, e)}
                  onPointerLeave={() => clearHover(tab.id)}
                  onClick={() => handleTabSelect(tab.id)}
                  className="relative z-10 flex size-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] transition-opacity duration-150 active:opacity-85"
                >
                  <SpatialPillLayers
                    isActive={isActive}
                    isHovered={spot.isHovered}
                    x={spot.x}
                    y={spot.y}
                    hasCoords={spot.hasCoords}
                    spotlightSize={56}
                  />
                  <img
                    src={tab.iconUrl}
                    alt={tab.label}
                    draggable={false}
                    className="relative z-10 size-[32px] object-contain"
                  />
                </button>
              );
            })}
          </div>
        </nav>
      </SpatialForegroundLayer>

      {/* 中央 App 图标网格（apps 视图）或 联系人/环境轻量提示面板 */}
      {activeHomeTab === 'apps' ? (
        <div
          data-node-id="372:905"
          data-name="App Icons"
          className={`absolute left-1/2 top-[318px] flex -translate-x-1/2 flex-col items-center ${
            isLaunching || isClosing ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <div data-node-id="372:906" className="flex items-start justify-center">
            {FIRST_ROW_APPS.map((item, colIndex) => (
              <HomeAppButton
                key={item.id}
                item={item}
                highlightPulse={pulsePrimary}
                isLaunching={isLaunching}
                isClosing={isClosing}
                exitDelayMs={iconExitDelays[item.id] ?? 0}
                enterDelayMs={iconEnterDelays[item.id] ?? 0}
                rowIndex={0}
                colIndex={colIndex}
                rowLength={FIRST_ROW_APPS.length}
                onClick={() => showLaunchHint(item.label)}
              />
            ))}
          </div>

          <div data-node-id="372:911" className="flex items-start justify-center">
            {SECOND_ROW_APPS.map((item, colIndex) => (
              <HomeAppButton
                key={item.id}
                item={item}
                highlightPulse={pulsePrimary}
                isLaunching={isLaunching}
                isClosing={isClosing}
                exitDelayMs={iconExitDelays[item.id] ?? 0}
                enterDelayMs={iconEnterDelays[item.id] ?? 0}
                rowIndex={1}
                colIndex={colIndex}
                rowLength={SECOND_ROW_APPS.length}
                onClick={() => showLaunchHint(item.label)}
              />
            ))}
          </div>

          <div data-node-id="372:917" className="flex items-start justify-center">
            {thirdRowApps.map((item, colIndex) => (
              <HomeAppButton
                key={item.id}
                item={item}
                highlightPulse={pulsePrimary}
                isLaunching={isLaunching}
                isClosing={isClosing}
                exitDelayMs={iconExitDelays[item.id] ?? 0}
                enterDelayMs={iconEnterDelays[item.id] ?? 0}
                rowIndex={2}
                colIndex={colIndex}
                rowLength={thirdRowApps.length}
                onClick={
                  item.isPrimaryApp
                    ? () => onLaunchShoppingApp(true)
                    : () => showLaunchHint(item.label)
                }
              />
            ))}
          </div>
        </div>
      ) : (
        <div
          className={`corner-superellipse absolute left-1/2 top-[340px] flex w-[480px] flex-col items-center gap-[18px] overflow-hidden rounded-[54px] p-[32px] text-center ${
            isLaunching
              ? 'pointer-events-none animate-home-tabbar-exit'
              : isClosing
                ? 'pointer-events-none'
                : 'pointer-events-auto'
          }`}
          style={{
            transform: `translateX(-50%) scale(${isReturningGlassFrom ? 0.94 : 1})`,
            backgroundColor: isReturningGlassFrom
              ? 'rgba(128, 128, 128, 0.12)'
              : 'rgba(128, 128, 128, 0.3)',
            backdropFilter: 'blur(50px) saturate(1.12)',
            WebkitBackdropFilter: 'blur(50px) saturate(1.12)',
            boxShadow: isReturningGlassFrom
              ? '0 0 0 rgba(0, 0, 0, 0)'
              : '0 24px 64px rgba(0, 0, 0, 0.28)',
            transition: isClosing
              ? 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1), background-color 180ms ease-out, box-shadow 220ms ease-out'
              : undefined,
          }}
        >
          <div
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200 ease-out"
            style={{ opacity: isReturningGlassFrom ? 0 : 1 }}
          >
            <GlassSpecularBorder
              strokeWidth={1.4}
              roundedClassName="rounded-[54px]"
              superellipse
              className="z-20"
            />
          </div>
          <div
            className="relative z-10 flex flex-col items-center gap-[18px] transition-opacity duration-200 ease-out"
            style={{ opacity: isReturningGlassFrom ? 0 : 1 }}
          >
            <h2 className="text-[22px] font-medium text-[rgba(255,255,255,0.96)]">
              {activeHomeTab === 'people' ? '空间联系人' : '沉浸环境空间'}
            </h2>
            <p className="text-[15px] leading-[22px] text-[rgba(255,255,255,0.72)]">
              {`当前已就绪空间购物实验环境，请返回应用桌面或直接打开「${brandName}」。`}
            </p>
            <div className="flex items-center gap-[12px]">
              <button
                type="button"
                onClick={() => setActiveHomeTab('apps')}
                className="cursor-pointer rounded-[100px] bg-[rgba(255,255,255,0.16)] px-[22px] py-[10px] text-[15px] font-medium text-white transition-colors duration-150 hover:bg-[rgba(255,255,255,0.24)]"
              >
                返回应用桌面
              </button>
              <button
                type="button"
                onClick={() => onLaunchShoppingApp(false)}
                className="cursor-pointer rounded-[100px] bg-[#ff6842] px-[22px] py-[10px] text-[15px] font-medium text-white transition-all duration-150 hover:brightness-105 active:scale-[0.97]"
              >
                {`打开${brandName}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 轻量化非目标应用点击提示胶囊 */}
      {hintText && (
        <div
          role="status"
          className={`pointer-events-none absolute bottom-[96px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-[8px] overflow-hidden rounded-[100px] px-[20px] py-[10px] ${
            isLaunching ? 'animate-home-tabbar-exit' : ''
          }`}
          style={{
            backgroundColor: 'rgba(128, 128, 128, 0.35)',
            backdropFilter: 'blur(40px) saturate(1.12)',
            WebkitBackdropFilter: 'blur(40px) saturate(1.12)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.22)',
          }}
        >
          <GlassSpecularBorder
            strokeWidth={1}
            roundedClassName="rounded-[100px]"
            className="z-20"
          />
          <span className="relative z-10 text-[14px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.94)]">
            {hintText}
          </span>
        </div>
      )}
    </div>
  );
}
