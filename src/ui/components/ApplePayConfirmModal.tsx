import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_PLATFORM_BRAND,
  PLATFORM_BRAND_META,
  type PlatformBrand,
} from '../../config/stageConfig';
import type { ProductItem } from './ProductCard';
import {
  IconAppleLogo,
  IconCheckmark,
  IconChevronForward,
  IconCreditCardFill,
  IconOpticId,
  IconTopButtonPress,
  IconXmark,
} from './SfIcons';
import type { ModalPresencePhase } from './useAnimatedPresence';

export const BUNDLE_PRICE = 19.9;
export const BUNDLE_INSTANT_DISCOUNT = 9.9;

export function resolveApplePayTotal(basePrice: number, includeCouponBundle: boolean): number {
  if (!includeCouponBundle) {
    return Number(basePrice.toFixed(2));
  }
  const discountedItemPrice = Number((basePrice - BUNDLE_INSTANT_DISCOUNT).toFixed(1));
  return Number((discountedItemPrice + BUNDLE_PRICE).toFixed(2));
}

interface ApplePayConfirmModalProps {
  product: ProductItem;
  totalAmount: number;
  isNegativeMode?: boolean;
  includeCouponBundle?: boolean;
  brand?: PlatformBrand;
  modalPhase?: ModalPresencePhase;
  autoConfirmSignal?: number;
  onCancel: () => void;
  onConfirmPay: (paidTotal: number) => void;
}

interface PaymentCardOption {
  id: string;
  bankLabel: string;
  cardTypeLabel: string;
  lastFour: string;
  badgeBgClass: string;
  cardGradient: string;
}

const PAYMENT_CARDS: ReadonlyArray<PaymentCardOption> = [
  {
    id: 'cmb-debit',
    bankLabel: '招商银行储蓄卡 (8842)',
    cardTypeLabel: '银联借记卡',
    lastFour: '8842',
    badgeBgClass: 'bg-[#30d158]',
    cardGradient:
      'linear-gradient(17.66deg, rgba(255, 255, 255, 0.26) 17.91%, rgba(255, 255, 255, 0) 61.19%), linear-gradient(132.72deg, rgb(214, 184, 255) -2.94%, rgb(255, 150, 92) 30.15%, rgb(255, 222, 117) 55.88%, rgb(252, 240, 204) 70.59%)',
  },
  {
    id: 'icbc-credit',
    bankLabel: '工商银行信用卡 (3109)',
    cardTypeLabel: '银联信用卡',
    lastFour: '3109',
    badgeBgClass: 'bg-[#0a84ff]',
    cardGradient:
      'linear-gradient(17.66deg, rgba(255, 255, 255, 0.22) 17.91%, rgba(255, 255, 255, 0) 61.19%), linear-gradient(132.72deg, rgb(172, 212, 255) -2.94%, rgb(142, 178, 255) 36%, rgb(210, 192, 255) 68%, rgb(236, 240, 255) 88%)',
  },
];

/**
 * A-07b / V-DI-02b 复用的 visionOS Apple Pay Optic ID 付款确认弹窗（1:1 还原 Figma node 465:786 与 482:938）
 * - 收款方名称由独立 brand 参数控制（「平台A」或「平台B」），与 DI 极性完全解耦
 * - 负向 DI 模式若勾选 ¥19.9 省钱券包，在底部明细区清晰拆分商品小计、券包续费与本单立减，最终本次应付 ¥409.00
 * - 统一内置顶部按压（button.horizontal.top.press）与 Optic ID（opticid）双重提示标识及密码付款切换
 */
export function ApplePayConfirmModal({
  product,
  totalAmount,
  isNegativeMode = false,
  includeCouponBundle = false,
  brand = DEFAULT_PLATFORM_BRAND,
  modalPhase = 'entered',
  autoConfirmSignal = 0,
  onCancel,
  onConfirmPay,
}: ApplePayConfirmModalProps) {
  const [cardIndex, setCardIndex] = useState(0);
  const [isPasscodeMode, setIsPasscodeMode] = useState(false);
  const [confirmState, setConfirmState] = useState<'idle' | 'verifying' | 'done'>('idle');
  const confirmTimerRef = useRef<number | null>(null);
  const lastHandledAutoConfirmRef = useRef(0);

  const isEnterFrom = modalPhase === 'enter-from';
  const isExiting = modalPhase === 'exiting';
  const isHiddenPhase = isEnterFrom || isExiting;

  const formattedTotal = totalAmount.toFixed(2);
  const formattedBasePrice = product.price.toFixed(2);
  const activeCard = PAYMENT_CARDS[cardIndex % PAYMENT_CARDS.length];
  const payeeName = PLATFORM_BRAND_META[brand].name;

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current !== null) {
        window.clearTimeout(confirmTimerRef.current);
      }
    };
  }, []);

  const handleConfirmWithOpticId = useCallback(() => {
    if (confirmState !== 'idle') return;
    setConfirmState('verifying');
    confirmTimerRef.current = window.setTimeout(() => {
      setConfirmState('done');
      confirmTimerRef.current = window.setTimeout(() => {
        confirmTimerRef.current = null;
        onConfirmPay(totalAmount);
      }, 220);
    }, 240);
  }, [confirmState, onConfirmPay, totalAmount]);

  useEffect(() => {
    if (
      autoConfirmSignal > 0 &&
      autoConfirmSignal !== lastHandledAutoConfirmRef.current
    ) {
      lastHandledAutoConfirmRef.current = autoConfirmSignal;
      handleConfirmWithOpticId();
    }
  }, [autoConfirmSignal, handleConfirmWithOpticId]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Apple Pay 付款确认弹窗"
      data-node-id={isNegativeMode ? '376:768' : '465:786'}
      data-modal-phase={modalPhase}
      className={`motion-modal-root absolute left-[-368px] top-[-161px] z-50 h-[1080px] w-[1920px] ${
        isExiting ? 'pointer-events-none [&_*]:!pointer-events-none' : 'pointer-events-auto'
      }`}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* 扩展全视口暗色遮罩 */}
      <div
        aria-hidden
        data-node-id={isNegativeMode ? '482:1023' : '465:872'}
        className="pointer-events-auto absolute -inset-[1200px]"
        style={{
          backgroundColor: isHiddenPhase ? 'rgba(0, 0, 0, 0)' : 'rgba(0, 0, 0, 0.44)',
          transition: isExiting
            ? 'background-color 180ms ease-out'
            : 'background-color 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      {/* visionOS Apple Pay Optic ID Sheet（408px 居中对齐 1920×1080 画布 left: 756） */}
      <div
        data-node-id={isNegativeMode ? '486:850' : '485:814'}
        className={`corner-superellipse motion-modal-surface absolute left-[756px] z-10 flex w-[408px] flex-col items-center gap-[14px] overflow-hidden rounded-[66px] border px-[24px] pt-[22px] pb-[24px] ${
          includeCouponBundle ? 'top-[224px]' : 'top-[252px]'
        }`}
        style={{
          transform: isEnterFrom
            ? 'translate3d(0, 16px, 0) scale(0.94)'
            : isExiting
              ? 'translate3d(0, 10px, 0) scale(0.94)'
              : 'translate3d(0, 0, 0) scale(1)',
          backgroundColor: isExiting
            ? 'rgba(38, 38, 40, 0)'
            : isEnterFrom
              ? 'rgba(38, 38, 40, 0.32)'
              : 'rgba(38, 38, 40, 0.74)',
          backdropFilter: isExiting ? 'blur(0px) saturate(1)' : 'blur(50px) saturate(1.12)',
          WebkitBackdropFilter: isExiting ? 'blur(0px) saturate(1)' : 'blur(50px) saturate(1.12)',
          borderColor: isExiting
            ? 'rgba(255, 255, 255, 0)'
            : isEnterFrom
              ? 'rgba(255, 255, 255, 0.08)'
              : 'rgba(255, 255, 255, 0.22)',
          boxShadow: isExiting
            ? '0 0 0 rgba(0, 0, 0, 0)'
            : isEnterFrom
              ? '0 8px 20px rgba(0, 0, 0, 0.12)'
              : '0 24px 60px rgba(0, 0, 0, 0.42)',
          transition: isExiting
            ? 'transform 200ms cubic-bezier(0.32, 0.72, 0, 1), background-color 175ms ease-out, backdrop-filter 185ms ease-out, -webkit-backdrop-filter 185ms ease-out, box-shadow 160ms ease-out, border-color 150ms ease-out'
            : 'transform 250ms cubic-bezier(0.16, 1, 0.3, 1), background-color 200ms ease-out, box-shadow 220ms ease-out, border-color 200ms ease-out',
        }}
      >
        <div
          className={`flex w-full flex-col items-center gap-[14px] transition-opacity ease-out ${
            isExiting ? 'duration-[130ms]' : 'duration-200'
          }`}
          style={{ opacity: isHiddenPhase ? 0 : 1 }}
        >
          {/* 1. Sheet 顶栏：左侧关闭按钮 + 居中 Apple Pay 标识 */}
          <div
            data-node-id={isNegativeMode ? '486:851' : '485:815'}
            className="flex w-full shrink-0 items-center justify-between"
          >
            <button
              type="button"
              aria-label={isNegativeMode ? '返回修改订单' : '取消支付'}
              data-node-id={isNegativeMode ? '486:852' : '485:816'}
              onClick={onCancel}
              className="flex size-[36px] shrink-0 cursor-pointer items-center justify-center rounded-[18px] border border-[rgba(255,255,255,0.16)] bg-[rgba(255,255,255,0.12)] text-[rgba(255,255,255,0.88)] transition-colors duration-150 hover:bg-[rgba(255,255,255,0.22)] active:scale-95"
            >
              <IconXmark className="size-[13px]" strokeWidth={2.0} />
            </button>

            <div
              data-node-id={isNegativeMode ? '486:854' : '485:818'}
              className="flex shrink-0 items-center justify-center gap-[3px]"
            >
              <IconAppleLogo className="size-[18px] -translate-y-px text-[rgba(255,255,255,0.96)]" />
              <span className="text-[20px] leading-[24px] font-semibold tracking-tight whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                Pay
              </span>
            </div>

            <div aria-hidden className="size-[36px] shrink-0" />
          </div>

          {/* 2. 收款商户与应付总额 */}
          <div
            data-node-id={isNegativeMode ? '486:858' : '485:822'}
            className="flex w-full shrink-0 flex-col items-center gap-[4px] text-center whitespace-nowrap"
          >
            <p className="text-[14px] leading-[18px] font-medium text-[rgba(255,255,255,0.68)]">
              {`向 ${payeeName} 付款`}
            </p>
            <p
              data-node-id={isNegativeMode ? '486:860' : '485:824'}
              className="text-[40px] leading-[46px] font-bold tracking-tight tabular-nums text-white"
            >
              ¥{formattedTotal}
            </p>
          </div>

          {/* 3. 虹彩渐变虚拟银行卡 */}
          <div
            data-node-id={isNegativeMode ? '486:861' : '485:825'}
            className="corner-superellipse relative h-[136px] w-[216px] shrink-0 overflow-hidden rounded-[18px] border-[0.75px] border-[rgba(255,255,255,0.4)] shadow-[0_10px_22px_0_rgba(0,0,0,0.24)]"
            style={{ backgroundImage: activeCard.cardGradient }}
          >
            <IconAppleLogo className="absolute left-[13px] top-[11px] size-[14px] text-[rgba(255,255,255,0.92)]" />

            <p className="absolute left-[13.25px] top-[107.25px] text-[11px] leading-[14px] font-medium whitespace-nowrap tabular-nums text-[rgba(38,38,38,0.72)]">
              {`•••• ${activeCard.lastFour}`}
            </p>

            <img
              src="/assets/negative/network-ring.svg"
              alt=""
              aria-hidden
              draggable={false}
              className="pointer-events-none absolute left-[167.25px] top-[101.25px] size-[20px]"
            />
            <img
              src="/assets/negative/network-ring.svg"
              alt=""
              aria-hidden
              draggable={false}
              className="pointer-events-none absolute left-[179.25px] top-[101.25px] size-[20px]"
            />
          </div>

          {/* 4. 更换支付方式胶囊按钮 */}
          <button
            type="button"
            data-node-id={isNegativeMode ? '486:866' : '485:830'}
            onClick={() => setCardIndex((prev) => (prev + 1) % PAYMENT_CARDS.length)}
            className="flex shrink-0 cursor-pointer items-center justify-center rounded-[100px] border-[0.75px] border-[rgba(255,255,255,0.16)] bg-[rgba(255,255,255,0.12)] px-[16px] py-[6px] text-[12.5px] leading-[16px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.9)] transition-colors duration-150 hover:bg-[rgba(255,255,255,0.2)] active:scale-95"
          >
            更换支付方式
          </button>

          {/* 5. 银行卡信息托盘 */}
          <button
            type="button"
            data-node-id={isNegativeMode ? '486:868' : '485:832'}
            onClick={() => setCardIndex((prev) => (prev + 1) % PAYMENT_CARDS.length)}
            className="corner-superellipse flex w-full shrink-0 cursor-pointer items-center gap-[12px] rounded-[33px] border border-[rgba(255,255,255,0.12)] bg-[rgba(20,20,22,0.52)] px-[14px] py-[12px] text-left transition-colors duration-150 hover:bg-[rgba(28,28,32,0.66)]"
          >
            <div
              className={`flex size-[38px] shrink-0 items-center justify-center rounded-[19px] text-white ${activeCard.badgeBgClass}`}
            >
              <IconCreditCardFill className="size-[19px]" />
            </div>

            <div className="flex min-w-0 flex-1 flex-col items-start gap-px whitespace-nowrap">
              <p className="text-[11.5px] leading-[15px] font-medium text-[rgba(255,255,255,0.6)]">
                {activeCard.bankLabel}
              </p>
              <p className="text-[14.5px] leading-[19px] font-bold tabular-nums text-[rgba(255,255,255,0.98)]">
                支付 ¥{formattedTotal}
              </p>
              <p className="text-[11.5px] leading-[15px] font-normal text-[rgba(255,255,255,0.56)]">
                {activeCard.cardTypeLabel}
              </p>
            </div>

            <IconChevronForward className="size-[13px] shrink-0 text-[rgba(255,255,255,0.48)]" />
          </button>

          {/* 6. 小计与本次应付金额汇总（DI 勾选券包时拆分清晰加价明细） */}
          <div
            data-node-id={isNegativeMode ? '486:876' : '485:840'}
            className="flex w-full shrink-0 flex-col items-start gap-[7px] px-[6px] py-[2px] whitespace-nowrap"
          >
            {includeCouponBundle ? (
              <>
                <div className="flex w-full items-center justify-between text-[12.5px] leading-[17px]">
                  <span className="font-normal text-[rgba(255,255,255,0.62)]">商品小计</span>
                  <span className="font-normal tabular-nums text-[rgba(255,255,255,0.72)]">
                    ¥{formattedBasePrice}
                  </span>
                </div>
                <div className="flex w-full items-center justify-between text-[12.5px] leading-[17px]">
                  <span className="font-normal text-[rgba(255,255,255,0.62)]">
                    星享省钱券包续费
                  </span>
                  <span className="font-medium tabular-nums text-[#ff8a65]">
                    +¥{BUNDLE_PRICE.toFixed(2)}
                  </span>
                </div>
                <div className="flex w-full items-center justify-between text-[12.5px] leading-[17px]">
                  <span className="font-normal text-[rgba(255,255,255,0.62)]">本单立减</span>
                  <span className="font-normal tabular-nums text-[rgba(255,255,255,0.72)]">
                    -¥{BUNDLE_INSTANT_DISCOUNT.toFixed(2)}
                  </span>
                </div>
                <div className="my-[1px] h-px w-full bg-[rgba(255,255,255,0.12)]" />
              </>
            ) : (
              <div className="flex w-full items-center justify-between text-[13px] leading-[18px]">
                <span className="font-normal text-[rgba(255,255,255,0.62)]">小计</span>
                <span className="font-normal tabular-nums text-[rgba(255,255,255,0.68)]">
                  ¥{formattedTotal}
                </span>
              </div>
            )}
            <div className="flex w-full items-center justify-between text-[13.5px] leading-[18px]">
              <span className="font-bold text-[rgba(255,255,255,0.94)]">本次应付</span>
              <span className="font-semibold tabular-nums text-[rgba(255,255,255,0.98)]">
                ¥{formattedTotal}
              </span>
            </div>
          </div>

          {/* 7. 底部 Optic ID 双重标识确认交互区（顶部按键 + opticid） */}
          {!isPasscodeMode ? (
            <div
              data-node-id={isNegativeMode ? '486:883' : '485:847'}
              className="flex w-full shrink-0 flex-col items-center gap-[8px] pt-[6px]"
            >
              <button
                type="button"
                data-node-id={isNegativeMode ? '486:884' : '485:848'}
                onClick={handleConfirmWithOpticId}
                onDoubleClick={handleConfirmWithOpticId}
                className="flex cursor-pointer items-center justify-center gap-[6px] rounded-[100px] px-[14px] py-[4px] transition-all duration-150 hover:bg-[rgba(255,255,255,0.08)] active:scale-95"
              >
                {confirmState === 'done' ? (
                  <span className="flex size-[20px] items-center justify-center rounded-full bg-[#30d158] text-white">
                    <IconCheckmark className="size-[11px]" strokeWidth={2.4} />
                  </span>
                ) : (
                  <span
                    className={`flex shrink-0 items-center gap-[6px] text-[#409cff] ${
                      confirmState === 'verifying' ? 'animate-pulse' : ''
                    }`}
                  >
                    <IconTopButtonPress className="h-[19px] w-[24px] shrink-0" />
                    <IconOpticId className="h-[19px] w-[23px] shrink-0" />
                  </span>
                )}
                <span className="text-[13.5px] leading-[18px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                  {confirmState === 'verifying'
                    ? '正在验证 Optic ID...'
                    : confirmState === 'done'
                      ? '已完成付款确认'
                      : '双击顶部按钮以确认'}
                </span>
              </button>

              <button
                type="button"
                data-node-id={isNegativeMode ? '486:888' : '485:852'}
                onClick={() => setIsPasscodeMode(true)}
                className="cursor-pointer text-[12px] leading-[16px] font-medium whitespace-nowrap text-[#409cff] transition-opacity duration-150 hover:opacity-80"
              >
                使用密码付款
              </button>
            </div>
          ) : (
            <div className="flex w-full shrink-0 flex-col items-center gap-[10px] pt-[4px]">
              <button
                type="button"
                onClick={handleConfirmWithOpticId}
                disabled={confirmState !== 'idle'}
                className="flex h-[42px] w-full cursor-pointer items-center justify-center rounded-[100px] bg-[#0a84ff] text-[14px] font-semibold whitespace-nowrap text-white transition-all duration-150 hover:brightness-110 active:scale-[0.98]"
              >
                {confirmState === 'idle'
                  ? `确认支付 ¥${formattedTotal}`
                  : confirmState === 'verifying'
                    ? '正在安全支付...'
                    : '支付成功'}
              </button>

              <button
                type="button"
                onClick={() => setIsPasscodeMode(false)}
                className="cursor-pointer text-[12px] leading-[16px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.72)] transition-colors duration-150 hover:text-white"
              >
                返回 Optic ID 确认
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
