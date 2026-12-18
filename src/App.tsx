import { memo, type PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AUTO_DEMO_DURATION_MS,
  AUTO_DEMO_PRODUCT_ID,
  AUTO_DEMO_TIMELINE,
} from './config/autoDemoTimeline';
import { SpatialLightingProvider, useSpatialLighting } from './config/lightingContext';
import {
  DEFAULT_LAMP_TUNING,
  EXPERIMENT_VIDEO_PRESETS,
  VIDEO_DEFAULT_BRAND,
  resolveExperimentVideoPreset,
  resolveRuntimeStageParams,
  type CameraViewMode,
  type ExperimentPolarity,
  type ExperimentVideoPreset,
  type LampColorVariant,
  type LampPlacementMode,
  type NegativeDimensionsState,
  type PlatformBrand,
  type StageMode,
  type UiModuleMode,
} from './config/stageConfig';
import {
  TabSegmentRecorder,
  buildBatchManifestText,
  formatBatchZipFilename,
  formatRecordingFilename,
  requestTabCaptureStream,
  stopCaptureStream,
  triggerBlobDownload,
  type BatchRecordedManifestItem,
} from './utils/autoRecorder';
import { createZipBlob, type ZipInputEntry } from './utils/zipBuilder';
import { StageContainer } from './stage/StageContainer';
import { SpatialCursor } from './ui/components/SpatialCursor';
import { StageSwitcher } from './ui/components/StageSwitcher';
import {
  HOME_ICON_EXIT_SETTLE_MS,
  HOME_PANEL_EXIT_SETTLE_MS,
  VisionHomeView,
} from './ui/components/VisionHomeView';
import { RedesignShopWindow } from './ui/redesign/RedesignShopWindow';
import { type ShopDemoHandle, SpatialShopWindow } from './ui/SpatialShopWindow';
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

function resolveInitialAppOpenState(
  autoDemo = false,
  uiModule: UiModuleMode = 'classic'
): boolean {
  if (autoDemo) return false;
  if (uiModule === 'redesign') return true;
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
  const [stageMode, setStageMode] = useState<StageMode>(() =>
    initialParams.autoDemo && initialParams.stageMode === 'image'
      ? 'high'
      : initialParams.stageMode
  );
  const [cameraView, setCameraView] = useState<CameraViewMode>(initialParams.cameraView);
  const [headFollow, setHeadFollow] = useState<boolean>(initialParams.headFollow);
  const [negativeDimensions, setNegativeDimensions] = useState<NegativeDimensionsState>(
    initialParams.negativeDimensions
  );
  const [platformBrand, setPlatformBrand] = useState<PlatformBrand>(initialParams.brand);
  const [uiModule, setUiModule] = useState<UiModuleMode>(initialParams.uiModule);
  const [isAppOpen, setIsAppOpen] = useState<boolean>(() =>
    resolveInitialAppOpenState(initialParams.autoDemo, initialParams.uiModule)
  );
  const [launchPhase, setLaunchPhase] = useState<AppLaunchPhase>('idle');
  const [isClosingWindow, setIsClosingWindow] = useState<boolean>(false);
  const [isHomeReady, setIsHomeReady] = useState<boolean>(true);
  const [launchSeed, setLaunchSeed] = useState<number>(1);
  const [splashReplaySignal, setSplashReplaySignal] = useState(0);
  const [isAutoDemoRunning, setIsAutoDemoRunning] = useState<boolean>(false);
  const [isWaitingAutoDemoScene, setIsWaitingAutoDemoScene] = useState<boolean>(false);
  const [isStageSceneReady, setIsStageSceneReady] = useState<boolean>(false);
  const [autoDemoStartMs, setAutoDemoStartMs] = useState<number | null>(null);
  const [autoDemoProgressSec, setAutoDemoProgressSec] = useState<number>(0);
  const [isAutoRecording, setIsAutoRecording] = useState<boolean>(false);
  const [isPackingZip, setIsPackingZip] = useState<boolean>(false);
  const [packingZipCount, setPackingZipCount] = useState<number>(0);
  const shopDemoRef = useRef<ShopDemoHandle>(null);
  const autoDemoTimersRef = useRef<number[]>([]);
  const autoDemoTickerRef = useRef<number | null>(null);
  const isStageSceneReadyRef = useRef<boolean>(false);
  isStageSceneReadyRef.current = isStageSceneReady;
  const negativeIoRef = useRef<boolean>(initialParams.negativeDimensions.io);
  negativeIoRef.current = negativeDimensions.io;
  const isAutoRecordingRef = useRef<boolean>(false);
  isAutoRecordingRef.current = isAutoRecording;
  const isPackingZipRef = useRef<boolean>(false);
  isPackingZipRef.current = isPackingZip;
  const headFollowRef = useRef<boolean>(headFollow);
  headFollowRef.current = headFollow;
  const headFollowBeforeAutoRef = useRef<boolean | null>(null);
  const recordingStreamRef = useRef<MediaStream | null>(null);
  const recordingTrackEndedHandlerRef = useRef<(() => void) | null>(null);
  const segmentRecorderRef = useRef<TabSegmentRecorder | null>(null);
  const recordingPrepTimerRef = useRef<number | null>(null);
  const recordingModeRef = useRef<'single' | 'batch'>('single');
  const recordingQueueRef = useRef<
    Array<{ preset: ExperimentVideoPreset; brand: PlatformBrand }>
  >([]);
  const activeRecordingItemRef = useRef<{
    preset: ExperimentVideoPreset;
    brand: PlatformBrand;
  } | null>(null);
  const batchRecordedFilesRef = useRef<
    Array<{
      filename: string;
      blob: Blob;
      preset: ExperimentVideoPreset;
      brand: PlatformBrand;
    }>
  >([]);
  const finishAutoDemoSegmentRef = useRef<() => void>(() => {});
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

  const clearAutoDemoTimers = useCallback(() => {
    for (const timerId of autoDemoTimersRef.current) {
      window.clearTimeout(timerId);
    }
    autoDemoTimersRef.current = [];
    if (autoDemoTickerRef.current !== null) {
      window.clearInterval(autoDemoTickerRef.current);
      autoDemoTickerRef.current = null;
    }
  }, []);

  const clearRecordingPrepTimer = useCallback(() => {
    if (recordingPrepTimerRef.current !== null) {
      window.clearTimeout(recordingPrepTimerRef.current);
      recordingPrepTimerRef.current = null;
    }
  }, []);

  const releaseRecordingStream = useCallback(() => {
    const stream = recordingStreamRef.current;
    recordingStreamRef.current = null;
    if (stream && recordingTrackEndedHandlerRef.current) {
      const videoTrack = stream.getVideoTracks()[0];
      videoTrack?.removeEventListener('ended', recordingTrackEndedHandlerRef.current);
    }
    recordingTrackEndedHandlerRef.current = null;
    stopCaptureStream(stream);
  }, []);

  const stopAutoDemo = useCallback(() => {
    clearAutoDemoTimers();
    setIsWaitingAutoDemoScene(false);
    setIsAutoDemoRunning(false);
    setAutoDemoStartMs(null);
    setAutoDemoProgressSec(0);
    if (headFollowBeforeAutoRef.current !== null) {
      setHeadFollow(headFollowBeforeAutoRef.current);
      headFollowBeforeAutoRef.current = null;
    }
  }, [clearAutoDemoTimers]);

  const exportBatchZip = useCallback(
    async (
      recordedFiles: ReadonlyArray<{
        filename: string;
        blob: Blob;
        preset: ExperimentVideoPreset;
        brand: PlatformBrand;
      }>
    ) => {
      if (recordedFiles.length === 0) return;
      isPackingZipRef.current = true;
      setIsPackingZip(true);
      setPackingZipCount(recordedFiles.length);
      try {
        const now = new Date();
        const manifestItems: BatchRecordedManifestItem[] = recordedFiles.map((item) => ({
          filename: item.filename,
          videoId: item.preset.id,
          brand: item.brand,
          shortLabel: item.preset.shortLabel,
          code: item.preset.code,
          summary: item.preset.summary,
          sizeBytes: item.blob.size,
        }));
        const manifestText = buildBatchManifestText(
          manifestItems,
          Math.round(AUTO_DEMO_DURATION_MS / 1000),
          now
        );
        const zipEntries: ZipInputEntry[] = [
          { name: '00_视频清单.txt', data: manifestText, modifiedAt: now },
          ...recordedFiles.map((item) => ({
            name: item.filename,
            data: item.blob,
            modifiedAt: now,
          })),
        ];
        const zipBlob = await createZipBlob(zipEntries);
        const zipFilename = formatBatchZipFilename(
          recordedFiles.length,
          EXPERIMENT_VIDEO_PRESETS.length,
          now
        );
        triggerBlobDownload(zipBlob, zipFilename);
      } catch (err) {
        console.error('[autoRecorder] 打包 ZIP 失败:', err);
        window.alert('打包实验视频压缩包失败，请重试。');
      } finally {
        isPackingZipRef.current = false;
        setIsPackingZip(false);
        setPackingZipCount(0);
      }
    },
    []
  );

  const stopAutoRecording = useCallback(
    (abortActiveSegment = true) => {
      clearRecordingPrepTimer();
      const shouldExportPartial =
        abortActiveSegment &&
        recordingModeRef.current === 'batch' &&
        batchRecordedFilesRef.current.length > 0;
      const partialFiles = shouldExportPartial ? [...batchRecordedFilesRef.current] : [];
      batchRecordedFilesRef.current = [];
      recordingQueueRef.current = [];
      activeRecordingItemRef.current = null;
      if (abortActiveSegment) {
        segmentRecorderRef.current?.abort();
      }
      segmentRecorderRef.current = null;
      isAutoRecordingRef.current = false;
      setIsAutoRecording(false);
      releaseRecordingStream();
      stopAutoDemo();
      if (partialFiles.length > 0) {
        void exportBatchZip(partialFiles);
      }
    },
    [clearRecordingPrepTimer, exportBatchZip, releaseRecordingStream, stopAutoDemo]
  );

  useEffect(() => {
    return () => {
      clearLaunchTimer();
      clearAutoDemoTimers();
      clearRecordingPrepTimer();
      segmentRecorderRef.current?.abort();
      segmentRecorderRef.current = null;
      releaseRecordingStream();
    };
  }, [clearLaunchTimer, clearAutoDemoTimers, clearRecordingPrepTimer, releaseRecordingStream]);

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
    foregroundEl: null,
    demoCursorNorm: { x: 0, y: 0 },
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
    if (nextMode === 'image') {
      isStageSceneReadyRef.current = false;
      setIsStageSceneReady(false);
    }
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

  const handleChangePolarity = useCallback(
    (nextPolarity: ExperimentPolarity) => {
      stopAutoDemo();
      if (nextPolarity === 'positive') {
        setNegativeDimensions({ vd: false, io: false, di: false });
        return;
      }
      setNegativeDimensions({ vd: true, io: true, di: true });
    },
    [stopAutoDemo]
  );

  const handleToggleNegativeDimension = useCallback(
    (key: keyof NegativeDimensionsState) => {
      stopAutoDemo();
      setNegativeDimensions((prev) => ({
        ...prev,
        [key]: !prev[key],
      }));
    },
    [stopAutoDemo]
  );

  const handleApplyNegativeDimensions = useCallback(
    (nextDimensions: NegativeDimensionsState) => {
      stopAutoDemo();
      setNegativeDimensions({
        vd: nextDimensions.vd,
        io: nextDimensions.io,
        di: nextDimensions.di,
      });
    },
    [stopAutoDemo]
  );

  const handleChangeUiModule = useCallback(
    (nextModule: UiModuleMode) => {
      if (nextModule === uiModule) return;
      stopAutoDemo();
      clearLaunchTimer();
      isProduct3dActiveRef.current = false;
      setIsProduct3dActive(false);
      setLampPlacement('center');
      setCameraView('overview');
      setIsLampOn(false);
      setIsModelOneToOne(false);
      setIsModelBoundsActive(false);
      setShowModelDimensions(false);
      setLampColorVariant('black-white');
      setModelResetSignal((n) => n + 1);
      setUiModule(nextModule);
      if (nextModule === 'redesign') {
        setNegativeDimensions({ vd: false, io: false, di: false });
        setIsClosingWindow(false);
        setLaunchPhase('idle');
        setIsAppOpen(true);
      }
    },
    [clearLaunchTimer, stopAutoDemo, uiModule]
  );

  const handleReplaySplashAd = useCallback(() => {
    stopAutoDemo();
    setNegativeDimensions((prev) => (prev.io ? prev : { ...prev, io: true }));
    if (!isAppOpen) {
      handleLaunchShoppingApp();
      return;
    }
    setSplashReplaySignal((n) => n + 1);
  }, [handleLaunchShoppingApp, isAppOpen, stopAutoDemo]);

  const resetToHomeForAutoDemo = useCallback(() => {
    clearAutoDemoTimers();
    clearLaunchTimer();
    isProduct3dActiveRef.current = false;
    setIsProduct3dActive(false);
    setLampPlacement('center');
    setCameraView('overview');
    setIsLampOn(false);
    setIsModelOneToOne(false);
    setIsModelBoundsActive(false);
    setShowModelDimensions(false);
    setLampColorVariant('black-white');
    setModelResetSignal((n) => n + 1);
    setIsClosingWindow(false);
    setIsHomeReady(true);
    setLaunchPhase('idle');
    setIsAppOpen(false);
    shopDemoRef.current?.resetForDemo();
  }, [clearAutoDemoTimers, clearLaunchTimer]);

  const beginAutoDemoTimeline = useCallback(() => {
    clearAutoDemoTimers();
    clearLaunchTimer();
    setIsWaitingAutoDemoScene(false);

    const ioEnabled = negativeIoRef.current;
    const startMs = performance.now();

    resetToHomeForAutoDemo();
    setIsAutoDemoRunning(true);
    setAutoDemoStartMs(startMs);
    setAutoDemoProgressSec(0);

    const scheduleStep = (delayMs: number, fn: () => void) => {
      const id = window.setTimeout(fn, delayMs);
      autoDemoTimersRef.current.push(id);
    };

    // Phase 1: 自然环顾客厅 -> 桌面启动 -> 首页多屏向下翻阅逛商品（或 IO 误触会场返回后再翻阅） -> 选中墨黑台灯
    scheduleStep(AUTO_DEMO_TIMELINE.LAUNCH_APP_MS, () => {
      handleLaunchShoppingApp(true);
    });
    if (ioEnabled) {
      scheduleStep(AUTO_DEMO_TIMELINE.IO_REDIRECT_PROMO_MS, () => {
        shopDemoRef.current?.triggerIoSplashRedirect();
      });
      scheduleStep(AUTO_DEMO_TIMELINE.IO_RETURN_SHELF_MS, () => {
        shopDemoRef.current?.returnToShelf();
      });
      scheduleStep(AUTO_DEMO_TIMELINE.IO_SHELF_SCROLL_1_MS, () => {
        shopDemoRef.current?.scrollShelf(1560, 1150);
      });
      scheduleStep(AUTO_DEMO_TIMELINE.IO_SHELF_SCROLL_2_MS, () => {
        shopDemoRef.current?.scrollShelf(3120, 1150);
      });
      scheduleStep(AUTO_DEMO_TIMELINE.IO_HIGHLIGHT_MS, () => {
        shopDemoRef.current?.highlightProduct(AUTO_DEMO_PRODUCT_ID);
      });
    } else {
      scheduleStep(AUTO_DEMO_TIMELINE.NON_IO_SHELF_SCROLL_1_MS, () => {
        shopDemoRef.current?.scrollShelf(1180, 1200);
      });
      scheduleStep(AUTO_DEMO_TIMELINE.NON_IO_SHELF_SCROLL_2_MS, () => {
        shopDemoRef.current?.scrollShelf(2480, 1300);
      });
      scheduleStep(AUTO_DEMO_TIMELINE.NON_IO_SHELF_SCROLL_3_MS, () => {
        shopDemoRef.current?.scrollShelf(3800, 1250);
      });
      scheduleStep(AUTO_DEMO_TIMELINE.NON_IO_HIGHLIGHT_MS, () => {
        shopDemoRef.current?.highlightProduct(AUTO_DEMO_PRODUCT_ID);
      });
    }

    // Phase 2: 进入详情主屏（默认墨黑） -> IO 弹窗关闭 -> 翻看多张场景/细节图 -> 分段滚动阅读规格、评价与售后条款
    scheduleStep(AUTO_DEMO_TIMELINE.OPEN_DETAIL_MS, () => {
      shopDemoRef.current?.openProductDetail(AUTO_DEMO_PRODUCT_ID);
    });
    if (ioEnabled) {
      scheduleStep(AUTO_DEMO_TIMELINE.IO_DISMISS_DETAIL_COUPON_MS, () => {
        shopDemoRef.current?.dismissCouponModal();
      });
    }
    scheduleStep(AUTO_DEMO_TIMELINE.DETAIL_SLIDE_1_MS, () => {
      shopDemoRef.current?.selectDetailSlide(1);
    });
    scheduleStep(AUTO_DEMO_TIMELINE.DETAIL_SLIDE_2_MS, () => {
      shopDemoRef.current?.selectDetailSlide(2);
    });
    scheduleStep(AUTO_DEMO_TIMELINE.DETAIL_SCROLL_MID_MS, () => {
      shopDemoRef.current?.scrollDetailAside(260, 820);
    });
    scheduleStep(AUTO_DEMO_TIMELINE.DETAIL_SCROLL_BOTTOM_MS, () => {
      shopDemoRef.current?.scrollDetailAside(560, 880);
    });
    scheduleStep(AUTO_DEMO_TIMELINE.DETAIL_SCROLL_UP_MS, () => {
      shopDemoRef.current?.scrollDetailAside(0, 760);
    });

    // Phase 3: 进入 3D 观察墨黑台灯 -> IO 弹窗关闭 -> 分步把玩 -> 对比陶土粉 -> 切回墨黑 -> 桌面试摆绕看 -> 开灯 -> 退出 3D 返回详情页
    scheduleStep(AUTO_DEMO_TIMELINE.ENTER_3D_MS, () => {
      shopDemoRef.current?.enter3dMode();
    });
    if (ioEnabled) {
      scheduleStep(AUTO_DEMO_TIMELINE.IO_DISMISS_3D_COUPON_MS, () => {
        shopDemoRef.current?.dismissCouponModal();
      });
    }
    scheduleStep(AUTO_DEMO_TIMELINE.SWITCH_COLOR_ALT_MS, () => {
      shopDemoRef.current?.selectDetailColor(1);
    });
    scheduleStep(AUTO_DEMO_TIMELINE.SWITCH_COLOR_RESET_MS, () => {
      shopDemoRef.current?.selectDetailColor(0);
    });
    scheduleStep(AUTO_DEMO_TIMELINE.PLACE_ON_TABLE_MS, () => {
      setLampPlacement('tabletop');
      setCameraView('tabletop');
      if (stageModeRef.current === 'image') {
        autoSwitchedFromImageRef.current = false;
        setStageMode('high');
      }
    });
    scheduleStep(AUTO_DEMO_TIMELINE.TURN_LAMP_ON_MS, () => {
      setIsLampOn(true);
    });
    scheduleStep(AUTO_DEMO_TIMELINE.EXIT_3D_TO_DETAIL_MS, () => {
      shopDemoRef.current?.exit3dMode();
    });

    // Phase 4: 回到全宽商品详情页点击购买 -> 下单核对 -> IO 弹窗关闭 -> 拉起 Optic ID -> 确认下单 -> 关闭窗口回到客厅收尾（总长 70.0s）
    scheduleStep(AUTO_DEMO_TIMELINE.ENTER_CHECKOUT_MS, () => {
      shopDemoRef.current?.enterCheckout();
    });
    if (ioEnabled) {
      scheduleStep(AUTO_DEMO_TIMELINE.IO_DISMISS_CHECKOUT_COUPON_MS, () => {
        shopDemoRef.current?.dismissCouponModal();
      });
    }
    scheduleStep(AUTO_DEMO_TIMELINE.OPEN_APPLE_PAY_MS, () => {
      shopDemoRef.current?.openApplePay();
    });
    scheduleStep(AUTO_DEMO_TIMELINE.CONFIRM_APPLE_PAY_MS, () => {
      shopDemoRef.current?.confirmApplePay();
    });
    scheduleStep(AUTO_DEMO_TIMELINE.CLOSE_ORDER_COMPLETE_MS, () => {
      shopDemoRef.current?.closeOrderComplete();
    });
    scheduleStep(AUTO_DEMO_TIMELINE.TOTAL_MS, () => {
      finishAutoDemoSegmentRef.current();
    });

    autoDemoTickerRef.current = window.setInterval(() => {
      setAutoDemoProgressSec((performance.now() - startMs) / 1000);
    }, 250);
  }, [
    clearAutoDemoTimers,
    clearLaunchTimer,
    handleLaunchShoppingApp,
    resetToHomeForAutoDemo,
  ]);

  const startRecordedSegmentNow = useCallback(() => {
    const stream = recordingStreamRef.current;
    if (!isAutoRecordingRef.current || !stream) {
      stopAutoRecording(true);
      return;
    }
    const recorder = new TabSegmentRecorder();
    segmentRecorderRef.current = recorder;
    try {
      recorder.start(stream);
    } catch (err) {
      console.error('[autoRecorder] 启动分段录制失败:', err);
      stopAutoRecording(true);
      window.alert('启动标签页录制失败，请确认使用桌面版 Chrome 或 Edge 后重试。');
      return;
    }
    beginAutoDemoTimeline();
  }, [beginAutoDemoTimeline, stopAutoRecording]);

  finishAutoDemoSegmentRef.current = () => {
    if (!isAutoRecordingRef.current) {
      stopAutoDemo();
      return;
    }

    clearAutoDemoTimers();
    const finishedItem = activeRecordingItemRef.current;
    const recorder = segmentRecorderRef.current;
    segmentRecorderRef.current = null;

    // 末尾留 180ms 尾帧缓冲，确保下单完成页稳定落盘
    clearRecordingPrepTimer();
    recordingPrepTimerRef.current = window.setTimeout(() => {
      recordingPrepTimerRef.current = null;
      void (async () => {
        const result = recorder ? await recorder.stopAndGetBlob() : null;
        if (result && finishedItem) {
          const filename = formatRecordingFilename(
            finishedItem.preset.id,
            finishedItem.brand,
            finishedItem.preset.shortLabel,
            result.extension,
            finishedItem.preset.code
          );
          if (recordingModeRef.current === 'batch') {
            batchRecordedFilesRef.current.push({
              filename,
              blob: result.blob,
              preset: finishedItem.preset,
              brand: finishedItem.brand,
            });
          } else {
            triggerBlobDownload(result.blob, filename);
          }
        }

        if (!isAutoRecordingRef.current) return;

        const nextItem = recordingQueueRef.current.shift();
        if (!nextItem) {
          const completedBatchFiles =
            recordingModeRef.current === 'batch' ? [...batchRecordedFilesRef.current] : [];
          batchRecordedFilesRef.current = [];
          stopAutoRecording(false);
          if (completedBatchFiles.length > 0) {
            void exportBatchZip(completedBatchFiles);
          }
          return;
        }

        activeRecordingItemRef.current = nextItem;
        negativeIoRef.current = nextItem.preset.dimensions.io;
        setNegativeDimensions({ ...nextItem.preset.dimensions });
        setPlatformBrand(nextItem.brand);
        resetToHomeForAutoDemo();
        setIsAutoDemoRunning(true);
        setIsWaitingAutoDemoScene(false);

        // 等待新预设状态提交并复位场景，再开启下一段 64s 录制
        recordingPrepTimerRef.current = window.setTimeout(() => {
          recordingPrepTimerRef.current = null;
          startRecordedSegmentNow();
        }, 700);
      })();
    }, 180);
  };

  const startAutoRecord = useCallback(
    async (recordMode: 'single' | 'batch') => {
      if (isAutoRecordingRef.current || isPackingZipRef.current) return;

      let stream: MediaStream;
      try {
        stream = await requestTabCaptureStream();
      } catch (err) {
        if (
          err instanceof DOMException &&
          (err.name === 'NotAllowedError' || err.name === 'AbortError')
        ) {
          return;
        }
        window.alert(err instanceof Error ? err.message : '无法开启自动录制，请检查浏览器权限。');
        return;
      }

      const items: Array<{ preset: ExperimentVideoPreset; brand: PlatformBrand }> =
        recordMode === 'batch'
          ? EXPERIMENT_VIDEO_PRESETS.map((preset) => ({
              preset,
              brand: VIDEO_DEFAULT_BRAND[preset.id],
            }))
          : [
              {
                preset: resolveExperimentVideoPreset(negativeDimensions),
                brand: platformBrand,
              },
            ];

      const [firstItem, ...restItems] = items;
      if (!firstItem) {
        stopCaptureStream(stream);
        return;
      }

      recordingStreamRef.current = stream;
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        const handleTrackEnded = () => {
          stopAutoRecording(true);
        };
        recordingTrackEndedHandlerRef.current = handleTrackEnded;
        videoTrack.addEventListener('ended', handleTrackEnded, { once: true });
      }

      recordingModeRef.current = recordMode;
      batchRecordedFilesRef.current = [];
      recordingQueueRef.current = restItems;
      activeRecordingItemRef.current = firstItem;
      if (headFollowBeforeAutoRef.current === null) {
        headFollowBeforeAutoRef.current = headFollowRef.current;
      }
      setHeadFollow(true);
      isAutoRecordingRef.current = true;
      setIsAutoRecording(true);

      if (recordMode === 'batch') {
        negativeIoRef.current = firstItem.preset.dimensions.io;
        setNegativeDimensions({ ...firstItem.preset.dimensions });
        setPlatformBrand(firstItem.brand);
      }

      resetToHomeForAutoDemo();

      if (stageModeRef.current === 'image') {
        autoSwitchedFromImageRef.current = false;
        isStageSceneReadyRef.current = false;
        setIsStageSceneReady(false);
        setStageMode('high');
        setIsAutoDemoRunning(true);
        setIsWaitingAutoDemoScene(true);
        return;
      }

      if (!isStageSceneReadyRef.current) {
        setIsAutoDemoRunning(true);
        setIsWaitingAutoDemoScene(true);
        return;
      }

      setIsAutoDemoRunning(true);
      setIsWaitingAutoDemoScene(false);
      // 留 450ms 让浏览器共享弹窗关闭且底部调试条卸载后再落第一帧
      clearRecordingPrepTimer();
      recordingPrepTimerRef.current = window.setTimeout(() => {
        recordingPrepTimerRef.current = null;
        startRecordedSegmentNow();
      }, 450);
    },
    [
      clearRecordingPrepTimer,
      negativeDimensions,
      platformBrand,
      resetToHomeForAutoDemo,
      startRecordedSegmentNow,
      stopAutoRecording,
    ]
  );

  const handleStartAutoRecordSingle = useCallback(() => {
    void startAutoRecord('single');
  }, [startAutoRecord]);

  const handleStartAutoRecordBatch = useCallback(() => {
    void startAutoRecord('batch');
  }, [startAutoRecord]);

  const startAutoDemo = useCallback(() => {
    resetToHomeForAutoDemo();
    if (headFollowBeforeAutoRef.current === null) {
      headFollowBeforeAutoRef.current = headFollowRef.current;
    }
    setHeadFollow(true);
    if (stageModeRef.current === 'image') {
      autoSwitchedFromImageRef.current = false;
      isStageSceneReadyRef.current = false;
      setIsStageSceneReady(false);
      setStageMode('high');
      setIsAutoDemoRunning(true);
      setIsWaitingAutoDemoScene(true);
      return;
    }
    if (!isStageSceneReadyRef.current) {
      setIsAutoDemoRunning(true);
      setIsWaitingAutoDemoScene(true);
      return;
    }
    beginAutoDemoTimeline();
  }, [beginAutoDemoTimeline, resetToHomeForAutoDemo]);

  useEffect(() => {
    if (!isWaitingAutoDemoScene || !isStageSceneReady) return;
    if (isAutoRecordingRef.current) {
      setIsWaitingAutoDemoScene(false);
      clearRecordingPrepTimer();
      recordingPrepTimerRef.current = window.setTimeout(() => {
        recordingPrepTimerRef.current = null;
        startRecordedSegmentNow();
      }, 450);
      return;
    }
    beginAutoDemoTimeline();
  }, [
    beginAutoDemoTimeline,
    clearRecordingPrepTimer,
    isStageSceneReady,
    isWaitingAutoDemoScene,
    startRecordedSegmentNow,
  ]);

  const handleToggleAutoDemo = useCallback(() => {
    if (isAutoRecordingRef.current) {
      stopAutoRecording(true);
      return;
    }
    if (isAutoDemoRunning) {
      stopAutoDemo();
    } else {
      startAutoDemo();
    }
  }, [isAutoDemoRunning, startAutoDemo, stopAutoDemo, stopAutoRecording]);

  useEffect(() => {
    if (!isAutoDemoRunning && !isAutoRecording) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isAutoRecordingRef.current) {
          stopAutoRecording(true);
        } else {
          stopAutoDemo();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAutoDemoRunning, isAutoRecording, stopAutoDemo, stopAutoRecording]);

  useEffect(() => {
    if (!initialParams.autoDemo) return;
    const initTimer = window.setTimeout(() => {
      startAutoDemo();
    }, 120);
    return () => {
      window.clearTimeout(initTimer);
      stopAutoDemo();
    };
  }, [initialParams.autoDemo, startAutoDemo, stopAutoDemo]);

  // 全局屏蔽右键菜单、文本选中与浏览器原生拖拽行为
  useEffect(() => {
    const preventDefault = (e: Event) => {
      e.preventDefault();
    };
    window.addEventListener('contextmenu', preventDefault, { capture: true });
    window.addEventListener('dragstart', preventDefault, { capture: true });
    document.addEventListener('selectstart', preventDefault, { capture: true });
    return () => {
      window.removeEventListener('contextmenu', preventDefault, { capture: true });
      window.removeEventListener('dragstart', preventDefault, { capture: true });
      document.removeEventListener('selectstart', preventDefault, { capture: true });
    };
  }, []);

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
        autoDemoActive={isAutoDemoRunning && !isWaitingAutoDemoScene}
        autoDemoStartMs={autoDemoStartMs}
        onSceneReadyChange={setIsStageSceneReady}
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
              brand={platformBrand}
              onLaunchShoppingApp={handleLaunchShoppingApp}
              launchPhase={launchPhase}
              launchSeed={launchSeed}
            />
          )}

          {(isAppOpen || isClosingWindow) && uiModule === 'redesign' && (
            <RedesignShopWindow
              brand={platformBrand}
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

          {(isAppOpen || isClosingWindow) && uiModule === 'classic' && (
            <SpatialShopWindow
              ref={shopDemoRef}
              experimentGroup={initialParams.experimentGroup}
              experimentPolarity={experimentPolarity}
              brand={platformBrand}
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
        brand={platformBrand}
        uiModule={uiModule}
        onChangeMode={handleChangeStageMode}
        onChangeCameraView={handleChangeCameraView}
        onToggleHeadFollow={handleToggleHeadFollow}
        onChangePolarity={handleChangePolarity}
        onToggleNegativeDimension={handleToggleNegativeDimension}
        onApplyNegativeDimensions={handleApplyNegativeDimensions}
        onChangeBrand={setPlatformBrand}
        onChangeUiModule={handleChangeUiModule}
        onReplaySplashAd={handleReplaySplashAd}
        isAutoDemoRunning={isAutoDemoRunning}
        isWaitingAutoDemoScene={isWaitingAutoDemoScene}
        autoDemoProgressSec={autoDemoProgressSec}
        onToggleAutoDemo={handleToggleAutoDemo}
        isAutoRecording={isAutoRecording}
        isPackingZip={isPackingZip}
        onStartAutoRecordSingle={handleStartAutoRecordSingle}
        onStartAutoRecordBatch={handleStartAutoRecordBatch}
      />

      {/* 批量录制结束后打包 ZIP 时的轻提示（仅在录制结束后出现，绝不入镜） */}
      {isPackingZip && (
        <div className="pointer-events-none fixed bottom-3 right-3 z-40 rounded-full border border-white/25 bg-black/75 px-3.5 py-1.5 text-[12px] font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          正在打包 {packingZipCount} 个实验视频为 ZIP…
        </div>
      )}

      {/* 全局圆点空间光标（自动演示时自动切换为脚本模拟光标并屏蔽真实鼠标输入） */}
      <SpatialCursor
        autoDemoLocked={isAutoDemoRunning}
        autoDemoPlaying={isAutoDemoRunning && !isWaitingAutoDemoScene}
        autoDemoStartMs={autoDemoStartMs}
        autoDemoIoEnabled={negativeDimensions.io}
        spatialUiRefs={spatialUiRefs}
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
