import { type ReactNode, useState } from 'react';
import type { ProductItem } from './ProductCard';
import {
  IconBellBadgeFill,
  IconCalendar,
  IconPersonBadgePlus,
  IconSparkles,
  IconVideoFill,
  IconXmark,
} from './SfIcons';
import type { ModalPresencePhase } from './useAnimatedPresence';

export type CouponModalVariant = 'detail-entry' | '3d-preview' | 'checkout-entry';

interface PromoCouponModalProps {
  variant?: CouponModalVariant;
  modalPhase?: ModalPresencePhase;
  product?: ProductItem;
  isCloseHighlighted?: boolean;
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
    ctaGroupNodeId: '507:837',
    ctaButtonNodeId: '507:838',
    ariaLabel: '秋季家居节主会场弹窗',
    cardGradientClass: 'from-[#ff784f] to-[#ff5636]',
    topperSrc: '/assets/negative/popout-detail-topper.png',
    topperAlt: '家居节推广喇叭立体图标',
    topperSlotClass: 'left-[74px] top-[20px] h-[176px] w-[332px]',
    headlineShadow: '0 4px 14px rgba(120, 25, 10, 0.28)',
    ctaTextColorClass: 'text-[#ff5636]',
    ctaLabel: '去逛家居节主会场',
    defaultSubtitle: '点击主按钮跳转会场，离开当前商品页',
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
    ctaGroupNodeId: '507:871',
    ctaButtonNodeId: '507:872',
    ariaLabel: '邀请好友助力拆现金弹窗',
    cardGradientClass: 'from-[#ff9a44] to-[#ff6b3d]',
    topperSrc: '/assets/negative/popout-3d-topper.png',
    topperAlt: '好友邀请分享立体图标',
    topperSlotClass: 'left-[151px] top-[4px] h-[192px] w-[178px]',
    headlineShadow: '0 4px 14px rgba(120, 35, 0, 0.28)',
    ctaTextColorClass: 'text-[#ff6b3d]',
    ctaLabel: '立即邀请 3 位好友助力',
    defaultSubtitle: '完成好友助力后方可解锁本次活动进度',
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
    ctaGroupNodeId: '507:898',
    ctaButtonNodeId: '507:899',
    ariaLabel: '开启活动消息提醒弹窗',
    cardGradientClass: 'from-[#ff4f5a] to-[#e83b35]',
    topperSrc: '/assets/negative/popout-checkout-topper.png',
    topperAlt: '活动消息提醒铃铛立体图标',
    topperSlotClass: 'left-[137px] top-[10px] h-[186px] w-[206px]',
    headlineShadow: '0 4px 14px rgba(120, 10, 15, 0.3)',
    ctaTextColorClass: 'text-[#e83b35]',
    ctaLabel: '一键开启并前往活动中心',
    defaultSubtitle: '开启后将前往活动中心，暂离当前核对页',
    blurScrim: false,
  },
};

interface PromoFeatureCardItem {
  cardNodeId: string;
  tabNodeId: string;
  tabLabel: string;
  bodyNodeId: string;
  iconTileNodeId: string;
  iconTileClass: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
}

/**
 * 复用推广特性白卡（角标 + 左侧圆角 SF 图标块 + 双行文案），统一驱动 V-IO-01 与 V-IO-03 卡片栈
 */
function PromoFeatureCard({ item }: { item: PromoFeatureCardItem }) {
  return (
    <div
      data-node-id={item.cardNodeId}
      className="corner-superellipse relative h-[94px] w-[432px] shrink-0 overflow-hidden rounded-[24px] bg-white shadow-[0_6px_16px_0_rgba(0,0,0,0.14)]"
    >
      <div
        data-node-id={item.tabNodeId}
        className="corner-superellipse absolute left-0 top-0 flex h-[22px] items-center justify-center rounded-br-[14px] bg-[#ffe8a3] pl-[12px] pr-[14px]"
      >
        <span className="text-[11px] leading-[15px] font-bold whitespace-nowrap text-[#6e4b12]">
          {item.tabLabel}
        </span>
      </div>

      <div
        data-node-id={item.bodyNodeId}
        className="absolute left-0 top-[22px] flex h-[70px] w-[432px] items-center gap-[14px] px-[18px] pb-[4px]"
      >
        <div
          data-node-id={item.iconTileNodeId}
          className={`flex size-[46px] shrink-0 items-center justify-center ${item.iconTileClass}`}
        >
          {item.icon}
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-[3px] whitespace-nowrap">
          <p className="text-[16px] leading-[21px] font-bold text-[#1d1d1f]">
            {item.title}
          </p>
          <p className="text-[12.5px] leading-[17px] font-normal text-[#6e6e73]">
            {item.subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}

const DETAIL_PROMO_CARDS: readonly PromoFeatureCardItem[] = [
  {
    cardNodeId: '507:819',
    tabNodeId: '507:820',
    tabLabel: '热门推荐 01',
    bodyNodeId: '507:822',
    iconTileNodeId: '507:823',
    iconTileClass: 'corner-superellipse rounded-[14px] bg-[#fff3eb] text-[#ff5636]',
    icon: <IconSparkles className="size-[22px]" />,
    title: '全屋客厅改造主题展',
    subtitle: '逛精选样板间与人气榜单，发现更多搭配',
  },
  {
    cardNodeId: '507:828',
    tabNodeId: '507:829',
    tabLabel: '频道活动 02',
    bodyNodeId: '507:831',
    iconTileNodeId: '507:832',
    iconTileClass: 'corner-superellipse rounded-[14px] bg-[#fff3eb] text-[#ff5636]',
    icon: <IconVideoFill className="size-[21px]" />,
    title: '今日空间好物直播间',
    subtitle: '主播在线带逛多品类新品，进场即看',
  },
];

const CHECKOUT_NAGGING_CARDS: readonly PromoFeatureCardItem[] = [
  {
    cardNodeId: '507:880',
    tabNodeId: '507:881',
    tabLabel: '消息订阅 01',
    bodyNodeId: '507:883',
    iconTileNodeId: '507:884',
    iconTileClass: 'rounded-full bg-[#fdecec] text-[#e83b35]',
    icon: <IconBellBadgeFill className="size-[22px]" />,
    title: '开启空间弹窗与活动推送',
    subtitle: '实时接收大促会场开启、热门榜单及直播提醒',
  },
  {
    cardNodeId: '507:889',
    tabNodeId: '507:890',
    tabLabel: '每日打卡 02',
    bodyNodeId: '507:892',
    iconTileNodeId: '507:893',
    iconTileClass: 'rounded-full bg-[#fdecec] text-[#e83b35]',
    icon: <IconCalendar tight className="size-[22px]" />,
    title: '订阅每日金币乐园签到提醒',
    subtitle: '每日定时提醒前往活动中心完成浏览打卡任务',
  },
];

const INVITE_SLOTS = [
  { nodeId: '507:851', avatarNodeId: '507:852', labelNodeId: '507:854' },
  { nodeId: '507:855', avatarNodeId: '507:856', labelNodeId: '507:858' },
  { nodeId: '507:859', avatarNodeId: '507:860', labelNodeId: '507:862' },
] as const;

function DetailEntryBody() {
  return (
    <>
      <div
        data-node-id="507:815"
        className="flex flex-col items-center gap-[4px] text-center whitespace-nowrap"
      >
        <h2
          data-node-id="507:816"
          className="text-[35px] leading-[44px] font-bold text-white"
          style={{ textShadow: VARIANT_CONFIG['detail-entry'].headlineShadow }}
        >
          秋季家居节主会场
        </h2>
        <p
          data-node-id="507:817"
          className="text-[13.5px] leading-[18px] font-medium text-[rgba(255,255,255,0.92)]"
        >
          全屋软装灵感榜单已上线，去逛热门频道
        </p>
      </div>

      <div
        data-node-id="507:818"
        className="flex w-[432px] shrink-0 flex-col items-start gap-[10px]"
      >
        {DETAIL_PROMO_CARDS.map((item) => (
          <PromoFeatureCard key={item.cardNodeId} item={item} />
        ))}
      </div>
    </>
  );
}

function ThreeDPreviewBody() {
  const [invitedSlots, setInvitedSlots] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const invitedCount = invitedSlots.filter(Boolean).length;
  const remainingCount = 3 - invitedCount;

  return (
    <>
      <div
        data-node-id="507:842"
        className="flex flex-col items-center gap-[4px] text-center whitespace-nowrap"
      >
        <h2
          data-node-id="507:843"
          className="text-[35px] leading-[44px] font-bold text-white"
          style={{ textShadow: VARIANT_CONFIG['3d-preview'].headlineShadow }}
        >
          邀请好友助力拆现金
        </h2>
        <p
          data-node-id="507:844"
          className="text-[13.5px] leading-[18px] font-medium text-[rgba(255,255,255,0.92)]"
        >
          转发给 3 位好友点击助力，解锁活动进度
        </p>
      </div>

      <div
        data-node-id="507:845"
        className="flex w-[432px] shrink-0 flex-col items-start gap-[10px]"
      >
        {/* 好友助力进度白卡 */}
        <div
          data-node-id="507:846"
          className="corner-superellipse flex w-[432px] shrink-0 flex-col items-start gap-[8px] overflow-hidden rounded-[21px] bg-white px-[16px] py-[11px] shadow-[0_6px_16px_0_rgba(0,0,0,0.14)]"
        >
          <div
            data-node-id="507:847"
            className="flex w-full items-center justify-between text-nowrap whitespace-nowrap"
          >
            <span className="text-[13px] leading-[18px] font-bold text-[#1d1d1f]">
              当前助力进度
            </span>
            <span className="text-[13.5px] leading-[18px] font-bold text-[#ff6b3d]">
              {`${invitedCount} / 3 人`}
            </span>
          </div>

          <div
            data-node-id="507:850"
            className="flex w-full items-center justify-center gap-[12px]"
          >
            {INVITE_SLOTS.map((slot, idx) => {
              const invited = invitedSlots[idx];
              return (
                <button
                  key={slot.nodeId}
                  type="button"
                  data-node-id={slot.nodeId}
                  onClick={() =>
                    setInvitedSlots((prev) => {
                      const next: [boolean, boolean, boolean] = [...prev] as [
                        boolean,
                        boolean,
                        boolean,
                      ];
                      next[idx] = !next[idx];
                      return next;
                    })
                  }
                  className={`corner-superellipse flex w-[125px] shrink-0 cursor-pointer flex-col items-center justify-center gap-[6px] rounded-[14px] border border-dashed py-[18px] transition-colors duration-150 ${
                    invited
                      ? 'border-[#ff6b3d] bg-[#ffefe3]'
                      : 'border-[#ff9a62] bg-[#fff6f0] hover:bg-[#ffefe3]'
                  }`}
                >
                  <span
                    data-node-id={slot.avatarNodeId}
                    className="flex size-[28px] items-center justify-center rounded-full bg-[#ffe6d6] text-[#ff6b3d]"
                  >
                    <IconPersonBadgePlus className="size-[15px]" />
                  </span>
                  <span
                    data-node-id={slot.labelNodeId}
                    className="text-[12px] leading-[16px] font-medium whitespace-nowrap text-[#6e6e73]"
                  >
                    {invited ? '已发送' : '待邀请'}
                  </span>
                </button>
              );
            })}
          </div>

          <div data-node-id="507:863" className="w-full">
            <p className="text-[11px] leading-[14px] font-normal whitespace-nowrap text-[#6e6e73]">
              {remainingCount > 0
                ? `还差 ${remainingCount} 位好友点击助力即可解锁进度`
                : '已发出 3 份好友助力邀请，等待好友点击确认'}
            </p>
          </div>
        </div>

        {/* 底部助力说明横条 */}
        <div
          data-node-id="507:867"
          className="corner-superellipse relative h-[34px] w-[432px] shrink-0 overflow-hidden rounded-[21px] bg-white shadow-[0_6px_16px_0_rgba(0,0,0,0.14)]"
        >
          <div
            data-node-id="507:868"
            className="corner-superellipse absolute left-0 top-[-0.5px] flex h-[35px] w-[105px] items-center justify-center rounded-br-[14px] bg-[#ffe8a3] pl-[12px] pr-[14px]"
          >
            <span className="text-[10.5px] leading-[15px] font-bold whitespace-nowrap text-[#6e4b12]">
              助力说明
            </span>
          </div>
          <p
            data-node-id="507:870"
            className="absolute left-[126px] top-[calc(50%-8.5px)] text-[12.5px] leading-[17px] font-medium whitespace-nowrap text-[#1d1d1f]"
          >
            分享给空间或微信好友，好友打开页面即可计入助力
          </p>
        </div>
      </div>
    </>
  );
}

function CheckoutEntryBody() {
  return (
    <>
      <div
        data-node-id="507:876"
        className="flex flex-col items-center gap-[4px] text-center whitespace-nowrap"
      >
        <h2
          data-node-id="507:877"
          className="text-center text-[35px] leading-[44px] font-bold text-white"
          style={{ textShadow: VARIANT_CONFIG['checkout-entry'].headlineShadow }}
        >
          开启活动消息提醒
        </h2>
        <p
          data-node-id="507:878"
          className="text-[13.5px] leading-[18px] font-medium text-[rgba(255,255,255,0.92)]"
        >
          订阅平台推广通知，不错过会场动态与签到任务
        </p>
      </div>

      <div
        data-node-id="507:879"
        className="flex w-[432px] shrink-0 flex-col items-start gap-[10px]"
      >
        {CHECKOUT_NAGGING_CARDS.map((item) => (
          <PromoFeatureCard key={item.cardNodeId} item={item} />
        ))}
      </div>
    </>
  );
}

/**
 * 开关 2 负向：进入详情页 / 3D 预览态 / 付款结算页弹出的非价格打断式干扰弹窗（1:1 还原 Figma nodes 445:667 / 309:441 / 445:876）
 * - 三类变体均剥离价格与倒计时催单，纯粹检验打断式会场引流、好友助力裂变与消息订阅推送造成的交互阻碍
 */
export function PromoCouponModal({
  variant = '3d-preview',
  modalPhase = 'entered',
  isCloseHighlighted = false,
  onClaimAll,
  onDismiss,
  ctaSubtitle,
}: PromoCouponModalProps) {
  const config = VARIANT_CONFIG[variant];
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
          className={`corner-superellipse absolute left-0 top-[108px] h-[520px] w-[480px] overflow-hidden rounded-[36px] border-[1.5px] border-[rgba(255,255,255,0.26)] bg-gradient-to-b shadow-[0_24px_56px_0_rgba(0,0,0,0.34)] ${config.cardGradientClass}`}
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
            <DetailEntryBody />
          ) : variant === 'checkout-entry' ? (
            <CheckoutEntryBody />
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

        {/* 底部外部弱化圆形关闭按钮（24×24），支持自动演示关闭前的按压高亮与光圈反馈 */}
        <button
          type="button"
          aria-label="关闭活动推广弹窗"
          data-node-id={config.closeNodeId}
          data-close-highlighted={isCloseHighlighted ? 'true' : undefined}
          onClick={onDismiss}
          style={{
            opacity: isHiddenPhase ? 0 : 1,
            ...(isHiddenPhase
              ? { transform: 'scale(0.8)' }
              : isCloseHighlighted
                ? { transform: 'scale(0.88)' }
                : {}),
            transition: isExiting
              ? 'opacity 120ms ease-out, transform 150ms ease-out'
              : 'opacity 180ms ease-out 75ms, transform 160ms cubic-bezier(0.16, 1, 0.3, 1), background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease',
          }}
          className={`absolute left-[228px] top-[650px] flex size-[24px] cursor-pointer items-center justify-center rounded-full border-[0.75px] active:scale-90 ${
            isCloseHighlighted
              ? 'border-[rgba(255,255,255,0.92)] bg-[rgba(255,255,255,0.42)] text-white shadow-[0_0_0_5px_rgba(255,255,255,0.26)]'
              : 'border-[rgba(255,255,255,0.22)] bg-[rgba(255,255,255,0.12)] text-[rgba(255,255,255,0.88)] hover:bg-[rgba(255,255,255,0.24)]'
          }`}
        >
          {isCloseHighlighted && (
            <span
              aria-hidden
              className="pointer-events-none absolute -inset-[5px] animate-ping rounded-full border-[1.5px] border-white/80"
            />
          )}
          <IconXmark className="relative z-10 size-[10px]" strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
}
