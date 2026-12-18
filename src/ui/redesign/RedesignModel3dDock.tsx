import type { ProductColorOption } from '../../data/products';
import {
  IconArrowCounterclockwise,
  IconGuidepointVerticalNumbers,
  IconLightbulb,
  IconSquareArrowtriangleOutward,
  IconTabletopPlace,
  IconXmarkCircleFill,
} from '../components/SfIcons';

interface RedesignModel3dDockProps {
  colors: ProductColorOption[];
  selectedColorIndex: number;
  onSelectColor: (index: number) => void;
  isOneToOne: boolean;
  onToggleOneToOne: () => void;
  isBoundsActive: boolean;
  onToggleBounds: () => void;
  showDimensions: boolean;
  onToggleDimensions: () => void;
  isPlacedOnTable: boolean;
  onTogglePlaceOnTable: () => void;
  isLampOn: boolean;
  onToggleLamp: () => void;
  onReset: () => void;
  onClose: () => void;
  animClassName?: string;
}

export function RedesignModel3dDock({
  colors,
  selectedColorIndex,
  onSelectColor,
  isOneToOne,
  onToggleOneToOne,
  isBoundsActive,
  onToggleBounds,
  showDimensions,
  onToggleDimensions,
  isPlacedOnTable,
  onTogglePlaceOnTable,
  isLampOn,
  onToggleLamp,
  onReset,
  onClose,
  animClassName = '',
}: RedesignModel3dDockProps) {
  const visibleColors = colors.slice(0, 2);
  const safeSelectedColorIndex =
    visibleColors.length > 0 ? selectedColorIndex % visibleColors.length : 0;

  return (
    <div className="pointer-events-none absolute left-[480px] top-[676px] z-30 -translate-x-1/2">
      <div
        role="toolbar"
        aria-label="3D 空间控制栏"
        className={`pointer-events-auto flex h-[66px] items-center gap-[10px] rounded-full border border-[rgba(232,214,185,0.28)] px-[12px] shadow-[0_22px_52px_rgba(0,0,0,0.42)] ${animClassName}`}
        style={{
          backgroundColor: 'rgba(24, 22, 20, 0.78)',
          backdropFilter: 'blur(48px) saturate(1.2)',
          WebkitBackdropFilter: 'blur(48px) saturate(1.2)',
        }}
      >
        {/* 1:1 比例 */}
        <button
          type="button"
          aria-label="1:1 真实比例"
          aria-pressed={isOneToOne}
          onClick={onToggleOneToOne}
          className={`flex h-[42px] cursor-pointer items-center justify-center rounded-full px-[16px] text-[15px] font-semibold tracking-tight whitespace-nowrap transition-all duration-200 ${
            isOneToOne
              ? 'bg-[#F5F2EC] text-[#1D1B19] shadow-xs'
              : 'bg-[rgba(255,255,255,0.08)] text-[#F2EAE0] hover:bg-[rgba(255,255,255,0.16)]'
          }`}
        >
          1:1
        </button>

        {/* 外框边界 */}
        <button
          type="button"
          aria-label="自由缩放边界"
          aria-pressed={isBoundsActive}
          onClick={onToggleBounds}
          className={`flex h-[42px] cursor-pointer items-center justify-center rounded-full px-[15px] transition-all duration-200 ${
            isBoundsActive
              ? 'bg-[#F5F2EC] text-[#1D1B19] shadow-xs'
              : 'bg-[rgba(255,255,255,0.08)] text-[#F2EAE0] hover:bg-[rgba(255,255,255,0.16)]'
          }`}
        >
          <IconSquareArrowtriangleOutward className="size-[20px]" />
        </button>

        {/* 尺寸标尺（仅在开启边界外框后可激活） */}
        <button
          type="button"
          aria-label="显示模型尺寸"
          aria-pressed={isBoundsActive && showDimensions}
          aria-disabled={!isBoundsActive}
          disabled={!isBoundsActive}
          onClick={onToggleDimensions}
          className={`flex h-[42px] items-center justify-center rounded-full px-[15px] transition-all duration-200 ${
            !isBoundsActive
              ? 'cursor-not-allowed bg-[rgba(255,255,255,0.04)] text-[#857D73] opacity-40'
              : showDimensions
                ? 'cursor-pointer bg-[#F5F2EC] text-[#1D1B19] shadow-xs'
                : 'cursor-pointer bg-[rgba(255,255,255,0.08)] text-[#F2EAE0] hover:bg-[rgba(255,255,255,0.16)]'
          }`}
        >
          <IconGuidepointVerticalNumbers className="size-[21px]" />
        </button>

        <span aria-hidden className="mx-[2px] h-[22px] w-px bg-[rgba(232,214,185,0.2)]" />

        {/* 桌面试摆 */}
        <button
          type="button"
          aria-label="桌面试摆"
          aria-pressed={isPlacedOnTable}
          onClick={onTogglePlaceOnTable}
          className={`flex h-[42px] cursor-pointer items-center justify-center gap-[6px] rounded-full px-[16px] text-[14px] font-medium whitespace-nowrap transition-all duration-200 ${
            isPlacedOnTable
              ? 'bg-[#D4714A] text-white shadow-[0_6px_18px_rgba(212,113,74,0.38)]'
              : 'bg-[rgba(255,255,255,0.08)] text-[#F2EAE0] hover:bg-[rgba(255,255,255,0.16)]'
          }`}
        >
          <IconTabletopPlace className="size-[18px]" />
          <span>桌面试摆</span>
        </button>

        {/* 灯光开关（纯图标，开灯时暖金光晕） */}
        <button
          type="button"
          aria-label={isLampOn ? '关闭灯光' : '开启灯光'}
          aria-pressed={isLampOn}
          onClick={onToggleLamp}
          className={`flex h-[42px] cursor-pointer items-center justify-center rounded-full px-[15px] transition-all duration-200 ${
            isLampOn
              ? 'bg-[#E9CFA6] text-[#1D1B19] shadow-[0_0_20px_rgba(233,207,166,0.5)]'
              : 'bg-[rgba(255,255,255,0.08)] text-[#F2EAE0] hover:bg-[rgba(255,255,255,0.16)]'
          }`}
        >
          <IconLightbulb lit={isLampOn} className="size-[20px]" />
        </button>

        {/* 双色材质切换 */}
        <div
          role="radiogroup"
          aria-label="3D 模型配色切换"
          className="flex h-[42px] items-center gap-[8px] rounded-full border border-[rgba(232,214,185,0.18)] bg-[rgba(255,255,255,0.06)] px-[7px]"
        >
          {visibleColors.map((color, idx) => {
            const isSelected = idx === safeSelectedColorIndex;
            return (
              <button
                key={color.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={color.label}
                onClick={() => onSelectColor(idx)}
                className={`relative size-[28px] shrink-0 cursor-pointer overflow-hidden rounded-full transition-all duration-150 hover:scale-105 active:scale-95 ${
                  isSelected
                    ? 'ring-2 ring-[#E9CFA6] ring-offset-1 ring-offset-[#1C1A18]'
                    : 'border border-white/25 opacity-80 hover:opacity-100'
                }`}
              >
                <svg viewBox="0 0 28 28" className="size-full">
                  <path d="M0 0H28L0 28V0Z" fill={color.primaryHex} />
                  <path d="M28 28H0L28 0V28Z" fill={color.secondaryHex} />
                </svg>
              </button>
            );
          })}
        </div>

        {/* 重置模型 */}
        <button
          type="button"
          aria-label="重置 3D 模型设置"
          onClick={onReset}
          className="flex h-[42px] cursor-pointer items-center justify-center rounded-full bg-[rgba(255,255,255,0.08)] px-[14px] text-[#F2EAE0] transition-colors hover:bg-[rgba(255,255,255,0.16)] active:scale-95"
        >
          <IconArrowCounterclockwise className="size-[19px]" />
        </button>

        {/* 退出 3D */}
        <button
          type="button"
          aria-label="退出 3D 预览"
          onClick={onClose}
          className="ml-[2px] flex size-[34px] cursor-pointer items-center justify-center rounded-full text-[#CFC5B8] transition-all hover:scale-105 hover:text-white active:scale-95"
        >
          <IconXmarkCircleFill className="size-[24px]" />
        </button>
      </div>
    </div>
  );
}
