import {
  DEFAULT_PLATFORM_BRAND,
  PLATFORM_BRAND_META,
  type PlatformBrand,
} from '../../config/stageConfig';
import { IconBagFill } from './SfIcons';

interface PositiveSplashScreenProps {
  brand?: PlatformBrand;
  isExiting?: boolean;
  onDismiss?: () => void;
}

/**
 * A-00b 正向启动过渡页（1:1 还原 Figma node 375:651）
 * - 在正向模式下从桌面点开平台应用时先呈现纯净毛玻璃底、居中 84×84 珊瑚圆角徽标（bag.fill）与当前平台名称
 * - 短暂停留后平滑渐隐退场并无缝展开 A-01 空间货架首页与外挂工具栏
 */
export function PositiveSplashScreen({
  brand = DEFAULT_PLATFORM_BRAND,
  isExiting = false,
  onDismiss,
}: PositiveSplashScreenProps) {
  const brandName = PLATFORM_BRAND_META[brand].name;

  return (
    <div
      data-node-id="375:651"
      data-name="Positive Launch Splash"
      onClick={onDismiss}
      className={`absolute inset-0 z-30 flex h-[720px] w-[1280px] flex-col items-center justify-center gap-[18px] transition-opacity duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isExiting ? 'pointer-events-none opacity-0' : 'cursor-pointer opacity-100'
      }`}
    >
      <div
        data-node-id="375:660"
        data-name="App Logo Badge"
        className="flex size-[84px] shrink-0 items-center justify-center rounded-[100px] border border-[rgba(255,255,255,0.24)] bg-[#ff6842] shadow-[0_14px_34px_rgba(0,0,0,0.24)] transition-all duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: isExiting ? 'scale(1.08)' : 'scale(1)',
          filter: isExiting ? 'blur(6px)' : 'blur(0px)',
        }}
      >
        <IconBagFill
          data-node-id="398:658"
          className="size-[38px] text-white"
        />
      </div>
      <span
        className="text-[22px] leading-[28px] font-semibold tracking-[0.04em] whitespace-nowrap text-[rgba(255,255,255,0.94)] drop-shadow-[0_2px_12px_rgba(0,0,0,0.28)] transition-all duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: isExiting ? 'scale(1.04)' : 'scale(1)',
          filter: isExiting ? 'blur(4px)' : 'blur(0px)',
        }}
      >
        {brandName}
      </span>
    </div>
  );
}
