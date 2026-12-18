import type { MouseEvent } from 'react';
import {
  AUTO_DEMO_DURATION_MS,
  AUTO_DEMO_PHASES,
  resolveAutoDemoStatus,
} from '../../config/autoDemoTimeline';
import {
  CAMERA_VIEW_OPTIONS,
  EXPERIMENT_VIDEO_PRESETS,
  VIDEO_DEFAULT_BRAND,
  resolveExperimentVideoPreset,
  type CameraViewMode,
  type ExperimentPolarity,
  type ExperimentVideoId,
  type NegativeDimensionsState,
  type PlatformBrand,
  type StageMode,
  type UiModuleMode,
} from '../../config/stageConfig';
import { isTabRecordingSupported } from '../../utils/autoRecorder';

interface StageSwitcherProps {
  mode: StageMode;
  cameraView: CameraViewMode;
  headFollow: boolean;
  polarity: ExperimentPolarity;
  negativeDimensions: NegativeDimensionsState;
  brand: PlatformBrand;
  uiModule?: UiModuleMode;
  onChangeMode: (nextMode: StageMode) => void;
  onChangeCameraView: (nextView: CameraViewMode) => void;
  onToggleHeadFollow: () => void;
  onChangePolarity: (nextPolarity: ExperimentPolarity) => void;
  onToggleNegativeDimension: (key: keyof NegativeDimensionsState) => void;
  onApplyNegativeDimensions: (nextDimensions: NegativeDimensionsState) => void;
  onChangeBrand: (nextBrand: PlatformBrand) => void;
  onChangeUiModule?: (nextModule: UiModuleMode) => void;
  onReplaySplashAd: () => void;
  isAutoDemoRunning?: boolean;
  isWaitingAutoDemoScene?: boolean;
  autoDemoProgressSec?: number;
  onToggleAutoDemo?: () => void;
  isAutoRecording?: boolean;
  isPackingZip?: boolean;
  onStartAutoRecordSingle?: () => void;
  onStartAutoRecordBatch?: () => void;
}

const STAGE_MODE_BUTTONS: ReadonlyArray<{
  id: StageMode;
  label: string;
}> = [
  { id: 'high', label: '高质量 3D' },
  { id: 'low', label: '低质量 3D' },
  { id: 'image', label: '静图' },
];

/**
 * 底部隐藏式双容器调试条（默认隐藏，悬停对应角落显示）：
 * - 左下角：基础场景与镜头调试（高质量 3D / 低质量 3D / 静图、全景 / 桌面、镜头跟随鼠标）
 * - 右下角：独立自动演示与自动录制容器（选择视频1–视频8，支持自动演示、单段自动录制与一键全录打包 ZIP）
 */
export function StageSwitcher({
  mode,
  cameraView,
  headFollow,
  negativeDimensions,
  uiModule = 'classic',
  onChangeMode,
  onChangeCameraView,
  onToggleHeadFollow,
  onApplyNegativeDimensions,
  onChangeBrand,
  onChangeUiModule,
  isAutoDemoRunning = false,
  isWaitingAutoDemoScene = false,
  autoDemoProgressSec = 0,
  onToggleAutoDemo,
  isAutoRecording = false,
  isPackingZip = false,
  onStartAutoRecordSingle,
  onStartAutoRecordBatch,
}: StageSwitcherProps) {
  // 自动录制或打包压缩包期间隐藏底部调试条，防止误触或悬停入镜（录制中可按 Esc 或浏览器顶部「停止共享」中止）
  if (isAutoRecording || isPackingZip) {
    return null;
  }

  const is3D = mode !== 'image';
  const recordingSupported = isTabRecordingSupported();
  const activePreset = resolveExperimentVideoPreset(negativeDimensions);
  const elapsedMs = Math.max(0, Math.min(AUTO_DEMO_DURATION_MS, autoDemoProgressSec * 1000));
  const demoStatus = resolveAutoDemoStatus(elapsedMs, negativeDimensions.io);
  const currentPhase = AUTO_DEMO_PHASES[demoStatus.phaseIndex - 1];
  const totalSec = Math.round(AUTO_DEMO_DURATION_MS / 1000);
  const displaySec = Math.min(totalSec, Math.max(0, Math.floor(autoDemoProgressSec)));

  const handleSelectVideoPreset = (presetId: ExperimentVideoId) => {
    const target = EXPERIMENT_VIDEO_PRESETS.find((item) => item.id === presetId);
    if (!target) return;
    onApplyNegativeDimensions(target.dimensions);
    onChangeBrand(VIDEO_DEFAULT_BRAND[presetId]);
  };

  const handleClickAutoDemo = (e: MouseEvent<HTMLButtonElement>) => {
    if (!onToggleAutoDemo) return;
    if (!isAutoDemoRunning) {
      e.currentTarget.blur();
    }
    onToggleAutoDemo();
  };

  return (
    <>
      {/* 左下角：基础场景与镜头调试 */}
      <div
        className="group pointer-events-none fixed bottom-0 left-0 z-30 p-3"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div
          role="group"
          aria-label="基础场景与镜头调试"
          className="pointer-events-auto flex flex-nowrap items-center gap-0.5 whitespace-nowrap rounded-full border border-white/20 bg-black/65 p-0.5 opacity-0 shadow-[0_6px_20px_rgba(0,0,0,0.4)] backdrop-blur-xl transition-opacity duration-200 ease-out group-hover:opacity-100"
        >
          {STAGE_MODE_BUTTONS.map((option) => {
            const active = option.id === mode;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChangeMode(option.id)}
                aria-pressed={active}
                className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none transition-colors duration-150 ${
                  active
                    ? 'bg-white/25 font-medium text-white'
                    : 'text-white/60 hover:bg-white/10 hover:text-white'
                }`}
              >
                {option.label}
              </button>
            );
          })}

          <span aria-hidden="true" className="mx-0.5 h-3 w-px shrink-0 bg-white/20" />

          {CAMERA_VIEW_OPTIONS.map((option) => {
            const active = is3D && option.id === cameraView;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChangeCameraView(option.id)}
                aria-pressed={active}
                className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none transition-colors duration-150 ${
                  active
                    ? 'bg-white/25 font-medium text-white'
                    : 'text-white/60 hover:bg-white/10 hover:text-white'
                }`}
              >
                {option.label}
              </button>
            );
          })}

          <span aria-hidden="true" className="mx-0.5 h-3 w-px shrink-0 bg-white/20" />

          <button
            type="button"
            onClick={onToggleHeadFollow}
            aria-pressed={is3D && headFollow}
            className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none transition-colors duration-150 ${
              is3D && headFollow
                ? 'bg-white/25 font-medium text-white'
                : 'text-white/60 hover:bg-white/10 hover:text-white'
            }`}
          >
            镜头跟随鼠标
          </button>

          {onChangeUiModule && (
            <>
              <span aria-hidden="true" className="mx-0.5 h-3 w-px shrink-0 bg-white/20" />
              <button
                type="button"
                onClick={() => onChangeUiModule('classic')}
                aria-pressed={uiModule === 'classic'}
                className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none transition-colors duration-150 ${
                  uiModule === 'classic'
                    ? 'bg-white/25 font-medium text-white'
                    : 'text-white/60 hover:bg-white/10 hover:text-white'
                }`}
              >
                原版 UI
              </button>
              <button
                type="button"
                onClick={() => onChangeUiModule('redesign')}
                aria-pressed={uiModule === 'redesign'}
                className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none transition-colors duration-150 ${
                  uiModule === 'redesign'
                    ? 'bg-[#D4714A] font-medium text-white'
                    : 'text-white/60 hover:bg-white/10 hover:text-white'
                }`}
              >
                新设计 UI
              </button>
            </>
          )}
        </div>
      </div>

      {/* 右下角：独立自动演示容器（直接选择视频1–视频8编号） */}
      {onToggleAutoDemo && (
        <div
          className="group pointer-events-none fixed bottom-0 right-0 z-30 p-3"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div
            role="group"
            aria-label="自动演示控制"
            className="pointer-events-auto flex flex-nowrap items-center gap-0.5 whitespace-nowrap rounded-full border border-white/20 bg-black/65 p-0.5 opacity-0 shadow-[0_6px_20px_rgba(0,0,0,0.4)] backdrop-blur-xl transition-opacity duration-200 ease-out group-hover:opacity-100"
          >
            {EXPERIMENT_VIDEO_PRESETS.map((item) => {
              const active = item.id === activePreset.id;
              const label = `视频${item.id.slice(1)}`;
              const defaultBrandName = VIDEO_DEFAULT_BRAND[item.id] === 'A' ? '平台A' : '平台B';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectVideoPreset(item.id)}
                  aria-pressed={active}
                  title={`${label}：${defaultBrandName} · ${item.shortLabel}`}
                  className={`shrink-0 cursor-pointer rounded-full px-2 py-1 text-[11px] leading-none transition-colors duration-150 ${
                    active
                      ? 'bg-white/25 font-medium text-white'
                      : 'text-white/60 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}

            <span aria-hidden="true" className="mx-0.5 h-3 w-px shrink-0 bg-white/20" />

            <button
              type="button"
              onClick={handleClickAutoDemo}
              aria-pressed={isAutoDemoRunning}
              className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none transition-colors duration-150 ${
                isAutoDemoRunning
                  ? 'bg-[#ff6842] font-medium text-white'
                  : 'bg-white/12 font-medium text-white hover:bg-white/22'
              }`}
            >
              {isAutoDemoRunning
                ? isWaitingAutoDemoScene
                  ? '停止演示 · 加载中'
                  : `停止演示 · ${currentPhase.shortLabel} ${displaySec}秒`
                : '自动演示'}
            </button>

            {recordingSupported && !isAutoDemoRunning && onStartAutoRecordSingle && (
              <>
                <span aria-hidden="true" className="mx-0.5 h-3 w-px shrink-0 bg-white/20" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onStartAutoRecordSingle();
                  }}
                  title={`自动录制当前选中的视频${activePreset.id.slice(1)}（${totalSec} 秒结束后自动下载，按 Esc 可随时中止）`}
                  className="shrink-0 cursor-pointer rounded-full bg-[#e5484d]/85 px-2.5 py-1 text-[11px] font-medium leading-none text-white transition-colors duration-150 hover:bg-[#e5484d]"
                >
                  自动录制
                </button>
                {onStartAutoRecordBatch && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onStartAutoRecordBatch();
                    }}
                    title="授权一次当前标签页后，自动连录全部 8 个实验视频（V1–V8），自动命名并打包成一个 ZIP 压缩包下载（按 Esc 可随时中止）"
                    className="shrink-0 cursor-pointer rounded-full bg-[#3b82f6]/85 px-2.5 py-1 text-[11px] font-medium leading-none text-white transition-colors duration-150 hover:bg-[#3b82f6]"
                  >
                    一键全录 ZIP
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
