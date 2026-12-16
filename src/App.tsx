import { memo, type PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SpatialLightingProvider, useSpatialLighting } from './config/lightingContext';
import {
  DEFAULT_LAMP_TUNING,
  resolveRuntimeStageParams,
  type CameraViewMode,
  type ExperimentPolarity,
  type LampColorVariant,
  type LampPlacementMode,
  type NegativeDimensionsState,
  type StageMode,
} from './config/stageConfig';
import { StageContainer } from './stage/StageContainer';
import { StageSwitcher } from './ui/components/StageSwitcher';
import {
  HOME_ICON_EXIT_SETTLE_MS,
  HOME_PANEL_EXIT_SETTLE_MS,
  VisionHomeView,
} from './ui/components/VisionHomeView';
import { SpatialShopWindow } from './ui/SpatialShopWindow';
import { type SpatialUiDomRefs, SpatialViewport } from './ui/SpatialViewport';

const MemoStageContainer = memo(StageContainer);
const MemoStageSwitcher = memo(StageSwitcher);

type AppLaunchPhase = 'idle' | 'launching' | 'opening' | 'closing';
const APP_OPEN_ANIM_MS = 270;
/** 关闭窗口时先让前景内容退场约 75ms，再唤回桌面图标与左栏避免双层元素互糊 */
const APP_CLOSE_HOME_ENTER_DELAY_MS = 75;
/** 窗口与工具栏在 200ms 内完全淡出至透明与 blur(0)，215ms 时安全卸载零闪跳 */
const APP_CLOSE_WINDOW_UNMOUNT_MS = 215;
/** 桌面图标最晚于 75 + 68 + 225 = 368ms 落位，375ms 时正式恢复交互 */
const APP_CLOSE_SETTLE_MS = 375;

function resolveInitialAppOpenState(): boolean {
  const rawView = new URLSearchParams(window.location.search).get('view')?.toLowerCase();
  if (!rawView || rawView === 'home') return false;
  return (
    rawView === 'shelf' ||
    rawView === 'app' ||
    rawView === 'promo-venue' ||
    rawView === 'promo' ||
    rawView === 'venue' ||
    rawView === 'detail' ||
    rawView === 'checkout' ||
    rawView === 'a07' ||
    rawView === 'order-complete' ||
    rawView === 'complete' ||
    rawView === 'a08'
  );
}

function resolveInitialProduct3dState(): boolean {
  const params = new URLSearchParams(window.location.search);
  return (
    params.get('view')?.toLowerCase() === 'detail' &&
    params.get('mode')?.toLowerCase() === '3d'
  );
}

function SpatialAppShell() {
  const initialParams = useMemo(
    () => resolveRuntimeStageParams(window.location.search),
    []
  );
  const [stageMode, setStageMode] = useState<StageMode>(initialParams.stageMode);
  const [cameraView, setCameraView] = useState<CameraViewMode>(initialParams.cameraView);
  const [headFollow, setHeadFollow] = useState<boolean>(initialParams.headFollow);
  const [negativeDimensions, setNegativeDimensions] = useState<NegativeDimensionsState>(
    initialParams.negativeDimensions
  );
  const [isAppOpen, setIsAppOpen] = useState<boolean>(() => resolveInitialAppOpenState());
  const [launchPhase, setLaunchPhase] = useState<AppLaunchPhase>('idle');
  const [isClosingWindow, setIsClosingWindow] = useState<boolean>(false);
  const [isHomeReady, setIsHomeReady] = useState<boolean>(true);
  const [launchSeed, setLaunchSeed] = useState<number>(1);
  const [splashReplaySignal, setSplashReplaySignal] = useState(0);
  const launchTimerRef = useRef<number | null>(null);
  const closeHomeTimerRef = useRef<number | null>(null);
  const closeWindowTimerRef = useRef<number | null>(null);
  const experimentPolarity: ExperimentPolarity =
    negativeDimensions.vd || negativeDimensions.io || negativeDimensions.di
      ? 'negative'
      : 'positive';

  const clearLaunchTimer = useCallback(() => {
    if (launchTimerRef.current !== null) {
      window.clearTimeout(launchTimerRef.current);
      launchTimerRef.current = null;
    }
    if (closeHomeTimerRef.current !== null) {
      window.clearTimeout(closeHomeTimerRef.current);
      closeHomeTimerRef.current = null;
    }
    if (closeWindowTimerRef.current !== null) {
      window.clearTimeout(closeWindowTimerRef.current);
      closeWindowTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearLaunchTimer, [clearLaunchTimer]);

  const handleLaunchShoppingApp = useCallback(
    (withIconGrid = true) => {
      clearLaunchTimer();
      setIsClosingWindow(false);
      setIsHomeReady(true);
      setLaunchSeed(Math.floor(Math.random() * 0xffffffff) + 1);
      setIsAppOpen(false);
      setLaunchPhase('launching');
      const exitWaitMs = withIconGrid
        ? HOME_ICON_EXIT_SETTLE_MS
        : HOME_PANEL_EXIT_SETTLE_MS;
      launchTimerRef.current = window.setTimeout(() => {
        setIsAppOpen(true);
        setLaunchPhase('opening');
        launchTimerRef.current = window.setTimeout(() => {
          setLaunchPhase('idle');
          launchTimerRef.current = null;
        }, APP_OPEN_ANIM_MS);
      }, exitWaitMs);
    },
    [clearLaunchTimer]
  );

  const handleExitToHome = useCallback(() => {
    clearLaunchTimer();
    isProduct3dActiveRef.current = false;
    setIsProduct3dActive(false);
    setLampPlacement('center');
    setCameraView('overview');
    setIsLampOn(false);
    setIsModelOneToOne(false);
    setIsModelBoundsActive(false);
    setShowModelDimensions(false);
    setLaunchSeed(Math.floor(Math.random() * 0xffffffff) + 1);
    setIsAppOpen(false);
    setLaunchPhase('closing');
    setIsClosingWindow(true);
    setIsHomeReady(false);

    closeHomeTimerRef.current = window.setTimeout(() => {
      setIsHomeReady(true);
      closeHomeTimerRef.current = null;
    }, APP_CLOSE_HOME_ENTER_DELAY_MS);

    closeWindowTimerRef.current = window.setTimeout(() => {
      setIsClosingWindow(false);
      closeWindowTimerRef.current = null;
    }, APP_CLOSE_WINDOW_UNMOUNT_MS);

    launchTimerRef.current = window.setTimeout(() => {
      setLaunchPhase('idle');
      launchTimerRef.current = null;
    }, APP_CLOSE_SETTLE_MS);
  }, [clearLaunchTimer]);

  const [isProduct3dActive, setIsProduct3dActive] = useState<boolean>(() =>
    resolveInitialProduct3dState()
  );
  const [lampPlacement, setLampPlacement] = useState<LampPlacementMode>(() =>
    initialParams.cameraView === 'tabletop' ? 'tabletop' : 'center'
  );
  const [isLampOn, setIsLampOn] = useState<boolean>(DEFAULT_LAMP_TUNING.lampOn);
  const [isModelOneToOne, setIsModelOneToOne] = useState<boolean>(false);
  const [isModelBoundsActive, setIsModelBoundsActive] = useState<boolean>(false);
  const [showModelDimensions, setShowModelDimensions] = useState<boolean>(false);
  const [lampColorVariant, setLampColorVariant] = useState<LampColorVariant>('black-white');
  const [modelResetSignal, setModelResetSignal] = useState(0);
  const spatialUiRefs = useRef<SpatialUiDomRefs>({
    objectEl: null,
  });
  const stageModeRef = useRef<StageMode>(stageMode);
  const isProduct3dActiveRef = useRef<boolean>(isProduct3dActive);
  const autoSwitchedFromImageRef = useRef<boolean>(false);
  useEffect(() => {
    stageModeRef.current = stageMode;
  }, [stageMode]);
  useEffect(() => {
    isProduct3dActiveRef.current = isProduct3dActive;
  }, [isProduct3dActive]);
  const { setGazeOffset } = useSpatialLighting();

  const handleChangeStageMode = useCallback((nextMode: StageMode) => {
    autoSwitchedFromImageRef.current = false;
    setStageMode(nextMode);
  }, []);

  // 若当前在静图模式下点击机位切换，自动切回高质 3D 场景并切换至目标机位
  const handleChangeCameraView = useCallback((nextView: CameraViewMode) => {
    setCameraView(nextView);
    if (isProduct3dActiveRef.current) {
      setLampPlacement(nextView === 'tabletop' ? 'tabletop' : 'center');
    }
    if (stageModeRef.current === 'image') {
      autoSwitchedFromImageRef.current = false;
      setStageMode('high');
    }
  }, []);

  // 点击底部工具栏「放桌面」：在页面居中自由查看 与 放到客厅茶几桌面并切向桌面视角 之间切换
  const handleToggleLampPlacement = useCallback(() => {
    setLampPlacement((prev) => {
      const next: LampPlacementMode = prev === 'tabletop' ? 'center' : 'tabletop';
      setCameraView(next === 'tabletop' ? 'tabletop' : 'overview');
      if (next === 'tabletop' && stageModeRef.current === 'image') {
        autoSwitchedFromImageRef.current = false;
        setStageMode('high');
      }
      return next;
    });
  }, []);

  const handleProduct3dActiveChange = useCallback((active: boolean) => {
    isProduct3dActiveRef.current = active;
    setIsProduct3dActive(active);
    if (active) {
      if (stageModeRef.current === 'image') {
        autoSwitchedFromImageRef.current = true;
        setStageMode('high');
      }
      return;
    }
    if (!active) {
      // 退出 3D 模式后复位为居中默认、关灯初始态与客厅全景机位，保证下次点开 3D 时先在页面正中呈现
      setLampPlacement('center');
      setCameraView('overview');
      setIsLampOn(false);
      setIsModelOneToOne(false);
      setIsModelBoundsActive(false);
      setShowModelDimensions(false);
      if (autoSwitchedFromImageRef.current) {
        autoSwitchedFromImageRef.current = false;
        setStageMode('image');
      }
    }
  }, []);

  const handleToggleLamp = useCallback(() => {
    setIsLampOn((prev) => !prev);
  }, []);

  const handleToggleOneToOne = useCallback(() => {
    setIsModelOneToOne((prev) => !prev);
  }, []);

  const handleToggleBounds = useCallback(() => {
    setIsModelBoundsActive((prev) => {
      const next = !prev;
      if (!next) {
        setShowModelDimensions(false);
      }
      return next;
    });
  }, []);

  const handleToggleDimensions = useCallback(() => {
    if (!isModelBoundsActive) return;
    setShowModelDimensions((prev) => !prev);
  }, [isModelBoundsActive]);

  const handleReset3dModel = useCallback(() => {
    setIsLampOn(false);
    setIsModelOneToOne(false);
    setIsModelBoundsActive(false);
    setShowModelDimensions(false);
    setLampColorVariant('black-white');
    setModelResetSignal((n) => n + 1);
  }, []);

  // 若当前在静图模式下点击跟随开关，自动切回高质 3D 场景并开启跟随
  const handleToggleHeadFollow = useCallback(() => {
    if (stageModeRef.current === 'image') {
      autoSwitchedFromImageRef.current = false;
      setStageMode('high');
      setHeadFollow(true);
      return;
    }
    setHeadFollow((prev) => !prev);
  }, []);

  const handleChangePolarity = useCallback((nextPolarity: ExperimentPolarity) => {
    if (nextPolarity === 'positive') {
      setNegativeDimensions({ vd: false, io: false, di: false });
      return;
    }
    setNegativeDimensions({ vd: true, io: true, di: true });
  }, []);

  const handleToggleNegativeDimension = useCallback((key: keyof NegativeDimensionsState) => {
    setNegativeDimensions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }, []);

  const handleReplaySplashAd = useCallback(() => {
    setNegativeDimensions((prev) => (prev.io ? prev : { ...prev, io: true }));
    if (!isAppOpen) {
      handleLaunchShoppingApp();
      return;
    }
    setSplashReplaySignal((n) => n + 1);
  }, [handleLaunchShoppingApp, isAppOpen]);

  // 将指针在视口中的相对位置映射为轻度视线视差 (-1 ~ 1)，驱动玻璃高光描边随视线自然微动
  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      setGazeOffset({ x: nx, y: ny });
    },
    [setGazeOffset]
  );

  return (
    <main
      onPointerMove={handlePointerMove}
      className="relative h-screen w-screen overflow-hidden"
    >
      {/* Layer 0：底层空间背景舞台（默认加载 3D 客厅与台灯，支持切换高质 / 低质 / 静图、全景 / 桌面与视角跟随） */}
      <MemoStageContainer
        mode={stageMode}
        cameraView={cameraView}
        headFollow={headFollow}
        debug={initialParams.debug}
        negativeVD={negativeDimensions.vd}
        showProduct={isProduct3dActive}
        lampPlacement={lampPlacement}
        lampColorVariant={lampColorVariant}
        isOneToOne={isModelOneToOne}
        showBounds={isModelBoundsActive}
        showDimensions={showModelDimensions}
        isLampOn={isLampOn}
        onSetLampOn={setIsLampOn}
        modelResetSignal={modelResetSignal}
        spatialUiRefs={spatialUiRefs}
      />

      {/* Layer 1：顶层 16:9 悬浮空间 UI（包含 A-00 visionOS 桌面首页启动器与空间购主窗口） */}
      <SpatialViewport is3DMode={stageMode !== 'image'} spatialUiRefs={spatialUiRefs}>
        <div
          data-experiment-polarity={experimentPolarity}
          data-app-open={isAppOpen ? 'true' : 'false'}
          data-launch-phase={launchPhase}
          className="pointer-events-none contents"
        >
          {!isAppOpen && isHomeReady && (
            <VisionHomeView
              onLaunchShoppingApp={handleLaunchShoppingApp}
              launchPhase={launchPhase}
              launchSeed={launchSeed}
            />
          )}

          {(isAppOpen || isClosingWindow) && (
            <SpatialShopWindow
              experimentGroup={initialParams.experimentGroup}
              experimentPolarity={experimentPolarity}
              negativeIO={negativeDimensions.io}
              negativeDI={negativeDimensions.di}
              splashReplaySignal={splashReplaySignal}
              lampPlacement={lampPlacement}
              onToggleLampPlacement={handleToggleLampPlacement}
              isOneToOne={isModelOneToOne}
              onToggleOneToOne={handleToggleOneToOne}
              isBoundsActive={isModelBoundsActive}
              onToggleBounds={handleToggleBounds}
              showDimensions={showModelDimensions}
              onToggleDimensions={handleToggleDimensions}
              isLampOn={isLampOn}
              onToggleLamp={handleToggleLamp}
              onLampColorChange={setLampColorVariant}
              onReset3dModel={handleReset3dModel}
              onProduct3dActiveChange={handleProduct3dActiveChange}
              onExitToHome={handleExitToHome}
              windowLaunchPhase={
                launchPhase === 'opening'
                  ? 'opening'
                  : isClosingWindow
                    ? 'closing'
                    : 'idle'
              }
            />
          )}
        </div>
      </SpatialViewport>

      {/* 左下角隐藏式背景、机位、跟随与正负向实验模式切换（默认隐藏，鼠标移入左下角时显示） */}
      <MemoStageSwitcher
        mode={stageMode}
        cameraView={cameraView}
        headFollow={headFollow}
        polarity={experimentPolarity}
        negativeDimensions={negativeDimensions}
        onChangeMode={handleChangeStageMode}
        onChangeCameraView={handleChangeCameraView}
        onToggleHeadFollow={handleToggleHeadFollow}
        onChangePolarity={handleChangePolarity}
        onToggleNegativeDimension={handleToggleNegativeDimension}
        onReplaySplashAd={handleReplaySplashAd}
      />
    </main>
  );
}

/**
 * 根组件：严格执行“底层空间舞台 Layer 0 + 顶层悬浮空间 UI Layer 1”双层解耦架构
 * 并通过 SpatialLightingProvider 桥接空间光影与玻璃高光描边
 */
export function App() {
  return (
    <SpatialLightingProvider>
      <SpatialAppShell />
    </SpatialLightingProvider>
  );
}

export default App;
