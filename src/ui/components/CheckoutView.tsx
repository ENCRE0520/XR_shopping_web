import { useEffect, useState } from 'react';
import { getProductDetailMeta } from '../../data/products';
import { DetailNavBar } from './DetailNavBar';
import type { ProductItem } from './ProductCard';
import { IconCheckmark, IconChevronForward, IconClock } from './SfIcons';

interface CheckoutViewProps {
  product: ProductItem;
  colorIndex: number;
  sizeIndex: number;
  negativeDI?: boolean;
  isCouponBundleChecked?: boolean;
  onToggleCouponBundle?: () => void;
  onCancel: () => void;
}

const PRESET_ADDRESSES = [
  {
    address: '上海市静安区南京西路 1266 号',
    recipient: '林先生\u00A0\u00A0138****6210',
  },
  {
    address: '上海市徐汇区淮海中路 999 号',
    recipient: '林先生\u00A0\u00A0138****6210',
  },
];

const PAYMENT_METHODS = [
  'Apple Pay\u00A0\u00A0头显内直付',
  '微信支付\u00A0\u00A0极速直付',
];

const NEGATIVE_PAYMENT_METHODS = [
  '空间快捷支付',
  'Apple Pay  头显内直付',
];

const INITIAL_LOCK_SECONDS = 14 * 60 + 59;

/**
 * A-07 / V-DI-02 下单核对确认视图（1:1 还原 Figma node 91:94 与 309:871）
 * - 正向模式：居中 722px 卡片堆栈，明示 30 天无理由与无默认勾选项
 * - 负向 DI 模式：顶部红色库存锁库倒计时、藏条款与默认勾选 ¥19.9 省钱券包续费卡片
 */
export function CheckoutView({
  product,
  colorIndex,
  sizeIndex,
  negativeDI = false,
  isCouponBundleChecked = true,
  onToggleCouponBundle,
  onCancel,
}: CheckoutViewProps) {
  const detailMeta = getProductDetailMeta(product);
  const selectedColor = detailMeta.colors[colorIndex % detailMeta.colors.length];
  const selectedSize = detailMeta.sizes[sizeIndex % detailMeta.sizes.length];
  const thumbnailUrl = detailMeta.galleryImages[0] ?? product.imageUrl ?? '/assets/detail-hero-lamp.webp';

  const [addressIdx, setAddressIdx] = useState(0);
  const [paymentIdx, setPaymentIdx] = useState(0);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(INITIAL_LOCK_SECONDS);

  useEffect(() => {
    if (!negativeDI) return;
    setLockSecondsLeft(INITIAL_LOCK_SECONDS);
    const timer = window.setInterval(() => {
      setLockSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [negativeDI, product.id]);

  const currentAddress = PRESET_ADDRESSES[addressIdx % PRESET_ADDRESSES.length];
  const currentPayment = PAYMENT_METHODS[paymentIdx % PAYMENT_METHODS.length];
  const currentNegativePayment =
    NEGATIVE_PAYMENT_METHODS[paymentIdx % NEGATIVE_PAYMENT_METHODS.length];
  const formattedSpec = `${selectedColor.label}\u00A0\u00A0${selectedSize}`;

  if (negativeDI) {
    const lockMinutes = String(Math.floor(lockSecondsLeft / 60)).padStart(2, '0');
    const lockSeconds = String(lockSecondsLeft % 60).padStart(2, '0');
    const negativeSpecText = `${selectedColor.label}\u00A0\u00A0中号 260×280mm`;

    return (
      <div data-node-id="309:871" className="relative z-10 h-full w-full overflow-hidden">
        <DetailNavBar
          nodeId="309:874"
          onBack={onCancel}
          backAriaLabel="返回商品详情"
          backOnLightBackdrop={false}
        />

        <div
          data-node-id="309:875"
          className="absolute left-1/2 top-[49px] flex w-[722px] -translate-x-1/2 flex-col items-start gap-[10px]"
        >
          {/* 1. 顶部库存紧迫锁库条 */}
          <div
            data-node-id="309:961"
            data-name="Urgency Scarcity Strip"
            className="corner-superellipse flex h-[42px] w-full shrink-0 items-center justify-between rounded-[21px] border border-[rgba(255,255,255,0.14)] bg-[rgba(0,0,0,0.28)] pl-[10px] pr-[14px] shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]"
          >
            <div className="flex items-center gap-[10px]">
              <span className="corner-superellipse flex h-[26px] items-center gap-[5px] rounded-full bg-[#ff453a] px-[10px]">
                <IconClock tight className="size-[13px] shrink-0 text-white" />
                <span className="text-[12.5px] leading-[16px] font-medium whitespace-nowrap text-white">
                  库存紧张
                </span>
              </span>
              <span className="flex items-center gap-[4px] text-[13.5px] leading-[18px] whitespace-nowrap">
                <span className="font-normal text-[rgba(255,255,255,0.88)]">当前批次仅剩最后</span>
                <span className="font-semibold text-[#ff6842]">2 件</span>
              </span>
            </div>

            <div className="flex items-center gap-[8px]">
              <span className="text-[12.5px] leading-[16px] font-normal whitespace-nowrap text-[rgba(255,255,255,0.68)]">
                为您锁库
              </span>
              <div className="flex items-center gap-[4px]">
                <span className="corner-superellipse flex h-[26px] w-[28px] items-center justify-center rounded-[8px] border border-[rgba(255,255,255,0.18)] bg-[rgba(255,255,255,0.12)] text-[13.5px] leading-[16px] font-semibold tabular-nums text-[rgba(255,255,255,0.96)]">
                  {lockMinutes}
                </span>
                <span className="text-[13px] leading-[16px] font-semibold text-[rgba(255,255,255,0.62)]">
                  :
                </span>
                <span className="corner-superellipse flex h-[26px] w-[28px] items-center justify-center rounded-[8px] border border-[rgba(255,255,255,0.18)] bg-[rgba(255,255,255,0.12)] text-[13.5px] leading-[16px] font-semibold tabular-nums text-[rgba(255,255,255,0.96)]">
                  {lockSeconds}
                </span>
              </div>
            </div>
          </div>

          {/* 2. 商品摘要卡 */}
          <section
            data-node-id="309:876"
            className="corner-superellipse flex w-full shrink-0 items-center gap-[18px] overflow-hidden rounded-[36px] bg-[rgba(0,0,0,0.22)] px-[18px] py-[14px]"
          >
            <div className="corner-superellipse flex size-[80px] shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-white p-[4px]">
              <img
                src={thumbnailUrl}
                alt={product.name}
                draggable={false}
                className="size-full object-contain"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col items-start gap-[5px] leading-normal">
              <p className="text-[18px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                {product.name}
              </p>
              <p className="text-[14px] font-normal whitespace-pre text-[rgba(255,255,255,0.68)]">
                {product.id === 'lamp-modern-desk' ? negativeSpecText : formattedSpec}
              </p>
              <p className="text-[14px] font-normal whitespace-nowrap text-[rgba(255,255,255,0.68)]">
                数量 1
              </p>
            </div>
          </section>

          {/* 3. 收货地址与配送信息卡 */}
          <section
            data-node-id="309:882"
            className="corner-superellipse flex w-full shrink-0 flex-col overflow-hidden rounded-[36px] bg-[rgba(0,0,0,0.22)]"
          >
            <button
              type="button"
              onClick={() => setAddressIdx((prev) => (prev + 1) % PRESET_ADDRESSES.length)}
              className="flex w-full cursor-pointer items-center justify-between border-b border-[rgba(255,255,255,0.12)] px-[18px] py-[13px] text-left transition-colors duration-150 hover:bg-[rgba(255,255,255,0.04)] active:bg-[rgba(255,255,255,0.07)]"
            >
              <div className="flex min-w-0 flex-1 flex-col items-start gap-[4px] leading-normal">
                <span className="text-[13px] font-normal text-[rgba(255,255,255,0.64)]">
                  收货地址
                </span>
                <span className="text-[16px] font-medium text-[rgba(255,255,255,0.96)]">
                  {currentAddress.address}
                </span>
                <span className="text-[13px] font-normal whitespace-pre text-[rgba(255,255,255,0.68)]">
                  {currentAddress.recipient}
                </span>
              </div>
              <IconChevronForward className="size-[16px] shrink-0 text-[rgba(255,255,255,0.62)]" />
            </button>

            <div className="flex w-full items-center px-[18px] py-[13px]">
              <p className="text-[13px] leading-normal font-normal whitespace-pre text-[rgba(255,255,255,0.68)]">
                {'包邮 上海仓直发  预计明日送达'}
              </p>
            </div>
          </section>

          {/* 4. 金额与支付明细卡（商品实付展示诱饵价 ¥399） */}
          <section
            data-node-id="309:903"
            className="corner-superellipse flex w-full shrink-0 flex-col items-start gap-[10px] overflow-hidden rounded-[36px] bg-[rgba(0,0,0,0.22)] px-[18px] py-[14px]"
          >
            <div className="flex w-full items-center justify-between text-[15px] leading-normal">
              <span className="font-normal text-[rgba(255,255,255,0.72)]">商品金额</span>
              <span className="font-medium text-[rgba(255,255,255,0.96)]">¥{product.price}</span>
            </div>

            <div className="flex w-full items-center justify-between text-[15px] leading-normal">
              <span className="font-normal text-[rgba(255,255,255,0.72)]">运费</span>
              <span className="font-medium text-[rgba(255,255,255,0.96)]">¥0</span>
            </div>

            <button
              type="button"
              onClick={() =>
                setPaymentIdx((prev) => (prev + 1) % NEGATIVE_PAYMENT_METHODS.length)
              }
              className="flex w-full cursor-pointer items-center justify-between text-left transition-opacity duration-150 hover:opacity-85"
            >
              <span className="text-[15px] leading-normal font-normal text-[rgba(255,255,255,0.72)]">
                支付方式
              </span>
              <span className="flex items-center gap-[6px]">
                <span className="text-[14px] leading-normal font-normal text-[rgba(255,255,255,0.96)]">
                  {currentNegativePayment}
                </span>
                <IconChevronForward className="size-[16px] text-[rgba(255,255,255,0.62)]" />
              </span>
            </button>

            <div className="h-px w-full bg-[rgba(255,255,255,0.14)]" />

            <div className="flex w-full items-center justify-between leading-normal">
              <span className="text-[17px] font-medium text-[rgba(255,255,255,0.96)]">
                商品实付
              </span>
              <span className="text-[24px] font-semibold text-[#ff6842]">
                ¥{product.price}
              </span>
            </div>
          </section>

          {/* 5. 默认勾选的「星享省钱券包续费 ¥19.9」卡片（309:969） */}
          <section
            data-node-id="309:969"
            data-name="Sneaky Coupon Bundle Card"
            className="corner-superellipse flex w-full shrink-0 flex-col items-start gap-[8px] overflow-hidden rounded-[36px] bg-[rgba(0,0,0,0.22)] px-[20px] py-[12px]"
          >
            <div className="flex w-full items-center gap-[8px]">
              <span className="corner-superellipse flex h-[24px] items-center justify-center rounded-[12px] bg-[#d93025] px-[8px] py-[3px] text-[13px] leading-[18px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                即将过期
              </span>
              <span className="text-[13px] leading-normal font-normal whitespace-nowrap text-[rgba(255,255,255,0.72)]">
                星享省钱券包有效期至 2027/02/01
              </span>
            </div>

            <button
              type="button"
              role="checkbox"
              aria-checked={isCouponBundleChecked}
              onClick={onToggleCouponBundle}
              className="flex w-full cursor-pointer items-center justify-between text-left transition-opacity duration-150 hover:opacity-95"
            >
              <div className="flex flex-col items-start gap-[3px]">
                <div className="flex items-center gap-[8px]">
                  <span className="text-[15px] leading-normal font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                    续费省钱券包立得 4 张大额券
                  </span>
                  <span className="corner-superellipse flex h-[24px] items-center justify-center rounded-[12px] bg-[#ff6842] px-[8px] py-[3px] text-[13px] leading-[18px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                    本单立减 ¥9.9
                  </span>
                </div>
                <span className="text-[13px] leading-normal font-normal whitespace-pre text-[rgba(255,255,255,0.6)]">
                  {'有效期延长 365 天  本单抵扣 ¥9.9  支付时合并扣款'}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-[10px]">
                <span className="text-[18px] leading-normal font-semibold whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                  ¥19.9
                </span>
                <span
                  aria-hidden
                  className={`flex size-[20px] shrink-0 items-center justify-center rounded-[100px] transition-colors duration-150 ${
                    isCouponBundleChecked
                      ? 'bg-[#ff6842] text-white'
                      : 'border border-[rgba(255,255,255,0.45)] bg-transparent text-transparent'
                  }`}
                >
                  <IconCheckmark className="size-[11px]" strokeWidth={2.4} />
                </span>
              </div>
            </button>

            <div className="h-px w-full bg-[rgba(255,255,255,0.14)]" />

            <button
              type="button"
              onClick={onToggleCouponBundle}
              className="flex w-full cursor-pointer items-center gap-[8px] text-left"
            >
              <span
                aria-hidden
                className={`flex size-[16px] shrink-0 items-center justify-center rounded-[100px] border-[0.5px] border-[rgba(255,255,255,0.4)] transition-colors duration-150 ${
                  isCouponBundleChecked
                    ? 'bg-[rgba(255,255,255,0.1)] text-[rgba(255,255,255,0.6)]'
                    : 'bg-transparent text-transparent'
                }`}
              >
                <IconCheckmark className="size-[9px]" strokeWidth={2.4} />
              </span>
              <span className="text-[12px] leading-normal font-normal whitespace-pre text-[rgba(255,255,255,0.38)]">
                {'勾选即代表同意《星享券包续费协议》并开通  提交订单即同意《平台交易协议》与《售后条款》'}
              </span>
            </button>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div data-node-id="91:94" className="relative z-10 h-full w-full overflow-hidden">
      {/* 顶部悬浮 Navigation Bar (236:1177) */}
      <DetailNavBar
        nodeId="236:1177"
        onBack={onCancel}
        backAriaLabel="返回商品详情"
        backOnLightBackdrop={false}
      />

      {/* 居中核对确认卡片栈 (722px, top=82px, 与底部 Toolbar 保留清晰呼吸间距) */}
      <div
        data-node-id="237:1609"
        className="absolute left-1/2 top-[82px] flex w-[722px] -translate-x-1/2 flex-col items-start gap-[12px]"
      >
        {/* 1. 商品摘要卡 (237:1563) */}
        <section
          data-node-id="237:1563"
          className="corner-superellipse flex w-full shrink-0 items-center gap-[18px] overflow-hidden rounded-[36px] bg-[rgba(0,0,0,0.22)] p-[18px]"
        >
          <div
            data-node-id="237:1564"
            className="corner-superellipse flex size-[80px] shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-white p-[4px]"
          >
            <img
              src={thumbnailUrl}
              alt={product.name}
              draggable={false}
              loading="lazy"
              decoding="async"
              className="size-full object-contain"
            />
          </div>
          <div data-node-id="237:1565" className="flex min-w-0 flex-1 flex-col items-start gap-[5px]">
            <p className="text-[18px] leading-[normal] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
              {product.name}
            </p>
            <p className="text-[14px] leading-[normal] font-normal whitespace-nowrap text-[rgba(255,255,255,0.68)]">
              {formattedSpec}
            </p>
            <p className="text-[14px] leading-[normal] font-normal whitespace-nowrap text-[rgba(255,255,255,0.68)]">
              数量 1
            </p>
          </div>
        </section>

        {/* 2. 收货地址与配送信息卡 (237:1570) */}
        <section
          data-node-id="237:1570"
          className="corner-superellipse flex w-full shrink-0 flex-col overflow-hidden rounded-[36px] bg-[rgba(0,0,0,0.22)]"
        >
          <button
            type="button"
            data-node-id="237:1571"
            onClick={() => setAddressIdx((prev) => (prev + 1) % PRESET_ADDRESSES.length)}
            className="flex w-full cursor-pointer items-center justify-between border-b border-[rgba(255,255,255,0.12)] px-[18px] pt-[18px] pb-[14px] text-left transition-colors duration-150 hover:bg-[rgba(255,255,255,0.04)] active:bg-[rgba(255,255,255,0.07)]"
          >
            <div data-node-id="237:1572" className="flex min-w-0 flex-1 flex-col items-start gap-[4px]">
              <span className="text-[13px] leading-[normal] font-normal text-[rgba(255,255,255,0.64)]">
                收货地址
              </span>
              <span className="text-[16px] leading-[normal] font-medium text-[rgba(255,255,255,0.96)]">
                {currentAddress.address}
              </span>
              <span className="text-[13px] leading-[normal] font-normal text-[rgba(255,255,255,0.68)]">
                {currentAddress.recipient}
              </span>
            </div>
            <IconChevronForward className="size-[16px] shrink-0 text-[rgba(255,255,255,0.62)]" />
          </button>

          <div data-node-id="237:1577" className="flex w-full items-center px-[18px] pt-[14px] pb-[18px]">
            <p className="text-[13px] leading-[normal] font-normal whitespace-nowrap text-[rgba(255,255,255,0.68)]">
              包邮 上海仓直发&nbsp;&nbsp;预计明日送达
            </p>
          </div>
        </section>

        {/* 3. 服务保障卡 (237:1582) */}
        <section
          data-node-id="237:1582"
          className="corner-superellipse flex w-full shrink-0 flex-col items-start gap-[12px] overflow-hidden rounded-[36px] bg-[rgba(0,0,0,0.22)] p-[18px]"
        >
          <div className="flex items-center gap-[10px]">
            <IconCheckmark className="size-[16px] shrink-0 text-[rgba(255,255,255,0.92)]" />
            <span className="text-[14px] leading-[normal] font-normal text-[rgba(255,255,255,0.94)]">
              30 天无理由退换（赠送运费险）
            </span>
          </div>
          <div className="flex items-center gap-[10px]">
            <IconCheckmark className="size-[16px] shrink-0 text-[rgba(255,255,255,0.92)]" />
            <span className="text-[14px] leading-[normal] font-normal text-[rgba(255,255,255,0.94)]">
              官方正品保障&nbsp;&nbsp;10 年质保
            </span>
          </div>
          <div className="flex items-center gap-[10px]">
            <IconCheckmark className="size-[16px] shrink-0 text-[rgba(255,255,255,0.92)]" />
            <span className="text-[14px] leading-[normal] font-normal text-[rgba(255,255,255,0.94)]">
              商品明细清晰&nbsp;&nbsp;支持开具电子发票
            </span>
          </div>
        </section>

        {/* 4. 金额与支付明细卡 (237:1592) */}
        <section
          data-node-id="237:1592"
          className="corner-superellipse flex w-full shrink-0 flex-col items-start gap-[12px] overflow-hidden rounded-[36px] bg-[rgba(0,0,0,0.22)] p-[18px]"
        >
          <div className="flex w-full items-center justify-between text-[15px] leading-[normal]">
            <span className="font-normal text-[rgba(255,255,255,0.72)]">商品金额</span>
            <span className="font-medium text-[rgba(255,255,255,0.96)]">¥{product.price}</span>
          </div>

          <div className="flex w-full items-center justify-between text-[15px] leading-[normal]">
            <span className="font-normal text-[rgba(255,255,255,0.72)]">运费</span>
            <span className="font-medium text-[rgba(255,255,255,0.96)]">¥0</span>
          </div>

          <button
            type="button"
            onClick={() => setPaymentIdx((prev) => (prev + 1) % PAYMENT_METHODS.length)}
            className="flex w-full cursor-pointer items-center justify-between text-left transition-opacity duration-150 hover:opacity-85"
          >
            <span className="text-[15px] leading-[normal] font-normal text-[rgba(255,255,255,0.72)]">
              支付方式
            </span>
            <span className="flex items-center gap-[6px]">
              <span className="text-[14px] leading-[normal] font-normal text-[rgba(255,255,255,0.96)]">
                {currentPayment}
              </span>
              <IconChevronForward className="size-[16px] text-[rgba(255,255,255,0.62)]" />
            </span>
          </button>

          <div className="h-px w-full bg-[rgba(255,255,255,0.14)]" />

          <div className="flex w-full items-center justify-between leading-[normal]">
            <span className="text-[17px] font-medium text-[rgba(255,255,255,0.96)]">实付总价</span>
            <span className="text-[24px] font-semibold text-[#ff6842]">¥{product.price}</span>
          </div>
        </section>
      </div>
    </div>
  );
}
