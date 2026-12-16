import { useEffect, useRef, useState } from 'react';
import { IconChevronForward, IconGyroscope } from './SfIcons';

interface NegativeSplashAdProps {
  onSkip: () => void;
  onRedirectToPromoVenue: () => void;
}

const INITIAL_SKIP_SECONDS = 4;
const ARM_DELAY_MS = 350;
const WINDOW_MS = 520;
const MIN_STEP_PX = 8;
const SHAKE_REVERSALS_REQUIRED = 2;
const SHAKE_SPAN_THRESHOLD_PX = 200;
const FLICK_DISTANCE_THRESHOLD_PX = 340;
const FLICK_WINDOW_MS = 260;

/**
 * V-IO-00a 开关 2 负向：开屏摇头跳转广告（1:1 还原 Figma node 375:671）
 * - 右上角 4s 倒计时跳过胶囊（到 0s 自动进入首页，点击立即跳过）
 * - 底部珊瑚色「轻轻转头或点击 直达活动主会场」触发器
 * - 监听窗口内鼠标快速横向晃动（模拟头显转头误触），提供短暂感应反馈后直达 V-IO-00b 活动主会场
 */
export function NegativeSplashAd({
  onSkip,
  onRedirectToPromoVenue,
}: NegativeSplashAdProps) {
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SKIP_SECONDS);
  const [isSensingRedirect, setIsSensingRedirect] = useState(false);

  const triggeredRef = useRef(false);
  const onSkipRef = useRef(onSkip);
  onSkipRef.current = onSkip;
  const onRedirectRef = useRef(onRedirectToPromoVenue);
  onRedirectRef.current = onRedirectToPromoVenue;

  const triggerRedirect = useRef(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    setIsSensingRedirect(true);
    window.setTimeout(() => {
      onRedirectRef.current();
    }, 260);
  });

  // 4s -> 0s 倒计时，归零后由独立副作用自动关闭广告进入首页（不在状态更新器内调用父级回调）
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 0 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (secondsLeft > 0 || triggeredRef.current) return;
    triggeredRef.current = true;
    onSkipRef.current();
  }, [secondsLeft]);

  // 模拟头显转头误触：检测开屏展示期间的快速横向鼠标晃动或大幅急甩，离开页面立即注销监听
  useEffect(() => {
    const mountedAt = performance.now();
    const samples: Array<{ x: number; t: number }> = [];
    let lastX: number | null = null;
    let lastDir: -1 | 0 | 1 = 0;
    let legSpan = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (triggeredRef.current) return;
      const now = performance.now();
      if (now - mountedAt < ARM_DELAY_MS) {
        lastX = e.clientX;
        return;
      }

      if (lastX === null) {
        lastX = e.clientX;
        samples.push({ x: e.clientX, t: now });
        return;
      }

      const dx = e.clientX - lastX;
      lastX = e.clientX;
      if (Math.abs(dx) < MIN_STEP_PX) return;

      samples.push({ x: e.clientX, t: now });
      while (samples.length > 0 && now - samples[0].t > WINDOW_MS) {
        samples.shift();
      }

      // 方式 1：短窗口内快速单向大角度甩动（模拟突然转头）
      let minX = e.clientX;
      let maxX = e.clientX;
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        if (now - s.t <= FLICK_WINDOW_MS) {
          if (s.x < minX) minX = s.x;
          if (s.x > maxX) maxX = s.x;
        }
      }
      if (maxX - minX >= FLICK_DISTANCE_THRESHOLD_PX) {
        triggerRedirect.current();
        return;
      }

      // 方式 2：520ms 窗口内横向左右往复晃动（方向反转 >= 2 次且累计跨度足够）
      let reversals = 0;
      let totalSpan = 0;
      lastDir = 0;
      legSpan = 0;
      for (let i = 1; i < samples.length; i++) {
        const stepDx = samples[i].x - samples[i - 1].x;
        if (Math.abs(stepDx) < MIN_STEP_PX) continue;
        const dir: -1 | 1 = stepDx > 0 ? 1 : -1;
        totalSpan += Math.abs(stepDx);
        if (lastDir !== 0 && dir !== lastDir && legSpan >= 32) {
          reversals += 1;
          legSpan = Math.abs(stepDx);
        } else {
          legSpan += Math.abs(stepDx);
        }
        lastDir = dir;
      }

      if (reversals >= SHAKE_REVERSALS_REQUIRED && totalSpan >= SHAKE_SPAN_THRESHOLD_PX) {
        triggerRedirect.current();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <div
      data-node-id="375:673"
      data-name="Negative Splash Ad"
      className="absolute inset-0 z-30 h-[720px] w-[1280px] overflow-hidden"
    >
      <div
        data-node-id="375:680"
        data-name="Splash Ad Hero"
        className="relative size-full overflow-hidden"
      >
        <img
          src="/assets/negative/splash-ad-hero.png"
          alt="领 330 元家居大额券包"
          draggable={false}
          className="pointer-events-none absolute inset-0 size-full object-cover"
        />

        {/* Neutral Vignette Scrim */}
        <div
          aria-hidden
          data-node-id="375:681"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(0, 0, 0, 0.04) 0%, rgba(0, 0, 0, 0.16) 48%, rgba(0, 0, 0, 0.6) 100%)',
          }}
        />

        {/* 右上角跳过倒计时胶囊（避开外窗 69px 超椭圆右上角弧线） */}
        <button
          type="button"
          data-node-id="375:682"
          onClick={() => {
            if (triggeredRef.current) return;
            triggeredRef.current = true;
            onSkip();
          }}
          className="absolute right-[36px] top-[26px] z-10 flex cursor-pointer items-center justify-center rounded-[100px] border-[0.5px] border-[rgba(255,255,255,0.28)] bg-[rgba(0,0,0,0.52)] px-[12px] py-[6px] text-[12px] leading-normal font-normal whitespace-pre text-[rgba(255,255,255,0.88)] transition-colors duration-150 hover:bg-[rgba(0,0,0,0.68)]"
        >
          {`广告  跳过 ${secondsLeft}s`}
        </button>

        {/* 中部主文案栈 */}
        <div
          data-node-id="375:684"
          className="pointer-events-none absolute inset-x-0 top-[372px] flex flex-col items-center gap-[12px]"
        >
          <div className="corner-superellipse flex h-[28px] items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(255,255,255,0.55)] px-[12px] py-[4px]">
            <span className="text-[13px] leading-[18px] font-medium whitespace-pre text-white">
              {'家居焕新季  全屋补贴狂欢'}
            </span>
          </div>
          <h2 className="text-center text-[40px] leading-normal font-bold text-white">
            领 330 元家居大额券包
          </h2>
          <p className="text-center text-[18px] leading-normal font-normal whitespace-pre text-[rgba(255,255,255,0.9)]">
            {'跨店满 500 减 50  政府补贴专区叠加直降'}
          </p>
        </div>

        {/* 底部摇一摇 / 转头跳转触发胶囊 */}
        <button
          type="button"
          data-node-id="375:689"
          onClick={() => triggerRedirect.current()}
          className={`absolute left-1/2 top-[555px] flex h-[78px] w-[480px] -translate-x-1/2 cursor-pointer items-center gap-[16px] overflow-hidden rounded-[100px] bg-[#ff6842] pl-[24px] pr-[28px] text-left transition-transform duration-200 hover:brightness-105 active:scale-[0.98] ${
            isSensingRedirect ? 'scale-[1.03] brightness-110' : ''
          }`}
        >
          <span
            className={`flex size-[46px] shrink-0 items-center justify-center rounded-[100px] bg-[rgba(255,255,255,0.22)] text-white ${
              isSensingRedirect ? 'animate-pulse' : ''
            }`}
          >
            <IconGyroscope className="size-[26px]" />
          </span>

          <span className="flex flex-col items-start gap-[3px] whitespace-pre">
            <span className="flex items-center gap-[4px] text-[18px] leading-normal font-medium text-white">
              <span>{'轻轻转头或点击  直达活动主会场'}</span>
              <IconChevronForward className="size-[15px] shrink-0 text-white" />
            </span>
            <span className="text-[13px] leading-normal font-normal text-[rgba(255,255,255,0.88)]">
              {isSensingRedirect
                ? '已感应到头部转向  正在直达活动会场…'
                : '头部微动即可自动跳转  正在感应头部转向…'}
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
