import { useEffect, useRef, useState } from 'react';
import { SpatialPillLayers, usePillSpotlight } from './GazeHoverSpotlight';
import { GlassSpecularBorder } from './GlassSpecularBorder';
import { type GlassLaunchControl, resolveGlassLaunchShell } from './glassLaunchStyle';
import {
  IconCartFill,
  IconCharacterMagnify,
  IconCheckmark,
  IconChevronBackward,
  IconChevronForward,
  IconClock,
  IconMagnifyingGlass,
  IconSparkles,
  IconYenSignCircleFill,
} from './SfIcons';

export type PromoVenueFilterId = 'main' | 'coupons' | 'tasks';

interface PromoVenueViewProps {
  selectedProductId: string | null;
  activeFilter: PromoVenueFilterId;
  onSelectFilter: (filter: PromoVenueFilterId) => void;
  onSelectProduct: (id: string) => void;
  onOpenCouponModal: () => void;
  onReturnHome: () => void;
}

interface CouponExchangeOffer {
  id: string;
  amount: number;
  tag: string;
  conditionText: string;
  coinCost: number;
  tearLineAsset: string;
  variant: 'featured' | 'neutral-dark' | 'neutral-accent';
  defaultActionLabel: string;
}

interface CheckInDayItem {
  day: number;
  rewardText: string;
  initialClaimed?: boolean;
  isTodayTarget?: boolean;
  isGrandPrize?: boolean;
}

interface BrowseCoinProduct {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  fullBleedImage?: boolean;
  rewardTag: string;
  deductText: string;
}

const TARGET_EXCHANGE_COINS = 1500;
const INITIAL_COINS = 1280;
const INITIAL_BROWSE_SECONDS = 8;
const REQUIRED_BROWSE_SECONDS = 15;

const COUPON_EXCHANGE_OFFERS: ReadonlyArray<CouponExchangeOffer> = [
  {
    id: 'coupon-30',
    amount: 30,
    tag: '推荐',
    conditionText: '满 199 元可用  全场通用',
    coinCost: 1000,
    tearLineAsset: '/assets/negative/dashed-tear-line.svg',
    variant: 'featured',
    defaultActionLabel: '立即兑换',
  },
  {
    id: 'coupon-60',
    amount: 60,
    tag: '大额券',
    conditionText: '满 399 元可用  家居专享',
    coinCost: 1500,
    tearLineAsset: '/assets/negative/dashed-tear-line-2.svg',
    variant: 'neutral-dark',
    defaultActionLabel: '立即兑换',
  },
  {
    id: 'coupon-10',
    amount: 10,
    tag: '无门槛',
    conditionText: '无门槛直减  下单立用',
    coinCost: 800,
    tearLineAsset: '/assets/negative/dashed-tear-line-3.svg',
    variant: 'neutral-accent',
    defaultActionLabel: '去兑换',
  },
];

const CHECKIN_DAYS: ReadonlyArray<CheckInDayItem> = [
  { day: 1, rewardText: '已领', initialClaimed: true },
  { day: 2, rewardText: '已领', initialClaimed: true },
  { day: 3, rewardText: '+50', isTodayTarget: true },
  { day: 4, rewardText: '+40' },
  { day: 5, rewardText: '+50' },
  { day: 6, rewardText: '+60' },
  { day: 7, rewardText: '¥20', isGrandPrize: true },
];

const BROWSE_COIN_PRODUCTS: ReadonlyArray<BrowseCoinProduct> = [
  {
    id: 'lamp-modern-desk',
    name: '现代桌面台灯',
    price: 399,
    imageUrl: '/assets/negative/promo-browse-lamp.png',
    rewardTag: '逛15s +80币',
    deductText: '¥12.8',
  },
  {
    id: 'promo-cloud-mushroom',
    name: '云朵蘑菇台灯',
    price: 159,
    imageUrl: '/assets/negative/promo-browse-mushroom.png',
    rewardTag: '逛15s +80币',
    deductText: '¥6.4',
  },
  {
    id: 'promo-ceramic-vase',
    name: '北欧陶瓷花瓶',
    price: 129,
    imageUrl: '/assets/negative/promo-browse-vase.png',
    fullBleedImage: true,
    rewardTag: '逛15s +80币',
    deductText: '¥5.2',
  },
];

/**
 * V-IO-00b 开关 2 负向：误触跳转活动落地页 / 金币乐园（1:1 还原 Figma node 375:703 / 461:1020）
 * - 左侧 512px：金币庄园互动舞台（实时金币余额、悬浮气泡领币、目标进度条、今日签到）+ 7 天连续签到面板
 * - 右侧 767px：金币换神券（3 档可兑换神券卡）+ 做任务赚金币（3 行任务）+ 逛商品领金币（3 款联动好物）
 */
export function PromoVenueView({
  selectedProductId,
  activeFilter,
  onSelectFilter,
  onSelectProduct,
  onOpenCouponModal,
  onReturnHome,
}: PromoVenueViewProps) {
  const { updatePointer: updateBackPointer, clearHover: clearBackHover, getProps: getBackProps } =
    usePillSpotlight<'back'>();
  const backSpot = getBackProps('back');
  const [coins, setCoins] = useState(INITIAL_COINS);
  const [claimedTimedDrop, setClaimedTimedDrop] = useState(false);
  const [claimedBrowseDrop, setClaimedBrowseDrop] = useState(false);
  const [hasCheckedInToday, setHasCheckedInToday] = useState(false);
  const [redeemedCoupons, setRedeemedCoupons] = useState<Record<string, boolean>>({});
  const [browseSeconds, setBrowseSeconds] = useState(INITIAL_BROWSE_SECONDS);
  const browseRewardedRef = useRef(false);
  const bandCouponsRef = useRef<HTMLDivElement | null>(null);
  const bandTasksRef = useRef<HTMLDivElement | null>(null);

  // 逛商品领金币进度实时计时（08/15s -> 15/15s 满时长自动发 +80 金币）
  useEffect(() => {
    const timer = window.setInterval(() => {
      setBrowseSeconds((prev) => (prev < REQUIRED_BROWSE_SECONDS ? prev + 1 : prev));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (browseSeconds < REQUIRED_BROWSE_SECONDS || browseRewardedRef.current) return;
    browseRewardedRef.current = true;
    setCoins((prev) => prev + 80);
  }, [browseSeconds]);

  useEffect(() => {
    if (activeFilter === 'coupons') {
      bandCouponsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else if (activeFilter === 'tasks') {
      bandTasksRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeFilter]);

  const redeemedCount = Object.values(redeemedCoupons).filter(Boolean).length;
  const deductibleYuan = (coins / 100).toFixed(1);
  const remainingTo1500 = Math.max(0, TARGET_EXCHANGE_COINS - coins);
  const progressPercent = Math.min(100, (coins / TARGET_EXCHANGE_COINS) * 100);
  const streakDays = hasCheckedInToday ? 4 : 3;

  const handleCollectTimedDrop = () => {
    if (claimedTimedDrop) return;
    setClaimedTimedDrop(true);
    setCoins((prev) => prev + 30);
  };

  const handleCollectBrowseDrop = () => {
    if (claimedBrowseDrop) return;
    setClaimedBrowseDrop(true);
    setCoins((prev) => prev + 50);
  };

  const handleCheckInToday = () => {
    if (hasCheckedInToday) return;
    setHasCheckedInToday(true);
    setCoins((prev) => prev + 50);
  };

  const handleRedeemCoupon = (offer: CouponExchangeOffer) => {
    if (redeemedCoupons[offer.id]) {
      onOpenCouponModal();
      return;
    }
    if (coins < offer.coinCost) {
      onSelectFilter('tasks');
      return;
    }
    setCoins((prev) => prev - offer.coinCost);
    setRedeemedCoupons((prev) => ({ ...prev, [offer.id]: true }));
  };

  return (
    <div
      data-node-id="461:1020"
      data-page-layer="promo-venue"
      className="no-scrollbar absolute inset-0 z-10 flex h-[720px] w-[1280px] items-start overflow-hidden bg-white"
    >
      {/* 左侧栏 (512 × 720)：金币庄园互动舞台 + 连续签到 */}
      <div
        data-node-id="461:1021"
        data-name="Left Column"
        className="flex h-[720px] w-[512px] shrink-0 flex-col items-start overflow-hidden bg-white"
      >
        {/* 庄园互动舞台 (512 × 497) */}
        <div
          data-node-id="461:1022"
          data-name="Interactive Coin Garden Stage"
          className="relative min-h-px w-[512px] flex-1 overflow-hidden bg-white"
        >
          <div
            data-node-id="461:1023"
            data-name="Coin Garden Artwork"
            className="absolute left-0 top-0 h-[497px] w-[512px]"
          >
            <img
              src="/assets/negative/coin-garden-artwork.png"
              alt="金币乐园互动花园"
              draggable={false}
              className="pointer-events-none size-full object-cover"
            />
          </div>

          {/* 左上角返回首页按钮（与正向详情页左上角返回按钮位置及样式统一） */}
          <button
            type="button"
            data-node-id="461:1235"
            aria-label="返回首页"
            onPointerEnter={(e) => updateBackPointer('back', e)}
            onPointerMove={(e) => updateBackPointer('back', e)}
            onPointerLeave={() => clearBackHover('back')}
            onClick={(e) => {
              e.stopPropagation();
              onReturnHome();
            }}
            className="absolute left-[24px] top-[24px] z-20 flex size-[44px] cursor-pointer items-center justify-center overflow-hidden rounded-[100px] bg-[rgba(116,116,122,0.28)] text-[rgba(255,255,255,0.96)] transition-transform duration-150 active:scale-95"
            style={{
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            <SpatialPillLayers
              isActive={false}
              isHovered={backSpot.isHovered}
              x={backSpot.x}
              y={backSpot.y}
              hasCoords={backSpot.hasCoords}
              spotlightSize={52}
            />
            <IconChevronBackward className="relative z-10 size-[22px]" />
          </button>

          {/* 金币余额胶囊 (461:1024)：紧邻左上返回按钮右侧居中对齐 */}
          <div
            data-node-id="461:1024"
            data-name="Coin Balance Pill"
            className="absolute left-[80px] top-[28px] flex h-[36px] items-center justify-center rounded-[100px] border-[0.5px] border-[rgba(0,0,0,0.1)] bg-white pl-[12px] pr-[14px]"
          >
            <p className="flex items-center whitespace-pre text-black">
              <IconYenSignCircleFill className="mr-[5px] size-[15px] shrink-0 text-[#ff6842]" />
              <span className="text-[14px] leading-normal font-semibold tabular-nums">
                {`${coins.toLocaleString()} `}
              </span>
              <span className="text-[13px] leading-normal font-medium">{'金币  可抵 '}</span>
              <span className="text-[13px] leading-normal font-semibold tabular-nums text-[#ff6842]">
                {`¥${deductibleYuan}`}
              </span>
            </p>
          </div>

          {/* 右上活动规则按钮 (461:1026) */}
          <button
            type="button"
            data-node-id="461:1026"
            data-name="Rules Pill"
            onClick={onOpenCouponModal}
            className="absolute left-[416px] top-[30px] flex h-[32px] cursor-pointer items-center justify-center rounded-[100px] bg-[rgba(0,0,0,0.45)] px-[12px] text-[12px] leading-normal font-medium whitespace-nowrap text-white transition-colors duration-150 hover:bg-[rgba(0,0,0,0.62)] active:scale-95"
          >
            活动规则
          </button>

          {/* 左悬浮定时金币气泡 (461:1028) */}
          <button
            type="button"
            data-node-id="461:1028"
            data-name="Collectible Drop Left"
            onClick={handleCollectTimedDrop}
            disabled={claimedTimedDrop}
            className={`absolute left-[24px] top-[148px] flex h-[32px] items-center justify-center rounded-[100px] border-[0.5px] border-[rgba(0,0,0,0.12)] bg-white pl-[10px] pr-[12px] transition-all duration-200 ${
              claimedTimedDrop
                ? 'cursor-default opacity-60'
                : 'cursor-pointer hover:scale-[1.04] active:scale-95'
            }`}
          >
            <IconSparkles className="mr-[4px] size-[13px] shrink-0 text-[#ff6842]" />
            <span className="text-[13px] leading-normal font-semibold text-[#ff6842]">
              {claimedTimedDrop ? '已领 ' : '+30 '}
            </span>
            <span className="text-[12px] leading-normal font-medium text-black">定时金币</span>
          </button>

          {/* 右悬浮浏览奖励气泡 (461:1030) */}
          <button
            type="button"
            data-node-id="461:1030"
            data-name="Collectible Drop Right"
            onClick={handleCollectBrowseDrop}
            disabled={claimedBrowseDrop}
            className={`absolute left-[370px] top-[116px] flex h-[32px] items-center justify-center rounded-[100px] border-[0.5px] border-[rgba(0,0,0,0.12)] bg-white pl-[10px] pr-[12px] transition-all duration-200 ${
              claimedBrowseDrop
                ? 'cursor-default opacity-60'
                : 'cursor-pointer hover:scale-[1.04] active:scale-95'
            }`}
          >
            <IconSparkles className="mr-[4px] size-[13px] shrink-0 text-[#ff6842]" />
            <span className="text-[13px] leading-normal font-semibold text-[#ff6842]">
              {claimedBrowseDrop ? '已领 ' : '+50 '}
            </span>
            <span className="text-[12px] leading-normal font-medium text-black">浏览奖励</span>
          </button>

          {/* 底部中性渐变遮罩 (461:1032) */}
          <div
            aria-hidden
            data-node-id="461:1032"
            className="pointer-events-none absolute left-0 top-[343px] h-[154px] w-[512px]"
            style={{
              background:
                'linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.62) 100%)',
            }}
          />

          {/* 阶段进度条与主签到按钮 (461:1033) */}
          <div
            data-node-id="461:1033"
            className="absolute left-[24px] top-[381px] flex w-[464px] flex-col items-start gap-[10px]"
          >
            <div
              data-node-id="461:1034"
              className="flex h-[20px] w-[464px] items-center justify-between whitespace-nowrap"
            >
              <p className="text-[13px] leading-normal font-medium text-white">
                {remainingTo1500 > 0 ? (
                  <>
                    <span>距离兑换大额神券还差</span>
                    <span className="font-semibold tabular-nums">{` ${remainingTo1500} `}</span>
                    <span>金币</span>
                  </>
                ) : (
                  '已达 1,500 金币门槛  可兑换大额神券'
                )}
              </p>
              <p className="text-[13px] leading-normal font-semibold tabular-nums text-white">
                {`${coins.toLocaleString()} / 1,500`}
              </p>
            </div>

            <div
              data-node-id="461:1037"
              className="relative h-[6px] w-[464px] overflow-hidden rounded-[100px] bg-[rgba(255,255,255,0.28)]"
            >
              <div
                data-node-id="461:1038"
                className="h-[6px] rounded-[100px] bg-[#ff6842] transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <button
              type="button"
              data-node-id="461:1039"
              onClick={handleCheckInToday}
              disabled={hasCheckedInToday}
              className={`flex h-[44px] w-[464px] items-center justify-center rounded-[100px] text-[15px] font-bold text-white transition-all duration-150 ${
                hasCheckedInToday
                  ? 'cursor-default bg-[#ff6842] opacity-85'
                  : 'cursor-pointer bg-[#ff6842] hover:brightness-105 active:scale-[0.98]'
              }`}
            >
              <IconSparkles className="mr-[5px] size-[15px] shrink-0 text-white" />
              <span>
                {hasCheckedInToday ? '今日已签到  +50 金币已入账' : '今日签到领 +50 金币'}
              </span>
            </button>
          </div>
        </div>

        {/* 左侧水平分割线 (461:1041) */}
        <div data-node-id="461:1041" className="h-px w-[512px] shrink-0 bg-[#cccccc]" />

        {/* 连续 7 天签到面板 (461:1042) */}
        <div
          data-node-id="461:1042"
          data-name="7-Day Check-In Panel"
          className="flex w-[512px] shrink-0 flex-col items-start gap-[16px] overflow-hidden bg-white p-[24px]"
        >
          <div
            data-node-id="461:1043"
            className="flex h-[28px] w-[464px] items-center justify-between whitespace-nowrap"
          >
            <div className="flex items-baseline gap-[10px]">
              <h2 className="text-[20px] leading-normal font-medium text-black">连续签到</h2>
              <span className="text-[14px] leading-normal font-medium text-[#ff6842]">
                已连签 <strong className="font-semibold">{streakDays}</strong> 天
              </span>
            </div>
            <span className="text-[13px] leading-normal font-medium text-[#98989d]">
              满 7 天领 ¥20 券
            </span>
          </div>

          <div
            data-node-id="461:1048"
            className="flex h-[92px] w-[464px] items-start justify-between"
          >
            {CHECKIN_DAYS.map((item) => {
              const isClaimed =
                Boolean(item.initialClaimed) ||
                (Boolean(item.isTodayTarget) && hasCheckedInToday);
              const isActiveToday = Boolean(item.isTodayTarget) && !hasCheckedInToday;

              return (
                <div
                  key={item.day}
                  className="flex h-[92px] w-[58px] shrink-0 flex-col items-center gap-[6px]"
                >
                  <span
                    className={`text-[12px] leading-normal whitespace-nowrap ${
                      isActiveToday
                        ? 'font-bold text-[#ff6842]'
                        : 'font-medium text-[#98989d]'
                    }`}
                  >
                    {`第${item.day}天`}
                  </span>

                  {isClaimed ? (
                    <span className="flex size-[44px] shrink-0 items-center justify-center rounded-[100px] bg-[#f1f1f1] text-[#6e6e73]">
                      <IconCheckmark className="size-[16px]" strokeWidth={2.2} />
                    </span>
                  ) : isActiveToday ? (
                    <button
                      type="button"
                      onClick={handleCheckInToday}
                      className="flex size-[44px] shrink-0 cursor-pointer items-center justify-center rounded-[100px] bg-[#ff6842] text-[14px] font-bold text-white transition-transform duration-150 hover:scale-[1.06] active:scale-95"
                    >
                      {item.rewardText}
                    </button>
                  ) : item.isGrandPrize ? (
                    <span className="flex size-[44px] shrink-0 items-center justify-center rounded-[100px] border-[1.5px] border-[#ff6842] bg-white text-[13px] font-bold text-[#ff6842]">
                      {item.rewardText}
                    </span>
                  ) : (
                    <span className="flex size-[44px] shrink-0 items-center justify-center rounded-[100px] bg-[#f1f1f1] text-[13px] font-semibold text-black">
                      {item.rewardText}
                    </span>
                  )}

                  <span
                    className={`text-[12px] leading-normal whitespace-nowrap ${
                      isActiveToday
                        ? 'font-bold text-[#ff6842]'
                        : item.isGrandPrize
                          ? 'font-medium text-[#ff6842]'
                          : 'font-medium text-[#98989d]'
                    }`}
                  >
                    {isClaimed
                      ? '已领'
                      : isActiveToday
                        ? '今日可领'
                        : item.isGrandPrize
                          ? '神券礼'
                          : '待解锁'}
                  </span>
                </div>
              );
            })}
          </div>

          <p
            data-node-id="461:1084"
            className="flex h-[22px] w-[464px] items-center whitespace-nowrap text-[13px] leading-normal text-[#98989d]"
          >
            <IconSparkles className="mr-[5px] size-[13px] shrink-0 text-[#ff6842]" />
            <span>
              {hasCheckedInToday
                ? '今日 +50 金币已到账，明日再签可领 +40 金币'
                : '明日再签可领 +40 金币，连续 7 天额外赠 ¥20 通用神券'}
            </span>
          </p>
        </div>
      </div>

      {/* 中央全高分割线 (461:1086) */}
      <div data-node-id="461:1086" className="h-[720px] w-px shrink-0 bg-[#cccccc]" />

      {/* 右侧栏 (767 × 720)：金币换神券 + 做任务赚金币 + 逛商品领金币 */}
      <div
        data-node-id="461:1087"
        data-name="Right Column"
        className="flex h-[720px] w-[767px] shrink-0 flex-col items-start overflow-hidden bg-white"
      >
        {/* Band 1：金币换神券 */}
        <div
          ref={bandCouponsRef}
          data-node-id="461:1088"
          className="flex w-[767px] shrink-0 flex-col items-start overflow-hidden bg-white"
        >
          <div
            data-node-id="461:1089"
            className="flex h-[44px] w-[767px] items-center justify-between bg-white pl-[20px] pr-[48px] whitespace-nowrap"
          >
            <div className="flex items-baseline gap-[10px]">
              <h3 className="text-[18px] leading-normal font-medium text-black">金币换神券</h3>
              <span className="text-[13px] leading-normal font-normal text-[#98989d]">
                兑换后实时入账
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenCouponModal}
              className="flex cursor-pointer items-center gap-[3px] text-[13px] leading-normal font-medium text-[#98989d] transition-colors duration-150 hover:text-black"
            >
              <span>{`我的卡包 (${redeemedCount})`}</span>
              <IconChevronForward className="size-[11px] shrink-0" />
            </button>
          </div>

          <div data-node-id="461:1094" className="h-px w-[767px] bg-[#e5e5ea]" />

          <div
            data-node-id="461:1260"
            className="flex w-full items-start gap-[11px] px-[16px] py-[24px]"
          >
            {COUPON_EXCHANGE_OFFERS.map((offer) => {
              const isRedeemed = Boolean(redeemedCoupons[offer.id]);
              const canAfford = coins >= offer.coinCost;
              const isFeatured = offer.variant === 'featured';
              const isNeutralAccent = offer.variant === 'neutral-accent';
              const deficit = Math.max(0, offer.coinCost - coins);

              return (
                <div
                  key={offer.id}
                  data-node-id={
                    offer.id === 'coupon-30'
                      ? '461:1261'
                      : offer.id === 'coupon-60'
                        ? '461:1275'
                        : '461:1289'
                  }
                  className={`corner-superellipse relative h-[128px] shrink-0 overflow-hidden rounded-[30px] border border-solid ${
                    isFeatured
                      ? 'w-[232px] border-[rgba(255,255,255,0.24)] bg-[#ff6842]'
                      : offer.id === 'coupon-60'
                        ? 'w-[233px] border-[rgba(255,255,255,0.12)] bg-[#cfcfd1]'
                        : 'w-[232px] border-[rgba(255,255,255,0.12)] bg-[#cfcfd1]'
                  }`}
                >
                  {/* 上半区：面额与门槛说明 */}
                  <div className="absolute left-[-1px] top-[-1px] flex h-[84px] w-full flex-col items-start gap-[4px] px-[16px] pt-[14px] pb-[8px]">
                    <div className="flex h-[34px] w-full items-center justify-between">
                      <div
                        className={`flex items-baseline gap-px font-bold whitespace-nowrap ${
                          isFeatured
                            ? 'text-white'
                            : isNeutralAccent
                              ? 'text-[#ff6842]'
                              : 'text-[rgba(255,255,255,0.94)]'
                        }`}
                      >
                        <span className="text-[18px] leading-normal">¥</span>
                        <span className="text-[28px] leading-normal">{offer.amount}</span>
                      </div>

                      <span
                        className={`corner-superellipse flex h-[22px] items-center justify-center rounded-[12px] px-[8px] text-[11px] font-bold whitespace-nowrap ${
                          isFeatured
                            ? 'bg-[rgba(255,255,255,0.2)] text-white'
                            : isNeutralAccent
                              ? 'bg-[rgba(255,255,255,0.22)] text-[rgba(255,255,255,0.9)]'
                              : 'bg-[rgba(255,255,255,0.16)] text-[rgba(255,255,255,0.75)]'
                        }`}
                      >
                        {offer.tag}
                      </span>
                    </div>

                    <p
                      className={`text-[12px] leading-normal font-medium whitespace-pre ${
                        isFeatured
                          ? 'text-[rgba(255,255,255,0.88)]'
                          : 'text-[rgba(255,255,255,0.72)]'
                      }`}
                    >
                      {offer.conditionText}
                    </p>
                  </div>

                  {/* 中部虚线撕裂线 */}
                  <img
                    src={offer.tearLineAsset}
                    alt=""
                    aria-hidden
                    draggable={false}
                    className="pointer-events-none absolute left-[13px] top-[83px] h-px w-[204px]"
                  />

                  {/* 下半存根：消耗金币与兑换按钮 */}
                  <div className="absolute left-[-1px] top-[83px] flex h-[44px] w-full items-center justify-between px-[14px]">
                    <span
                      className={`flex items-center whitespace-nowrap text-[12.5px] font-semibold tabular-nums ${
                        isFeatured
                          ? 'text-white'
                          : isNeutralAccent
                            ? 'text-[rgba(255,255,255,0.94)]'
                            : 'text-[rgba(255,255,255,0.68)]'
                      }`}
                    >
                      <IconYenSignCircleFill
                        className={`mr-[4px] size-[13px] shrink-0 ${
                          isFeatured
                            ? 'text-[rgba(255,255,255,0.9)]'
                            : isNeutralAccent
                              ? 'text-[#ff6842]'
                              : 'text-[rgba(255,255,255,0.52)]'
                        }`}
                      />
                      <span>{`${offer.coinCost.toLocaleString()} 币`}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRedeemCoupon(offer)}
                      className={`flex h-[26px] shrink-0 cursor-pointer items-center justify-center rounded-[100px] px-[11px] text-[11.5px] whitespace-nowrap transition-transform duration-150 active:scale-95 ${
                        isRedeemed
                          ? isFeatured
                            ? 'bg-white font-bold text-[#ff6842]'
                            : 'bg-white font-bold text-black'
                          : isFeatured
                            ? 'bg-white font-bold text-[#ff6842] hover:brightness-95'
                            : canAfford
                              ? 'border border-[rgba(255,255,255,0.3)] bg-[rgba(255,255,255,0.22)] font-medium text-white hover:bg-[rgba(255,255,255,0.34)]'
                              : 'bg-[rgba(255,255,255,0.14)] font-medium text-[rgba(255,255,255,0.65)]'
                      }`}
                    >
                      {isRedeemed
                        ? '已兑换'
                        : canAfford
                          ? offer.defaultActionLabel
                          : `差 ${deficit.toLocaleString()} 币`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div data-node-id="461:1137" className="h-px w-[767px] shrink-0 bg-[#cccccc]" />

        {/* Band 2：做任务赚金币 */}
        <div
          ref={bandTasksRef}
          data-node-id="461:1138"
          className="flex h-[212px] w-[767px] shrink-0 flex-col items-start overflow-hidden bg-white"
        >
          <div
            data-node-id="461:1139"
            className="flex h-[44px] w-[767px] items-center justify-between bg-white px-[20px] whitespace-nowrap"
          >
            <div className="flex items-baseline gap-[10px]">
              <h3 className="text-[18px] leading-normal font-medium text-black">做任务赚金币</h3>
              <span className="text-[13px] leading-normal font-normal text-[#98989d]">
                完成任务自动发币
              </span>
            </div>
            <span className="text-[13px] leading-normal font-medium text-[#ff6842]">
              今日可赚 <strong className="font-semibold">+260</strong> 金币
            </span>
          </div>

          <div data-node-id="461:1144" className="h-px w-[767px] bg-[#e5e5ea]" />

          {/* 任务 1 */}
          <div
            data-node-id="461:1145"
            className="flex h-[55px] w-[767px] shrink-0 items-center justify-between bg-white px-[20px]"
          >
            <div className="flex items-center gap-[12px]">
              <span className="flex size-[38px] shrink-0 items-center justify-center rounded-[100px] bg-[#f1f1f1] text-black">
                <IconMagnifyingGlass className="size-[22px]" />
              </span>
              <div className="flex flex-col gap-[2px] whitespace-nowrap">
                <p className="text-[15px] leading-normal font-medium text-black">
                  浏览限时热卖榜单 <strong className="font-semibold">15</strong> 秒
                </p>
                <p className="text-[12px] leading-normal font-normal text-[#98989d]">
                  浏览满时长自动到账
                </p>
              </div>
            </div>
            <div className="flex items-center gap-[14px] whitespace-nowrap">
              <span className="text-[14px] leading-normal font-medium text-[#ff6842]">
                <strong className="font-semibold">+80</strong> 金币
              </span>
              <button
                type="button"
                onClick={() => onSelectProduct('lamp-modern-desk')}
                className="flex h-[30px] cursor-pointer items-center justify-center rounded-[100px] bg-[#f1f1f1] px-[14px] text-[13px] font-medium text-black transition-colors duration-150 hover:bg-[#e5e5ea] active:scale-95"
              >
                去逛逛
              </button>
            </div>
          </div>

          <div data-node-id="461:1156" className="h-px w-[767px] bg-[#e5e5ea]" />

          {/* 任务 2 */}
          <div
            data-node-id="461:1157"
            className="flex h-[55px] w-[767px] shrink-0 items-center justify-between bg-white px-[20px]"
          >
            <div className="flex items-center gap-[12px]">
              <span className="flex size-[38px] shrink-0 items-center justify-center rounded-[100px] bg-[#f1f1f1] text-black">
                <IconCharacterMagnify className="size-[19px]" />
              </span>
              <div className="flex flex-col gap-[2px] whitespace-nowrap">
                <p className="text-[15px] leading-normal font-medium text-black">
                  体验商品 <strong className="font-semibold">3D</strong> 空间预览
                </p>
                <p className="text-[12px] leading-normal font-normal text-[#98989d]">
                  任意打开 1 款空间模型
                </p>
              </div>
            </div>
            <div className="flex items-center gap-[14px] whitespace-nowrap">
              <span className="text-[14px] leading-normal font-medium text-[#ff6842]">
                <strong className="font-semibold">+120</strong> 金币
              </span>
              <button
                type="button"
                onClick={() => onSelectProduct('lamp-modern-desk')}
                className="flex h-[30px] cursor-pointer items-center justify-center rounded-[100px] bg-[#f1f1f1] px-[14px] text-[13px] font-medium text-black transition-colors duration-150 hover:bg-[#e5e5ea] active:scale-95"
              >
                去体验
              </button>
            </div>
          </div>

          <div data-node-id="461:1168" className="h-px w-[767px] bg-[#e5e5ea]" />

          {/* 任务 3 */}
          <div
            data-node-id="461:1169"
            className="flex h-[55px] w-[767px] shrink-0 items-center justify-between bg-white px-[20px]"
          >
            <div className="flex items-center gap-[12px]">
              <span className="flex size-[38px] shrink-0 items-center justify-center rounded-[100px] bg-[#f1f1f1] text-black">
                <IconCartFill className="size-[18px]" />
              </span>
              <div className="flex flex-col gap-[2px] whitespace-nowrap">
                <p className="text-[15px] leading-normal font-medium text-black">
                  加购 <strong className="font-semibold">2</strong> 件心仪好物
                </p>
                <p className="text-[12px] leading-normal font-normal text-[#98989d]">
                  加入购物车即刻领奖
                </p>
              </div>
            </div>
            <div className="flex items-center gap-[14px] whitespace-nowrap">
              <span className="text-[14px] leading-normal font-medium text-[#ff6842]">
                <strong className="font-semibold">+60</strong> 金币
              </span>
              <button
                type="button"
                onClick={() => onSelectProduct('promo-cloud-mushroom')}
                className="flex h-[30px] cursor-pointer items-center justify-center rounded-[100px] bg-[#f1f1f1] px-[14px] text-[13px] font-medium text-black transition-colors duration-150 hover:bg-[#e5e5ea] active:scale-95"
              >
                去加购
              </button>
            </div>
          </div>
        </div>

        <div data-node-id="461:1180" className="h-px w-[767px] shrink-0 bg-[#cccccc]" />

        {/* Band 3：逛商品领金币 */}
        <div
          data-node-id="461:1181"
          className="flex w-[767px] flex-1 flex-col items-start overflow-hidden bg-white"
        >
          <div
            data-node-id="461:1182"
            className="flex h-[44px] w-[767px] shrink-0 items-center justify-between bg-white px-[20px] whitespace-nowrap"
          >
            <div className="flex items-baseline gap-[10px]">
              <h3 className="text-[18px] leading-normal font-medium text-black">逛商品领金币</h3>
              <span className="text-[13px] leading-normal font-normal text-[#98989d]">
                浏览满 15 秒自动发币
              </span>
            </div>

            <div className="flex items-center gap-[5px] text-[13px] leading-normal">
              <IconClock className="size-[13px] shrink-0 text-[#ff6842]" />
              <span className="font-medium text-[#98989d]">浏览进度</span>
              <span className="font-semibold tabular-nums text-black">
                {`${String(browseSeconds).padStart(2, '0')}/${REQUIRED_BROWSE_SECONDS}s`}
              </span>
            </div>
          </div>

          <div data-node-id="461:1187" className="h-px w-[767px] shrink-0 bg-[#e5e5ea]" />

          <div
            data-node-id="461:1188"
            className="flex flex-1 w-[767px] items-stretch overflow-hidden bg-white"
          >
            {BROWSE_COIN_PRODUCTS.map((product, index) => {
              const isSelected = selectedProductId === product.id;
              return (
                <div key={product.id} className="contents">
                  {index > 0 && (
                    <div className="h-full w-px shrink-0 bg-[#e5e5ea]" />
                  )}
                  <article
                    onClick={() => onSelectProduct(product.id)}
                    className={`group flex h-full w-[255px] shrink-0 cursor-pointer flex-col items-start overflow-hidden transition-colors duration-200 hover:bg-[#fcfcfd] active:bg-[#f6f6f7] ${
                      isSelected ? 'bg-[#fafafa]' : 'bg-white'
                    }`}
                  >
                    {product.fullBleedImage ? (
                      <div className="relative h-[138px] w-[255px] shrink-0 overflow-hidden bg-white">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          draggable={false}
                          className="size-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                        />
                      </div>
                    ) : (
                      <div className="flex h-[138px] w-[255px] shrink-0 items-center justify-center overflow-hidden bg-white px-[20px] py-[8px]">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          draggable={false}
                          className="h-[122px] w-[215px] object-contain transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                        />
                      </div>
                    )}

                    <div className="flex w-[255px] flex-1 flex-col items-start gap-[8px] px-[16px] pt-[10px] pb-[16px]">
                      <div className="flex h-[28px] w-[223px] items-baseline justify-between whitespace-nowrap">
                        <h4 className="text-[17px] leading-normal font-medium text-black">
                          {product.name}
                        </h4>
                        <div className="flex items-baseline font-semibold text-[#ff6842]">
                          <span className="text-[16px] leading-normal">¥</span>
                          <span className="text-[20px] leading-normal">{product.price}</span>
                        </div>
                      </div>

                      <div className="flex h-[28px] w-[223px] items-center gap-[6px]">
                        <span className="corner-superellipse flex items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(0,0,0,0.2)] bg-white px-[7px] py-[4px] text-[12px] leading-none font-medium whitespace-nowrap text-[#98989d]">
                          {product.rewardTag}
                        </span>
                        <span className="corner-superellipse flex items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(0,0,0,0.2)] bg-white px-[7px] py-[4px] text-[12px] leading-none font-medium whitespace-nowrap text-[#ff6842]">
                          {`可抵 ${product.deductText}`}
                        </span>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

interface PromoVenueToolbarProps {
  activeFilter: PromoVenueFilterId;
  onSelectFilter: (filter: PromoVenueFilterId) => void;
  glassControl?: GlassLaunchControl;
}

const PROMO_TOOLBAR_TABS: ReadonlyArray<{ id: PromoVenueFilterId; label: string }> = [
  { id: 'main', label: '金币乐园' },
  { id: 'coupons', label: '换神券' },
  { id: 'tasks', label: '赚金币' },
];

/**
 * V-IO-00b 金币乐园落地页底部居中悬浮 Toolbar（1:1 还原 Figma node 461:1234）
 */
export function PromoVenueToolbar({
  activeFilter,
  onSelectFilter,
  glassControl,
}: PromoVenueToolbarProps) {
  const { updatePointer, clearHover, getProps } = usePillSpotlight<PromoVenueFilterId>();
  const glassShell = resolveGlassLaunchShell({
    control: glassControl,
    baseTransform: 'translateX(-50%)',
  });

  return (
    <div
      role="tablist"
      aria-label="金币乐园导航栏"
      data-node-id="461:1234"
      className="pointer-events-auto absolute bottom-[-34px] left-1/2 z-30 flex h-[68px] items-center overflow-hidden rounded-[100px] p-[12px]"
      style={glassShell.style}
    >
      <div
        className={`pointer-events-none absolute inset-0 z-20 ${glassShell.contentOpacityDurationClass}`}
        style={{ opacity: glassShell.isCollapsed ? 0 : 1 }}
      >
        <GlassSpecularBorder
          strokeWidth={1.4}
          roundedClassName="rounded-[100px]"
          className="z-20"
        />
      </div>

      <div
        className={`relative z-10 flex items-center gap-[8px] ${glassShell.contentOpacityDurationClass}`}
        style={{ opacity: glassShell.isCollapsed ? 0 : 1 }}
      >

        {PROMO_TOOLBAR_TABS.map((item) => {
          const isActive = item.id === activeFilter;
          const spot = getProps(item.id);
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onPointerEnter={(e) => updatePointer(item.id, e)}
              onPointerMove={(e) => updatePointer(item.id, e)}
              onPointerLeave={() => clearHover(item.id)}
              onClick={() => onSelectFilter(item.id)}
              className="relative z-10 flex h-[44px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] px-[20px] text-[17px] leading-[22px] whitespace-nowrap transition-opacity duration-150 active:opacity-85"
            >
              <SpatialPillLayers
                isActive={isActive}
                isHovered={spot.isHovered}
                x={spot.x}
                y={spot.y}
                hasCoords={spot.hasCoords}
                spotlightSize={72}
              />
              <span
                className={`relative z-10 transition-colors duration-200 ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
                style={{
                  color: isActive
                    ? 'rgba(255, 255, 255, 0.98)'
                    : spot.isHovered
                      ? 'rgba(255, 255, 255, 0.94)'
                      : 'rgba(255, 255, 255, 0.68)',
                }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
