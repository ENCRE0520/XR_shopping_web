import { useState } from 'react';
import {
  keyLightSphericalToPosition,
  type LampStageTuningConfig,
} from '../config/stageConfig';
import type { LampCalibrationReport } from './LampStageGroup';

interface DebugLightingPanelProps {
  tuning: LampStageTuningConfig;
  calibrationReport: LampCalibrationReport | null;
  onChange: (next: LampStageTuningConfig) => void;
  onReset: () => void;
}

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (v: number) => void;
}

function SliderRow({ label, value, min, max, step, unit = '', onChange }: SliderRowProps) {
  return (
    <label className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-[11px] text-white/80">
        <span>{label}</span>
        <span className="font-mono text-[10px] text-amber-200/90">
          {value.toFixed(step < 0.01 ? 3 : step < 0.1 ? 2 : 1)}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="h-1.5 w-full cursor-pointer accent-amber-300"
      />
    </label>
  );
}

/**
 * 默认隐藏的实时光影微调浮窗（仅 ?debug=1 时展示）
 * 支持实时拖动调整台灯落位、缩放、开关灯、HDR 环境强度与桌面三层光学融合参数，并一键复制 JSON。
 */
export function DebugLightingPanel({
  tuning,
  calibrationReport,
  onChange,
  onReset,
}: DebugLightingPanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);

  const updateField = <K extends keyof LampStageTuningConfig>(
    key: K,
    value: LampStageTuningConfig[K]
  ) => {
    onChange({ ...tuning, [key]: value });
  };

  const updateCoord = (axis: 0 | 1 | 2, value: number) => {
    const nextPos: [number, number, number] = [...tuning.position];
    nextPos[axis] = value;
    onChange({ ...tuning, position: nextPos });
  };

  const handleCopyJson = async () => {
    const keyLightPosition = keyLightSphericalToPosition(
      tuning.position,
      tuning.keyLightAzimuthDeg,
      tuning.keyLightElevationDeg
    ).map((n) => Number(n.toFixed(4)));

    const payload = {
      ...tuning,
      keyLightPosition,
      bulbCenterLocal: calibrationReport?.bulbCenter ?? null,
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted environments
    }
  };

  return (
    <aside
      aria-label="3D 光影实时微调面板"
      onPointerDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      className="pointer-events-auto fixed right-3 top-3 z-50 w-[290px] rounded-2xl border border-white/20 bg-neutral-900/78 text-white shadow-[0_16px_48px_rgba(0,0,0,0.48)] backdrop-blur-xl select-none"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.8)]" />
          <span className="text-[12px] font-semibold tracking-wide">光影调试 (?debug=1)</span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] text-white/70 hover:bg-white/10 hover:text-white"
        >
          {collapsed ? '展开' : '收起'}
        </button>
      </div>

      {!collapsed && (
        <div className="max-h-[calc(100vh-80px)] space-y-3 overflow-y-auto px-3.5 py-3">
          {/* 开关灯 + 快捷操作 */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateField('lampOn', !tuning.lampOn)}
              className={`flex-1 cursor-pointer rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                tuning.lampOn
                  ? 'bg-amber-400/90 text-neutral-950 hover:bg-amber-300'
                  : 'border border-white/15 bg-white/10 text-white/80 hover:bg-white/15'
              }`}
            >
              {tuning.lampOn ? '台灯：开启' : '台灯：关闭'}
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="cursor-pointer rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] text-white/90 hover:bg-white/20"
            >
              {copied ? '已复制' : '复制 JSON'}
            </button>
            <button
              type="button"
              onClick={onReset}
              className="cursor-pointer rounded-lg border border-white/15 bg-white/5 px-2 py-1.5 text-[11px] text-white/70 hover:bg-white/15 hover:text-white"
            >
              重置
            </button>
          </div>

          {/* 落位坐标与缩放 */}
          <div className="space-y-2 rounded-xl border border-white/10 bg-black/25 p-2.5">
            <div className="text-[10px] font-medium uppercase tracking-wider text-white/50">
              台灯落位与比例
            </div>
            <SliderRow
              label="位置 X（前后）"
              value={tuning.position[0]}
              min={-7.5}
              max={1.0}
              step={0.01}
              unit="m"
              onChange={(v) => updateCoord(0, v)}
            />
            <SliderRow
              label="位置 Y（桌面高度）"
              value={tuning.position[1]}
              min={0.0}
              max={0.8}
              step={0.002}
              unit="m"
              onChange={(v) => updateCoord(1, v)}
            />
            <SliderRow
              label="位置 Z（左右）"
              value={tuning.position[2]}
              min={-3.5}
              max={0.5}
              step={0.01}
              unit="m"
              onChange={(v) => updateCoord(2, v)}
            />
            <SliderRow
              label="整体缩放 Scale"
              value={tuning.scale}
              min={0.5}
              max={2.0}
              step={0.02}
              unit="x"
              onChange={(v) => updateField('scale', v)}
            />
          </div>

          {/* 环境反射与灯芯/暖光晕 */}
          <div className="space-y-2 rounded-xl border border-white/10 bg-black/25 p-2.5">
            <div className="text-[10px] font-medium uppercase tracking-wider text-white/50">
              灯光亮度与桌面暖光晕
            </div>
            <SliderRow
              label="HDR 环境强度"
              value={tuning.environmentIntensity}
              min={0.0}
              max={2.2}
              step={0.05}
              onChange={(v) => updateField('environmentIntensity', v)}
            />
            <SliderRow
              label="LED 灯芯自发光"
              value={tuning.bulbEmissiveIntensity}
              min={0.0}
              max={4.0}
              step={0.05}
              onChange={(v) => updateField('bulbEmissiveIntensity', v)}
            />
            <SliderRow
              label="灯芯点光源亮度"
              value={tuning.pointLightIntensity}
              min={0.0}
              max={0.5}
              step={0.01}
              onChange={(v) => updateField('pointLightIntensity', v)}
            />
            <SliderRow
              label="暖光晕透明度"
              value={tuning.warmGlowOpacity}
              min={0.0}
              max={0.65}
              step={0.01}
              onChange={(v) => updateField('warmGlowOpacity', v)}
            />
            <SliderRow
              label="暖光晕半径"
              value={tuning.warmGlowRadius}
              min={0.2}
              max={1.2}
              step={0.02}
              unit="m"
              onChange={(v) => updateField('warmGlowRadius', v)}
            />
          </div>

          {/* 桌面反光与阴影 */}
          <div className="space-y-2 rounded-xl border border-white/10 bg-black/25 p-2.5">
            <div className="text-[10px] font-medium uppercase tracking-wider text-white/50">
              桌面反光与接地阴影
            </div>
            <SliderRow
              label="桌面反光透明度"
              value={tuning.reflectionOpacity}
              min={0.0}
              max={0.45}
              step={0.01}
              onChange={(v) => updateField('reflectionOpacity', v)}
            />
            <SliderRow
              label="桌面反光粗糙度"
              value={tuning.reflectionRoughness}
              min={0.05}
              max={0.75}
              step={0.01}
              onChange={(v) => updateField('reflectionRoughness', v)}
            />
            <SliderRow
              label="接触阴影浓度"
              value={tuning.contactShadowOpacity}
              min={0.0}
              max={1.0}
              step={0.02}
              onChange={(v) => updateField('contactShadowOpacity', v)}
            />
            <SliderRow
              label="主平行光方位角"
              value={tuning.keyLightAzimuthDeg}
              min={-180}
              max={180}
              step={1}
              unit="°"
              onChange={(v) => updateField('keyLightAzimuthDeg', v)}
            />
            <SliderRow
              label="主平行光仰角"
              value={tuning.keyLightElevationDeg}
              min={5}
              max={85}
              step={1}
              unit="°"
              onChange={(v) => updateField('keyLightElevationDeg', v)}
            />
          </div>

          {calibrationReport && (
            <div className="rounded-lg bg-white/5 px-2.5 py-2 text-[10px] leading-relaxed text-white/65">
              <div>网格数量：{calibrationReport.meshCount}</div>
              <div>
                灯芯坐标：[{calibrationReport.bulbCenter.join(', ')}]
              </div>
              {calibrationReport.emissiveAdjustedMaterials.map((item) => (
                <div key={item.name}>
                  LED({item.name}): {item.originalIntensity} → {item.calibratedIntensity}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
