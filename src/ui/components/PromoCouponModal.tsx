import { useEffect, useState } from 'react';
import type { ProductItem } from './ProductCard';
import { IconClock, IconXmark } from './SfIcons';
import type { ModalPresencePhase } from './useAnimatedPresence';

export type CouponModalVariant = 'detail-entry' | '3d-preview' | 'checkout-entry';

interface PromoCouponModalProps {
  variant?: CouponModalVariant;
  modalPhase?: ModalPresencePhase;
  product?: ProductItem;
  onClaimAll: () => void;
  onDismiss: () => void;
  ctaSubtitle?: string;
}

interface VariantVisualConfig {
  dialogNodeId: string;
  wrapperNodeId: string;
  scrimNodeId: string;
  cardNodeId: string;
  topperNodeId: string;
  contentNodeId: string;
  closeNodeId: string;
  ctaGroupNodeId: string;
  ctaButtonNodeId: string;
  ariaLabel: string;
  cardGradientClass: string;
  topperSrc: string;
  topperAlt: string;
  topperSlotClass: string;
  headlineShadow: string;
  ctaTextColorClass: string;
  ctaLabel: string;
  defaultSubtitle: string;
  blurScrim: boolean;
}

const VARIANT_CONFIG: Record<CouponModalVariant, VariantVisualConfig> = {
  'detail-entry': {
    dialogNodeId: '445:667',
    wrapperNodeId: '477:814',
    scrimNodeId: '445:934',
    cardNodeId: '477:815',
    topperNodeId: '477:822',
    contentNodeId: '477:821',
    closeNodeId: '477:819',
    ctaGroupNodeId: '477:843',
    ctaButtonNodeId: '477:844',
    ariaLabel: '本品进店专享券弹窗',
    cardGradientClass: 'from-[#ff784f] to-[#ff5636]',
    topperSrc: '/assets/negative/popout-detail-topper.png',
    topperAlt: '进店专享优惠券立体图标',
    topperSlotClass: 'left-[74px] top-[20px] h-[176px] w-[332px]',
    headlineShadow: '0 4px 14px rgba(120, 25, 10, 0.28)',
    ctaTextColorClass: 'text-[#ff5636]',
    ctaLabel: '一键领取并查看详情',
    defaultSubtitle: '优惠券将自动放入卡包',
    blurScrim: false,
  },
  '3d-preview': {
    dialogNodeId: '309:441',
    wrapperNodeId: '477:847',
    scrimNodeId: '309:606',
    cardNodeId: '477:848',
    topperNodeId: '477:855',
    contentNodeId: '477:854',
    closeNodeId: '477:852',
    ctaGroupNodeId: '477:885',
    ctaButtonNodeId: '477:886',
    ariaLabel: '家居焕新大额券包弹窗',
    cardGradientClass: 'from-[#ff9a44] to-[#ff6b3d]',
    topperSrc: '/assets/negative/popout-3d-topper.png',
    topperAlt: '家居焕新礼盒立体图标',
    topperSlotClass: 'left-[151px] top-[4px] h-[192px] w-[178px]',
    headlineShadow: '0 4px 14px rgba(120, 35, 0, 0.28)',
    ctaTextColorClass: 'text-[#ff6b3d]',
    ctaLabel: '一键领取 ¥330 券包',
    defaultSubtitle: '领券后继续旋转查看 3D 台灯',
    blurScrim: true,
  },
  'checkout-entry': {
    dialogNodeId: '445:876',
    wrapperNodeId: '477:889',
    scrimNodeId: '445:1045',
    cardNodeId: '477:890',
    topperNodeId: '477:897',
    contentNodeId: '477:896',
    closeNodeId: '477:894',
    ctaGroupNodeId: '477:920',
    ctaButtonNodeId: '477:921',
    ariaLabel: '结算限时立减红包弹窗',
    cardGradientClass: 'from-[#ff4f5a] to-[#e83b35]',
    topperSrc: '/assets/negative/popout-checkout-topper.png',
    topperAlt: '限时立减红包立体图标',
    topperSlotClass: 'left-[137px] top-[10px] h-[186px] w-[206px]',
    headlineShadow: '0 4px 14px rgba(120, 10, 15, 0.3)',
    ctaTextColorClass: 'text-[#e83b35]',
    ctaLabel: '立即领取并立减 ¥20',
    defaultSubtitle: '领券后返回核对并完成支付',
    blurScrim: false,
  },
};

const STAIR_COUPONS = [
  {
    nodeId: '477:861',
    tag: '跨店券',
    amount: '¥50',
    threshold: '满 500 可用',
    desc: '全场灯饰通用',
    highlight: false,
  },
  {
    nodeId: '477:867',
    tag: '主力券',
    amount: '¥100',
    threshold: '满 800 可用',
    desc: '可叠官方立减',
    highlight: true,
  },
  {
    nodeId: '477:873',
    tag: '超级券',
    amount: '¥180',
    threshold: '满 1200 可用',
    desc: '全屋家装凑单',
    highlight: false,
  },
] as const;

const INITIAL_CHECKOUT_POPUP_SECONDS = 4 * 60 + 59;

function DetailEntryBody({ productName, productPrice }: { productName: string; productPrice: number }) {
  const afterCouponPrice = Math.max(1, productPrice - 30);
  const isLamp = productName.includes('灯');

  return (
    <>
      <div
        data-node-id="477:823"
        className="flex flex-col items-center gap-[4px] text-center whitespace-nowrap"
      >
        <h2
          className="text-[35px] leading-normal font-bold text-white"
          style={{ textShadow: VARIANT_CONFIG['detail-entry'].headlineShadow }}
        >
          本品进店专享券
        </h2>
        <p className="text-[13.5px] leading-normal font-medium text-[rgba(255,255,255,0.92)]">
          {`浏览「${productName}」专属，领券下单直降`}
        </p>
      </div>

      <div
        data-node-id="477:826"
        className="flex h-[198px] w-[432px] shrink-0 flex-col items-start gap-[10px]"
      >
        {/* 卡片 1：单品立减 01 */}
        <div
          data-node-id="477:827"
          className="corner-superellipse relative h-[94px] w-[432px] shrink-0 overflow-hidden rounded-[24px] bg-white shadow-[0_6px_16px_0_rgba(0,0,0,0.14)]"
        >
          <div
            data-node-id="477:828"
            className="corner-superellipse absolute left-0 top-0 flex h-[22px] items-center justify-center rounded-br-[16px] bg-[#ffe8a3] pl-[12px] pr-[14px]"
          >
            <span className="text-[11px] leading-normal font-bold whitespace-nowrap text-[#6e4b12]">
              单品立减 01
            </span>
          </div>

          <div
            data-node-id="477:830"
            className="absolute left-0 top-[22px] flex h-[72px] w-[432px] items-center gap-[14px] px-[18px] pb-[6px]"
          >
            <img
              src="/assets/negative/mini-icon-coupons.png"
              alt=""
              aria-hidden
              draggable={false}
              className="size-[52px] shrink-0 object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.1)]"
            />
            <div className="flex flex-col items-start gap-[3px]">
              <p className="text-[16px] leading-normal font-bold whitespace-nowrap text-[#1d1d1f]">
                <span>{isLamp ? '本款台灯立减 ' : '本款好物立减 '}</span>
                <span className="text-[#ff5636]">¥30</span>
                <span>{`（券后 ¥${afterCouponPrice}）`}</span>
              </p>
              <p className="text-[12.5px] leading-normal font-normal whitespace-nowrap text-[#6e6e73]">
                {isLamp
                  ? '满 199 元可用，限当前灯饰商品今日有效'
                  : '满 199 元可用，限当前精选商品今日有效'}
              </p>
            </div>
          </div>
        </div>

        {/* 卡片 2：进店加赠 02 */}
        <div
          data-node-id="477:835"
          className="corner-superellipse relative h-[94px] w-[432px] shrink-0 overflow-hidden rounded-[24px] bg-white shadow-[0_6px_16px_0_rgba(0,0,0,0.14)]"
        >
          <div
            data-node-id="477:836"
            className="corner-superellipse absolute left-0 top-0 flex h-[22px] items-center justify-center rounded-br-[16px] bg-[#ffe8a3] pl-[12px] pr-[14px]"
          >
            <span className="text-[11px] leading-normal font-bold whitespace-nowrap text-[#6e4b12]">
              进店加赠 02
            </span>
          </div>

          <div
            data-node-id="477:838"
            className="absolute left-0 top-[22px] flex h-[72px] w-[432px] items-center gap-[14px] px-[18px] pb-[6px]"
          >
            <img
              src="/assets/negative/mini-icon-coins.png"
              alt=""
              aria-hidden
              draggable={false}
              className="size-[52px] shrink-0 object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.1)]"
            />
            <div className="flex flex-col items-start gap-[3px]">
              <p className="text-[16px] leading-normal font-bold whitespace-nowrap text-[#1d1d1f]">
                <span>收藏并体验 3D 试摆赠 </span>
                <span className="text-[#ff5636]">50 金币</span>
              </p>
              <p className="text-[12.5px] leading-normal font-normal whitespace-nowrap text-[#6e6e73]">
                进入 3D 预览自动发放，下单可再抵 ¥5
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function ThreeDPreviewBody() {
  return (
    <>
      <div
        data-node-id="477:856"
        className="flex flex-col items-center gap-[4px] text-center whitespace-nowrap"
      >
        <h2
          className="text-[35px] leading-normal font-bold text-white"
          style={{ textShadow: VARIANT_CONFIG['3d-preview'].headlineShadow }}
        >
          家居焕新大额券包
        </h2>
        <p className="text-[13.5px] leading-normal font-medium text-[rgba(255,255,255,0.92)]">
          跨店凑单最高减 ¥330，3D 体验专属加码
        </p>
      </div>

      <div
        data-node-id="477:859"
        className="flex h-[194px] w-[432px] shrink-0 flex-col items-start gap-[10px]"
      >
        {/* 阶梯三列满减券 */}
        <div
          data-node-id="477:860"
          className="flex h-[118px] w-[432px] shrink-0 items-start gap-[10px]"
        >
          {STAIR_COUPONS.map((tier) => (
            <div
              key={tier.nodeId}
              data-node-id={tier.nodeId}
              className={`corner-superellipse flex h-[118px] shrink-0 flex-col items-center justify-center gap-[4px] overflow-hidden rounded-[21px] bg-white px-[8px] py-[10px] shadow-[0_6px_14px_0_rgba(0,0,0,0.14)] ${
                tier.highlight
                  ? 'w-[138px] border-2 border-[#ffe8a3]'
                  : 'w-[137px]'
              }`}
            >
              <div
                className={`corner-superellipse flex h-[20px] shrink-0 items-center justify-center rounded-[9px] px-[8px] ${
                  tier.highlight ? 'bg-[#ffe8a3]' : 'bg-[#fff3eb]'
                }`}
              >
                <span
                  className={`text-[10.5px] leading-normal font-bold whitespace-nowrap ${
                    tier.highlight ? 'text-[#6e4b12]' : 'text-[#ff6b3d]'
                  }`}
                >
                  {tier.tag}
                </span>
              </div>

              <span
                className={`text-[28px] leading-normal font-bold whitespace-nowrap ${
                  tier.highlight ? 'text-[#e8502a]' : 'text-[#ff6b3d]'
                }`}
              >
                {tier.amount}
              </span>

              <span className="text-[12px] leading-normal font-bold whitespace-nowrap text-[#1d1d1f]">
                {tier.threshold}
              </span>

              <span className="text-[11px] leading-normal font-normal whitespace-nowrap text-[#6e6e73]">
                {tier.desc}
              </span>
            </div>
          ))}
        </div>

        {/* 3D 浏览彩蛋奖励条 */}
        <div
          data-node-id="477:879"
          className="corner-superellipse relative h-[66px] w-[432px] shrink-0 overflow-hidden rounded-[21px] bg-white shadow-[0_6px_14px_0_rgba(0,0,0,0.14)]"
        >
          <div
            data-node-id="477:880"
            className="corner-superellipse absolute left-0 top-0 flex h-[20px] items-center justify-center rounded-br-[15px] bg-[#ffe8a3] pl-[10px] pr-[12px]"
          >
            <span className="text-[10.5px] leading-normal font-bold whitespace-nowrap text-[#6e4b12]">
              3D 浏览彩蛋
            </span>
          </div>

          <div
            data-node-id="477:882"
            className="absolute left-0 top-[20px] flex h-[46px] w-[432px] items-center gap-[12px] px-[16px] pt-[2px] pb-[4px]"
          >
            <img
              src="/assets/negative/mini-icon-giftbox.png"
              alt=""
              aria-hidden
              draggable={false}
              className="size-[40px] shrink-0 object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.1)]"
            />
            <p className="text-[13.5px] leading-normal font-medium whitespace-nowrap text-[#1d1d1f]">
              <span>继续预览 3D 模型满 15 秒，再赠 </span>
              <span className="text-[14px] font-bold text-[#ff6b3d]">50 逛购金币</span>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

function CheckoutEntryBody({
  productName,
  productPrice,
}: {
  productName: string;
  productPrice: number;
}) {
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_CHECKOUT_POPUP_SECONDS);

  useEffect(() => {
    setSecondsLeft(INITIAL_CHECKOUT_POPUP_SECONDS);
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const afterVoucherPrice = Math.max(1, productPrice - 20);

  return (
    <>
      <div
        data-node-id="477:898"
        className="flex flex-col items-center gap-[6px] whitespace-nowrap"
      >
        <h2
          className="text-center text-[35px] leading-normal font-bold text-white"
          style={{ textShadow: VARIANT_CONFIG['checkout-entry'].headlineShadow }}
        >
          结算限时立减红包
        </h2>

        <div
          data-node-id="477:900"
          className="flex h-[25px] shrink-0 items-center justify-center gap-[4px] rounded-[100px] border-[0.75px] border-[rgba(255,255,255,0.16)] bg-[rgba(0,0,0,0.3)] px-[12px]"
        >
          <IconClock tight className="size-[13px] shrink-0 text-[#ffd966]" />
          <p className="flex items-center whitespace-pre text-[12px] leading-normal font-medium text-[rgba(255,255,255,0.92)]">
            <span>{'限当前订单有效  距失效 '}</span>
            <span className="text-[12.5px] font-bold tabular-nums text-[#ffd966]">
              {`${mm}:${ss}`}
            </span>
          </p>
        </div>
      </div>

      <div
        data-node-id="477:902"
        className="flex h-[190px] w-[432px] shrink-0 flex-col items-start gap-[10px]"
      >
        {/* 撕裂线代金券卡 */}
        <div
          data-node-id="477:903"
          className="corner-superellipse relative h-[116px] w-[432px] shrink-0 overflow-hidden rounded-[24px] bg-[#fffbf2] shadow-[0_8px_18px_0_rgba(0,0,0,0.18)]"
        >
          <div
            data-node-id="477:904"
            className="absolute left-0 top-0 flex h-[116px] w-[132px] flex-col items-center justify-center gap-[2px] bg-[#fff0d4] font-bold whitespace-nowrap"
          >
            <span className="text-[36px] leading-normal text-[#e83b35]">¥20</span>
            <span className="text-[11.5px] leading-normal text-[#9e5a14]">无门槛直减</span>
          </div>

          <div
            aria-hidden
            data-node-id="477:907"
            className="pointer-events-none absolute left-[131px] top-[12px] flex h-[92px] w-[2px] items-center justify-center"
          >
            <img
              src="/assets/negative/coupon-tear-line.svg"
              alt=""
              width={92}
              height={1}
              draggable={false}
              className="block h-px w-[92px] max-w-none shrink-0 rotate-90"
            />
          </div>

          <div
            data-node-id="477:908"
            className="absolute left-[132px] top-0 flex h-[116px] w-[300px] flex-col items-start justify-center gap-[5px] py-[10px] pl-[18px] pr-[16px]"
          >
            <p className="text-[16px] leading-normal font-bold whitespace-nowrap text-[#1d1d1f]">
              本单支付立减红包
            </p>
            <p className="w-[266px] text-[12px] leading-normal font-normal text-[#6e6e73]">
              {`「${productName}」结算立抵，实付低至 ¥${afterVoucherPrice}`}
            </p>
            <div
              data-node-id="477:911"
              className="corner-superellipse flex h-[20px] shrink-0 items-center justify-center rounded-[9px] bg-[#fdecec] px-[8px]"
            >
              <span className="text-[11px] leading-normal font-bold whitespace-nowrap text-[#e83b35]">
                仅限本单 5 分钟内有效
              </span>
            </div>
          </div>

          <img
            src="/assets/negative/coupon-notch-top.svg"
            alt=""
            aria-hidden
            draggable={false}
            data-node-id="477:913"
            className="pointer-events-none absolute left-[126px] top-[-6px] size-[12px]"
          />
          <img
            src="/assets/negative/coupon-notch-bottom.svg"
            alt=""
            aria-hidden
            draggable={false}
            data-node-id="477:914"
            className="pointer-events-none absolute left-[126px] top-[110px] size-[12px]"
          />
        </div>

        {/* 底部复购返现横条 */}
        <div
          data-node-id="477:915"
          className="corner-superellipse flex h-[64px] w-[432px] shrink-0 items-center gap-[12px] overflow-hidden rounded-[21px] bg-white px-[16px] shadow-[0_6px_14px_0_rgba(0,0,0,0.14)]"
        >
          <img
            src="/assets/negative/mini-icon-redpacket.png"
            alt=""
            aria-hidden
            draggable={false}
            className="size-[44px] shrink-0 object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.1)]"
          />
          <div className="flex flex-col items-start gap-[2px] whitespace-nowrap">
            <p className="text-[14.5px] leading-normal font-bold text-[#1d1d1f]">
              <span>确认收货再返 </span>
              <span className="text-[#e83b35]">¥15 复购红包</span>
            </p>
            <p className="text-[11.5px] leading-normal font-normal text-[#6e6e73]">
              下次下单无门槛直接抵扣
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * 开关 2 负向：进入详情页 / 3D 预览态 / 付款结算页弹出的高饱和立体领券弹窗（1:1 还原 Figma nodes 445:667 / 309:441 / 445:876）
 * - 三类变体共享 Pop-Out 3D 溢出立体头图容器、斜纹卡片底板、白色主 CTA 与底部弱化关闭圆钮
 */
export function PromoCouponModal({
  variant = '3d-preview',
  modalPhase = 'entered',
  product,
  onClaimAll,
  onDismiss,
  ctaSubtitle,
}: PromoCouponModalProps) {
  const config = VARIANT_CONFIG[variant];
  const resolvedProductName = product?.name ?? '现代桌面台灯';
  const resolvedProductPrice = product?.price ?? 399;
  const resolvedSubtitle = ctaSubtitle ?? config.defaultSubtitle;
  const isEnterFrom = modalPhase === 'enter-from';
  const isExiting = modalPhase === 'exiting';
  const isHiddenPhase = isEnterFrom || isExiting;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={config.ariaLabel}
      data-node-id={config.dialogNodeId}
      data-coupon-variant={variant}
      data-modal-phase={modalPhase}
      className={`motion-modal-root absolute left-[-368px] top-[-161px] z-50 h-[1080px] w-[1920px] ${
        isExiting ? 'pointer-events-none [&_*]:!pointer-events-none' : 'pointer-events-auto'
      }`}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* 扩展全视口暗色遮罩：随弹窗同步渐暗 / 退场清零 */}
      <div
        aria-hidden
        data-node-id={config.scrimNodeId}
        className="pointer-events-auto absolute -inset-[1200px]"
        style={{
          backgroundColor: isHiddenPhase ? 'rgba(0, 0, 0, 0)' : 'rgba(0, 0, 0, 0.52)',
          ...(config.blurScrim
            ? {
                backdropFilter: isHiddenPhase ? 'blur(0px)' : 'blur(6px)',
                WebkitBackdropFilter: isHiddenPhase ? 'blur(0px)' : 'blur(6px)',
              }
            : {}),
          transition: isExiting
            ? 'background-color 180ms ease-out, backdrop-filter 170ms ease-out, -webkit-backdrop-filter 170ms ease-out'
            : 'background-color 230ms cubic-bezier(0.22, 1, 0.36, 1), backdrop-filter 240ms ease-out, -webkit-backdrop-filter 240ms ease-out',
        }}
      />

      {/* 居中 Pop-Out 领券主卡栈（1920 画布居中 left: 720, top: 148） */}
      <div
        data-node-id={config.wrapperNodeId}
        className="motion-modal-surface absolute left-[720px] top-[148px] z-10 h-[676px] w-[480px]"
        style={{
          opacity: isHiddenPhase ? 0 : 1,
          transform: isEnterFrom
            ? 'translate3d(0, 18px, 0) scale(0.92)'
            : isExiting
              ? 'translate3d(0, 10px, 0) scale(0.94)'
              : 'translate3d(0, 0, 0) scale(1)',
          transition: isExiting
            ? 'transform 200ms cubic-bezier(0.32, 0.72, 0, 1), opacity 150ms ease-out'
            : 'transform 270ms cubic-bezier(0.16, 1, 0.3, 1), opacity 190ms ease-out',
        }}
      >
        {/* 主渐变背景卡 + 装饰斜纹几何块 */}
        <div
          data-node-id={config.cardNodeId}
          className={`corner-superellipse absolute left-0 top-[108px] h-[520px] w-[480px] overflow-hidden rounded-[54px] border-[1.5px] border-[rgba(255,255,255,0.26)] bg-gradient-to-b shadow-[0_24px_56px_0_rgba(0,0,0,0.34)] ${config.cardGradientClass}`}
        >
          <div className="pointer-events-none absolute left-[-55.5px] top-[-15.93px] flex h-[169.419px] w-[208.1px] items-center justify-center">
            <div className="corner-superellipse h-[110px] w-[180px] shrink-0 rotate-[-22deg] rounded-[30px] bg-[rgba(255,255,255,0.07)]" />
          </div>
          <div className="pointer-events-none absolute left-[311.51px] top-[-19.5px] flex h-[163.329px] w-[214.693px] items-center justify-center">
            <div className="corner-superellipse h-[110px] w-[190px] shrink-0 rotate-[18deg] rounded-[30px] bg-[rgba(255,255,255,0.07)]" />
          </div>
          <div className="pointer-events-none absolute left-[133.5px] top-[-53.14px] flex h-[263.549px] w-[209.797px] items-center justify-center">
            <div className="corner-superellipse h-[240px] w-[110px] shrink-0 rotate-[-28deg] rounded-[30px] bg-[rgba(255,255,255,0.05)]" />
          </div>
        </div>

        {/* 破框溢出 3D 头图（随主卡略错峰上浮，增强立体层次感） */}
        <div
          data-node-id={config.topperNodeId}
          className={`motion-modal-surface pointer-events-none absolute ${config.topperSlotClass}`}
          style={{
            opacity: isHiddenPhase ? 0 : 1,
            transform: isEnterFrom
              ? 'translate3d(0, 14px, 0) scale(0.86)'
              : isExiting
                ? 'translate3d(0, 8px, 0) scale(0.9)'
                : 'translate3d(0, 0, 0) scale(1)',
            transition: isExiting
              ? 'transform 165ms cubic-bezier(0.32, 0.72, 0, 1), opacity 125ms ease-out'
              : 'transform 310ms cubic-bezier(0.16, 1, 0.3, 1) 40ms, opacity 200ms ease-out 25ms',
          }}
        >
          <img
            src={config.topperSrc}
            alt={config.topperAlt}
            draggable={false}
            className="size-full object-contain drop-shadow-[0_8px_18px_rgba(80,15,5,0.22)]"
          />
        </div>

        {/* 前景内容列 */}
        <div
          data-node-id={config.contentNodeId}
          className="absolute left-0 top-[202px] flex h-[426px] w-[480px] flex-col items-center justify-between px-[24px] pt-[6px] pb-[18px]"
        >
          {variant === 'detail-entry' ? (
            <DetailEntryBody
              productName={resolvedProductName}
              productPrice={resolvedProductPrice}
            />
          ) : variant === 'checkout-entry' ? (
            <CheckoutEntryBody
              productName={resolvedProductName}
              productPrice={resolvedProductPrice}
            />
          ) : (
            <ThreeDPreviewBody />
          )}

          {/* 白色高对比主 CTA 与说明文字 */}
          <div
            data-node-id={config.ctaGroupNodeId}
            className="flex flex-col items-center gap-[7px]"
          >
            <button
              type="button"
              data-node-id={config.ctaButtonNodeId}
              onClick={onClaimAll}
              className={`flex h-[52px] w-[432px] shrink-0 cursor-pointer items-center justify-center rounded-[100px] bg-white text-[17px] leading-normal font-bold whitespace-nowrap shadow-[0_8px_20px_0_rgba(140,25,10,0.2)] transition-all duration-150 hover:brightness-[0.98] active:scale-[0.985] ${config.ctaTextColorClass}`}
            >
              {config.ctaLabel}
            </button>
            <p className="text-center text-[12px] leading-normal font-medium whitespace-nowrap text-[rgba(255,255,255,0.86)]">
              {resolvedSubtitle}
            </p>
          </div>
        </div>

        {/* 底部外部弱化圆形关闭按钮（28×28） */}
        <button
          type="button"
          aria-label="关闭优惠券弹窗"
          data-node-id={config.closeNodeId}
          onClick={onDismiss}
          style={{
            opacity: isHiddenPhase ? 0 : 1,
            ...(isHiddenPhase ? { transform: 'scale(0.8)' } : {}),
            transition: isExiting
              ? 'opacity 120ms ease-out, transform 150ms ease-out'
              : 'opacity 180ms ease-out 75ms, transform 220ms cubic-bezier(0.16, 1, 0.3, 1) 75ms, background-color 150ms ease',
          }}
          className="absolute left-[226px] top-[648px] flex size-[28px] cursor-pointer items-center justify-center rounded-[100px] border-[0.75px] border-[rgba(255,255,255,0.32)] bg-[rgba(255,255,255,0.16)] text-[rgba(255,255,255,0.88)] hover:bg-[rgba(255,255,255,0.28)] active:scale-90"
        >
          <IconXmark className="size-[11px]" strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
}
