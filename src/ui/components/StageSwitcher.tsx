import type { MouseEvent } from 'react';
import {
  AUTO_DEMO_DURATION_MS,
  AUTO_DEMO_PHASES,
  resolveAutoDemoStatus,
} from '../../config/autoDemoTimeline';
import {
  CAMERA_VIEW_OPTIONS,
  EXPERIMENT_VIDEO_PRESETS,
  resolveExperimentVideoPreset,
  type CameraViewMode,
  type ExperimentPolarity,
  type ExperimentVideoId,
  type NegativeDimensionsState,
  type PlatformBrand,
  type StageMode,
} from '../../config/stageConfig';

interface StageSwitcherProps {
  mode: StageMode;
  cameraView: CameraViewMode;
  headFollow: boolean;
  polarity: ExperimentPolarity;
  negativeDimensions: NegativeDimensionsState;
  brand: PlatformBrand;
  onChangeMode: (nextMode: StageMode) => void;
  onChangeCameraView: (nextView: CameraViewMode) => void;
  onToggleHeadFollow: () => void;
  onChangePolarity: (nextPolarity: ExperimentPolarity) => void;
  onToggleNegativeDimension: (key: keyof NegativeDimensionsState) => void;
  onApplyNegativeDimensions: (nextDimensions: NegativeDimensionsState) => void;
  onChangeBrand: (nextBrand: PlatformBrand) => void;
  onReplaySplashAd: () => void;
  isAutoDemoRunning?: boolean;
  isWaitingAutoDemoScene?: boolean;
  autoDemoProgressSec?: number;
  onToggleAutoDemo?: () => void;
}

const STAGE_MODE_BUTTONS: ReadonlyArray<{
  id: StageMode;
  label: string;
}> = [
  { id: 'high', label: '高质量 3D' },
  { id: 'low', label: '低质量 3D' },
  { id: 'image', label: '静图' },
];

/** 对齐问卷 8 段视频的默认平台名平衡映射 */
const VIDEO_DEFAULT_BRAND: Record<ExperimentVideoId, PlatformBrand> = {
  V1: 'A',
  V2: 'B',
  V3: 'B',
  V4: 'A',
  V5: 'B',
  V6: 'A',
  V7: 'A',
  V8: 'B',
};

/**
 * 底部隐藏式双容器调试条（默认隐藏，悬停对应角落显示）：
 * - 左下角：基础场景与镜头调试（高质量 3D / 低质量 3D / 静图、全景 / 桌面、镜头跟随鼠标）
 * - 右下角：独立自动演示容器（直接选择问卷视频1–视频8编号并启停演示）
 */
export function StageSwitcher({
  mode,
  cameraView,
  headFollow,
  negativeDimensions,
  onChangeMode,
  onChangeCameraView,
  onToggleHeadFollow,
  onApplyNegativeDimensions,
  onChangeBrand,
  isAutoDemoRunning = false,
  isWaitingAutoDemoScene = false,
  autoDemoProgressSec = 0,
  onToggleAutoDemo,
}: StageSwitcherProps) {
  const is3D = mode !== 'image';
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
          </div>
        </div>
      )}
    </>
  );
}
