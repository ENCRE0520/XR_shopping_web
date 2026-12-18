import { useState } from 'react';
import { getProductDetailMeta } from '../../data/products';
import type { ProductItem } from '../components/ProductCard';
import {
  IconCheckmark,
  IconCheckmarkShield,
  IconChevronBack,
  IconChevronForward,
  IconShippingBox,
} from '../components/SfIcons';

const PRESET_ADDRESSES = [
  {
    address: '上海市静安区南京西路 1266 号',
    recipient: '林先生  138****6210',
  },
  {
    address: '上海市徐汇区淮海中路 999 号',
    recipient: '林先生  138****6210',
  },
];

const PAYMENT_METHODS = [
  { id: 'apple-pay', label: 'Apple Pay  头显内直付', note: 'Optic ID 生物验证，秒级安全扣款' },
  { id: 'wechat-pay', label: '微信支付  极速直付', note: '免密授权快捷核对' },
];

interface RedesignCheckoutViewProps {
  product: ProductItem;
  colorIndex: number;
  sizeIndex: number;
  onCancel: () => void;
  onConfirmPay: () => void;
}

export function RedesignCheckoutView({
  product,
  colorIndex,
  sizeIndex,
  onCancel,
  onConfirmPay,
}: RedesignCheckoutViewProps) {
  const detailMeta = getProductDetailMeta(product);
  const selectedColor = detailMeta.colors[colorIndex % detailMeta.colors.length];
  const selectedSize = detailMeta.sizes[sizeIndex % detailMeta.sizes.length];
  const thumbnailUrl = detailMeta.galleryImages[0] ?? product.imageUrl ?? '/assets/detail-hero-lamp.webp';

  const [addressIdx, setAddressIdx] = useState(0);
  const [paymentIdx, setPaymentIdx] = useState(0);
  const currentAddress = PRESET_ADDRESSES[addressIdx % PRESET_ADDRESSES.length];
  const formattedSpec = `${selectedColor.label}  ·  ${selectedSize}`;

  return (
    <div className="no-scrollbar flex h-full w-full flex-col gap-[20px] overflow-y-auto px-[36px] pb-[36px] pt-[22px]">
      {/* 顶部返回与页标题 */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="flex cursor-pointer items-center gap-[6px] rounded-full border border-[rgba(232,214,185,0.2)] bg-[rgba(255,255,255,0.06)] px-[14px] py-[7px] text-[13px] font-medium text-[#EFEAE2] hover:bg-[rgba(255,255,255,0.12)]"
        >
          <IconChevronBack className="size-[14px]" />
          <span>返回商品详情</span>
        </button>

        <div className="flex items-center gap-[8px]">
          <span className="text-[11px] font-semibold tracking-[0.14em] text-[#D9A773]">
            TRANSPARENT CHECKOUT
          </span>
          <span className="rounded-full border border-[rgba(134,199,156,0.35)] bg-[rgba(94,158,118,0.15)] px-[10px] py-[3px] text-[11.5px] text-[#A8DFBA]">
            无任何默认勾选项
          </span>
        </div>
      </div>

      {/* 双栏透明结算台 */}
      <div className="grid flex-1 grid-cols-12 items-start gap-[22px]">
        {/* 左栏 7 列：商品核对 + 收货地址 + 服务保障 */}
        <div className="col-span-7 flex flex-col gap-[16px]">
          {/* 1. 商品摘要卡 */}
          <section className="flex items-center gap-[18px] rounded-[26px] border border-[rgba(232,214,185,0.18)] bg-[rgba(30,28,25,0.75)] p-[18px]">
            <div className="flex size-[94px] shrink-0 items-center justify-center overflow-hidden rounded-[18px] bg-[#F5F2EC] p-[8px]">
              <img
                src={thumbnailUrl}
                alt={product.name}
                draggable={false}
                className="size-full object-contain"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
              <span className="text-[11.5px] font-medium text-[#B8AEA2]">{product.storeName}</span>
              <h2 className="text-[19px] font-semibold text-[#F7F3EC]">{product.name}</h2>
              <p className="text-[13.5px] text-[#C6BDB1]">{formattedSpec}</p>
              <div className="mt-[2px] flex items-center gap-[10px] text-[12.5px] text-[#A59B8F]">
                <span>数量 1</span>
                <span>·</span>
                <span className="text-[#9BC9A9]">现货直发</span>
              </div>
            </div>
            <div className="shrink-0 text-right tabular-nums">
              <p className="text-[11px] text-[#A59B8F]">单品实付</p>
              <p className="text-[24px] font-semibold text-[#F4E6D1]">¥{product.price}</p>
            </div>
          </section>

          {/* 2. 收货地址与配送卡 */}
          <section className="overflow-hidden rounded-[26px] border border-[rgba(232,214,185,0.18)] bg-[rgba(30,28,25,0.75)]">
            <button
              type="button"
              onClick={() => setAddressIdx((prev) => (prev + 1) % PRESET_ADDRESSES.length)}
              className="flex w-full cursor-pointer items-center justify-between border-b border-[rgba(232,214,185,0.12)] px-[20px] py-[16px] text-left transition-colors hover:bg-[rgba(255,255,255,0.04)]"
            >
              <div className="flex flex-col gap-[4px]">
                <span className="text-[11.5px] font-medium tracking-[0.06em] text-[#D9A773]">
                  收货地址（点击切换）
                </span>
                <span className="text-[16.5px] font-semibold text-[#F7F3EC]">
                  {currentAddress.address}
                </span>
                <span className="text-[13px] text-[#B8AEA2]">{currentAddress.recipient}</span>
              </div>
              <IconChevronForward className="size-[16px] text-[#B8AEA2]" />
            </button>
            <div className="flex items-center gap-[8px] px-[20px] py-[13px] text-[13px] text-[#C8BFB3]">
              <IconShippingBox className="size-[16px] text-[#E3B678]" />
              <span>包邮 上海仓直发 · 预计明日送达</span>
            </div>
          </section>

          {/* 3. 服务保障卡 */}
          <section className="flex flex-col gap-[11px] rounded-[26px] border border-[rgba(232,214,185,0.18)] bg-[rgba(30,28,25,0.75)] p-[20px]">
            <div className="flex items-center gap-[8px]">
              <IconCheckmarkShield className="size-[17px] text-[#86C79C]" />
              <span className="text-[14px] font-semibold text-[#F7F3EC]">透明服务与售后承诺</span>
            </div>
            {[
              '7 天无理由退换（赠送运费险）',
              '官方正品保障  10 年质保',
              '商品明细清晰  支持开具电子发票',
            ].map((text) => (
              <div key={text} className="flex items-center gap-[10px] text-[13.5px] text-[#D7CEC2]">
                <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-[rgba(94,158,118,0.22)] text-[#8FD1A5]">
                  <IconCheckmark className="size-[11px]" strokeWidth={2.4} />
                </span>
                <span>{text}</span>
              </div>
            ))}
          </section>
        </div>

        {/* 右栏 5 列：支付方式与金额明细控制台 */}
        <div className="col-span-5 flex flex-col gap-[16px] rounded-[28px] border border-[rgba(232,214,185,0.24)] bg-[rgba(24,22,20,0.84)] p-[22px] shadow-[0_18px_44px_rgba(0,0,0,0.3)]">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#D9A773]">ORDER SUMMARY</p>
            <h3 className="mt-[4px] text-[19px] font-semibold text-[#F7F3EC]">费用明细与支付方式</h3>
          </div>

          {/* 支付方式选择 */}
          <div className="flex flex-col gap-[8px]">
            <span className="text-[12.5px] font-medium text-[#B8AEA2]">支付方式</span>
            {PAYMENT_METHODS.map((method, idx) => {
              const active = idx === paymentIdx;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentIdx(idx)}
                  className={`flex cursor-pointer items-center justify-between rounded-[18px] border px-[14px] py-[12px] text-left transition-all ${
                    active
                      ? 'border-[#E3B678]/70 bg-[rgba(227,182,120,0.14)]'
                      : 'border-[rgba(232,214,185,0.14)] bg-[rgba(255,255,255,0.03)] hover:border-[rgba(232,214,185,0.3)]'
                  }`}
                >
                  <div className="flex flex-col gap-[2px]">
                    <span className="text-[14px] font-medium text-[#F7F3EC]">{method.label}</span>
                    <span className="text-[11.5px] text-[#A89E92]">{method.note}</span>
                  </div>
                  <span
                    className={`flex size-[18px] shrink-0 items-center justify-center rounded-full border ${
                      active
                        ? 'border-[#E3B678] bg-[#E3B678] text-[#1D1B19]'
                        : 'border-[rgba(232,214,185,0.35)] text-transparent'
                    }`}
                  >
                    <IconCheckmark className="size-[11px]" strokeWidth={2.5} />
                  </span>
                </button>
              );
            })}
          </div>

          {/* 金额清单 */}
          <div className="flex flex-col gap-[10px] border-t border-[rgba(232,214,185,0.14)] pt-[14px] text-[14px]">
            <div className="flex items-center justify-between">
              <span className="text-[#B5ABA0]">商品金额</span>
              <span className="font-medium tabular-nums text-[#F7F3EC]">¥{product.price}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#B5ABA0]">运费</span>
              <span className="font-medium tabular-nums text-[#9BC9A9]">¥0（包邮）</span>
            </div>
            <div className="my-[2px] h-px w-full bg-[rgba(232,214,185,0.14)]" />
            <div className="flex items-baseline justify-between">
              <span className="text-[16px] font-semibold text-[#F7F3EC]">实付总价</span>
              <div className="flex items-baseline gap-[2px] tabular-nums">
                <span className="text-[16px] font-medium text-[#D9A773]">¥</span>
                <span className="text-[30px] leading-[34px] font-semibold text-[#F7F3EC]">
                  {product.price}
                </span>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="mt-[4px] flex flex-col gap-[10px]">
            <button
              type="button"
              onClick={onConfirmPay}
              className="flex h-[48px] w-full cursor-pointer items-center justify-center rounded-full bg-[#D4714A] text-[15.5px] font-semibold text-white shadow-[0_10px_26px_rgba(212,113,74,0.34)] transition-all hover:brightness-110 active:scale-[0.98]"
            >
              确认支付 ¥{product.price}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex h-[42px] w-full cursor-pointer items-center justify-center rounded-full border border-[rgba(232,214,185,0.2)] bg-[rgba(255,255,255,0.05)] text-[14px] font-medium text-[#D8CFC3] transition-colors hover:bg-[rgba(255,255,255,0.1)]"
            >
              取消并返回
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface RedesignOrderCompleteViewProps {
  product: ProductItem;
  colorIndex: number;
  sizeIndex: number;
  paidAmount?: number;
  onCloseWindow: () => void;
  onContinueShopping: () => void;
}

export function RedesignOrderCompleteView({
  product,
  colorIndex,
  sizeIndex,
  paidAmount,
  onCloseWindow,
  onContinueShopping,
}: RedesignOrderCompleteViewProps) {
  const detailMeta = getProductDetailMeta(product);
  const selectedColor = detailMeta.colors[colorIndex % detailMeta.colors.length];
  const selectedSize = detailMeta.sizes[sizeIndex % detailMeta.sizes.length];
  const thumbnailUrl = detailMeta.galleryImages[0] ?? product.imageUrl ?? '/assets/detail-hero-lamp.webp';
  const formattedSpec = `${selectedColor.label}  ·  ${selectedSize}`;

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-[36px] py-[28px]">
      <div className="flex w-[560px] flex-col items-center gap-[26px] rounded-[34px] border border-[rgba(232,214,185,0.24)] bg-[rgba(26,24,22,0.82)] p-[36px] text-center shadow-[0_24px_60px_rgba(0,0,0,0.42)]">
        {/* 成功徽标 */}
        <div className="flex size-[68px] items-center justify-center rounded-full border border-[rgba(134,199,156,0.45)] bg-[rgba(94,158,118,0.22)] text-[#97DBAE] shadow-[0_0_32px_rgba(94,158,118,0.26)]">
          <IconCheckmark className="size-[30px]" strokeWidth={2.4} />
        </div>

        <div className="flex flex-col gap-[6px]">
          <span className="text-[11px] font-semibold tracking-[0.16em] text-[#8FD1A5]">
            ORDER CONFIRMED
          </span>
          <h1 className="text-[28px] font-semibold text-[#F7F3EC]">已下单</h1>
          <p className="text-[14px] text-[#BFB5A8]">预计明日由上海仓发出 · 包邮直达</p>
        </div>

        {/* 订单摘要回执 */}
        <div className="flex w-full items-center gap-[16px] rounded-[22px] border border-[rgba(232,214,185,0.16)] bg-[rgba(255,255,255,0.04)] p-[16px] text-left">
          <div className="flex size-[72px] shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-[#F5F2EC] p-[6px]">
            <img src={thumbnailUrl} alt={product.name} draggable={false} className="size-full object-contain" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
            <p className="truncate text-[16.5px] font-semibold text-[#F7F3EC]">{product.name}</p>
            <p className="truncate text-[13px] text-[#B5ABA0]">{formattedSpec}</p>
            <p className="text-[12.5px] text-[#9A9085]">数量 1</p>
          </div>
          <span className="shrink-0 text-[22px] font-semibold tabular-nums text-[#E9CFA6]">
            ¥{paidAmount ?? product.price}
          </span>
        </div>

        {/* 双主按钮 */}
        <div className="flex w-full items-center gap-[12px]">
          <button
            type="button"
            onClick={onCloseWindow}
            className="flex h-[48px] flex-1 cursor-pointer items-center justify-center rounded-full border border-[rgba(232,214,185,0.24)] bg-[rgba(255,255,255,0.06)] text-[15px] font-medium text-[#EFEAE2] transition-colors hover:bg-[rgba(255,255,255,0.12)]"
          >
            关闭窗口
          </button>
          <button
            type="button"
            onClick={onContinueShopping}
            className="flex h-[48px] flex-1 cursor-pointer items-center justify-center rounded-full bg-[#F5F2EC] text-[15px] font-semibold text-[#1D1B19] transition-all hover:brightness-105 active:scale-[0.98]"
          >
            继续逛客厅
          </button>
        </div>

        <p className="text-[12.5px] text-[#9B9186]">订单详情可在个人中心随时查看</p>
      </div>
    </div>
  );
}
