import { useState } from 'react';
import {
  CAMERA_VIEW_OPTIONS,
  STAGE_SCENE_OPTIONS,
  type CameraViewMode,
  type ExperimentPolarity,
  type NegativeDimensionsState,
  type StageMode,
} from '../../config/stageConfig';

interface StageSwitcherProps {
  mode: StageMode;
  cameraView: CameraViewMode;
  headFollow: boolean;
  polarity: ExperimentPolarity;
  negativeDimensions: NegativeDimensionsState;
  onChangeMode: (nextMode: StageMode) => void;
  onChangeCameraView: (nextView: CameraViewMode) => void;
  onToggleHeadFollow: () => void;
  onChangePolarity: (nextPolarity: ExperimentPolarity) => void;
  onToggleNegativeDimension: (key: keyof NegativeDimensionsState) => void;
  onReplaySplashAd: () => void;
  isAutoDemoRunning?: boolean;
  autoDemoProgressSec?: number;
  onToggleAutoDemo?: () => void;
}

const DIMENSION_LABELS: ReadonlyArray<{
  key: keyof NegativeDimensionsState;
  label: string;
  title: string;
}> = [
  { key: 'vd', label: 'VD', title: '开关 1：3D 视觉失真' },
  { key: 'io', label: 'IO', title: '开关 2：交互阻碍（开屏与弹窗）' },
  { key: 'di', label: 'DI', title: '开关 3：决策诱导与藏条款' },
];

/**
 * 左下角隐藏式背景、机位与正负向实验模式切换控件
 * - 默认完全透明隐藏，仅当鼠标移入左下角区域（或键盘聚焦）时浮现；
 * - 紧凑分段胶囊设计，支持切换「高质 / 低质 / 静图」、「全景 / 桌面」、「跟随」与「正向 / 负向」（含 VD/IO/DI 子维度与重播开屏）。
 */
export function StageSwitcher({
  mode,
  cameraView,
  headFollow,
  polarity,
  negativeDimensions,
  onChangeMode,
  onChangeCameraView,
  onToggleHeadFollow,
  onChangePolarity,
  onToggleNegativeDimension,
  onReplaySplashAd,
  isAutoDemoRunning = false,
  autoDemoProgressSec = 0,
  onToggleAutoDemo,
}: StageSwitcherProps) {
  const is3D = mode !== 'image';
  const [showSubControls, setShowSubControls] = useState(false);

  return (
    <div
      className="group fixed bottom-0 left-0 z-30 flex flex-col items-start gap-1.5 p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* 可折叠的负向单维度开关与重播开屏子胶囊（仅展开时显示，随左下角悬停显隐） */}
      {showSubControls && (
        <div
          role="group"
          aria-label="负向实验子维度控制"
          className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/20 bg-black/45 p-0.5 shadow-[0_6px_20px_rgba(0,0,0,0.35)] backdrop-blur-xl opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 focus-within:opacity-100"
        >
          {DIMENSION_LABELS.map((item) => {
            const active = negativeDimensions[item.key];
            return (
              <button
                key={item.key}
                type="button"
                title={item.title}
                onClick={() => onToggleNegativeDimension(item.key)}
                aria-pressed={active}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none tracking-wide transition-colors duration-150 ${
                  active
                    ? 'bg-white/25 font-medium text-white shadow-xs'
                    : 'text-white/65 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <span aria-hidden="true" className="mx-1 h-3 w-px bg-white/20" />

          <button
            type="button"
            onClick={onReplaySplashAd}
            className="cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none tracking-wide text-white/80 transition-colors duration-150 hover:bg-white/10 hover:text-white"
          >
            重播开屏
          </button>
        </div>
      )}

      <div
        role="group"
        aria-label="背景场景与实验模式切换"
        className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/20 bg-black/45 p-0.5 shadow-[0_6px_20px_rgba(0,0,0,0.35)] backdrop-blur-xl opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 focus-within:opacity-100"
      >
        {STAGE_SCENE_OPTIONS.map((option) => {
          const isActive = option.id === mode;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChangeMode(option.id)}
              aria-pressed={isActive}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none tracking-wide transition-colors duration-150 ${
                isActive
                  ? 'bg-white/25 font-medium text-white shadow-xs'
                  : 'text-white/65 hover:bg-white/10 hover:text-white'
              }`}
            >
              {option.label}
            </button>
          );
        })}

        <span aria-hidden="true" className="mx-1 h-3 w-px bg-white/20" />

        {CAMERA_VIEW_OPTIONS.map((option) => {
          const isActive = is3D && option.id === cameraView;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChangeCameraView(option.id)}
              aria-pressed={isActive}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none tracking-wide transition-colors duration-150 ${
                isActive
                  ? 'bg-white/25 font-medium text-white shadow-xs'
                  : 'text-white/65 hover:bg-white/10 hover:text-white'
              }`}
            >
              {option.label}
            </button>
          );
        })}

        <span aria-hidden="true" className="mx-1 h-3 w-px bg-white/20" />

        <button
          type="button"
          onClick={onToggleHeadFollow}
          aria-pressed={is3D && headFollow}
          className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none tracking-wide transition-colors duration-150 ${
            is3D && headFollow
              ? 'bg-white/25 font-medium text-white shadow-xs'
              : 'text-white/65 hover:bg-white/10 hover:text-white'
          }`}
        >
          跟随
        </button>

        <span aria-hidden="true" className="mx-1 h-3 w-px bg-white/20" />

        <button
          type="button"
          onClick={() => onChangePolarity('positive')}
          aria-pressed={polarity === 'positive'}
          className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none tracking-wide transition-colors duration-150 ${
            polarity === 'positive'
              ? 'bg-white/25 font-medium text-white shadow-xs'
              : 'text-white/65 hover:bg-white/10 hover:text-white'
          }`}
        >
          正向
        </button>

        <button
          type="button"
          onClick={() => onChangePolarity('negative')}
          aria-pressed={polarity === 'negative'}
          className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none tracking-wide transition-colors duration-150 ${
            polarity === 'negative'
              ? 'bg-white/25 font-medium text-white shadow-xs'
              : 'text-white/65 hover:bg-white/10 hover:text-white'
          }`}
        >
          负向
        </button>

        <button
          type="button"
          onClick={() => setShowSubControls((prev) => !prev)}
          aria-expanded={showSubControls}
          aria-label="展开或收起负向子维度开关"
          className={`cursor-pointer rounded-full px-2 py-1 text-[11px] leading-none tracking-wide transition-colors duration-150 ${
            showSubControls
              ? 'bg-white/20 font-medium text-white'
              : 'text-white/55 hover:bg-white/10 hover:text-white'
          }`}
        >
          子项
        </button>

        {onToggleAutoDemo && (
          <>
            <span aria-hidden="true" className="mx-1 h-3 w-px bg-white/20" />
            <button
              type="button"
              onClick={onToggleAutoDemo}
              aria-pressed={isAutoDemoRunning}
              title={
                isAutoDemoRunning
                  ? '停止 46 秒自动录屏演示（或按 Esc 退出）'
                  : '一键播放 46 秒标准化自动演示（确保 8 组正交录屏节奏完全一致）'
              }
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] leading-none tracking-wide transition-colors duration-150 ${
                isAutoDemoRunning
                  ? 'bg-white/25 font-medium text-white shadow-xs'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              {isAutoDemoRunning
                ? `停止 ${Math.min(46, Math.max(0, Math.round(autoDemoProgressSec)))}s`
                : '自动演示'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
