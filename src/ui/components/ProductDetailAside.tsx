import { type ReactNode, useEffect, useState } from 'react';
import {
  getProductById,
  getProductDetailMeta,
  type ProductAssuranceIconType,
} from '../../data/products';
import type { ProductItem } from './ProductCard';
import {
  IconCheckmarkShield,
  IconChevronForward,
  IconLeaf,
  IconLightbulb,
  IconShippingBox,
} from './SfIcons';
import type { ActiveSpecMenu } from './SpecContextMenu';

const ASSURANCE_ICON_MAP: Record<ProductAssuranceIconType, ReactNode> = {
  warranty: <IconCheckmarkShield className="size-[18px] shrink-0 text-[rgba(255,255,255,0.9)]" />,
  shipping: <IconShippingBox className="size-[18px] shrink-0 text-[rgba(255,255,255,0.9)]" />,
  lighting: <IconLightbulb className="size-[18px] shrink-0 text-[rgba(255,255,255,0.9)]" />,
  material: <IconLeaf className="size-[18px] shrink-0 text-[rgba(255,255,255,0.9)]" />,
};

interface ProductDetailAsideProps {
  product: ProductItem;
  colorIndex: number;
  sizeIndex: number;
  activeSpecMenu: ActiveSpecMenu;
  negativeDI?: boolean;
  onToggleSpecMenu: (menu: 'color' | 'size') => void;
  onAsideScroll: (scrollTop: number) => void;
  onSelectProduct: (id: string) => void;
  onExpandSpecs?: () => void;
  onOpenCouponModal?: () => void;
  nodeId?: string;
}

/**
 * 商品详情右侧信息流（510 × 720）：在 A-02 详情主屏与 A-04 3D 落桌右侧悬浮面板间共用。
 * - 正向模式：包含标题价格标签、颜色/尺寸规格选择、服务保障、用户评价列表以及店铺精选推荐。
 * - 负向 DI 模式（V-DI-01，node 309:678）：高饱和 Pop-3D 价格卡、促销标、皇冠热销榜、三列卖点与极小灰字藏条款。
 */
export function ProductDetailAside({
  product,
  colorIndex,
  sizeIndex,
  activeSpecMenu,
  negativeDI = false,
  onToggleSpecMenu,
  onAsideScroll,
  onSelectProduct,
  onExpandSpecs,
  onOpenCouponModal,
  nodeId = '173:2015',
}: ProductDetailAsideProps) {
  const detailMeta = getProductDetailMeta(product);
  const [expandedAssuranceId, setExpandedAssuranceId] = useState<string | null>(null);

  useEffect(() => {
    setExpandedAssuranceId(null);
  }, [product.id]);

  const selectedColor = detailMeta.colors[colorIndex % detailMeta.colors.length];
  const selectedSize = detailMeta.sizes[sizeIndex % detailMeta.sizes.length];
  const storeFeaturedProducts = detailMeta.storeFeaturedIds.map((id) => getProductById(id));

  if (negativeDI) {
    const promoTitle =
      product.id === 'lamp-modern-desk'
        ? '现代桌面台灯 全光谱护眼无频闪 极简调光氛围灯'
        : `${product.name} ${product.subtitle.replace(/\s*·\s*/g, '  ')}`;

    return (
      <aside
        data-node-id={nodeId}
        data-detail-aside-scroll="true"
        onScroll={(e) => onAsideScroll(e.currentTarget.scrollTop)}
        className="no-scrollbar flex h-full w-[510px] shrink-0 flex-col gap-[12px] overflow-y-auto px-[36px] pb-[24px] pt-[88px]"
      >
        {/* 1. 高饱和 Pop-3D 价格卡（364:599） */}
        <section
          data-node-id="364:599"
          data-name="Campaign Price Card"
          className="corner-superellipse relative h-[68px] w-[438px] shrink-0 overflow-hidden rounded-[28px] border border-[rgba(255,255,255,0.14)]"
        >
          <img
            src="/assets/negative/campaign-price-card.png"
            alt="活动专享价"
            draggable={false}
            className="pointer-events-none absolute inset-0 size-full object-cover"
          />
          <div
            aria-hidden
            data-node-id="364:600"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(0, 0, 0, 0.22) 0%, rgba(0, 0, 0, 0.02) 48%, rgba(0, 0, 0, 0.16) 100%)',
            }}
          />
          <div className="relative z-10 flex h-full w-full items-center justify-between px-[18px] py-[12px]">
            <div className="flex items-center gap-[8px]">
              <div className="flex items-baseline gap-px leading-normal whitespace-nowrap text-white">
                <span className="text-[22px] font-medium">¥</span>
                <span className="text-[32px] font-semibold">{product.price}</span>
              </div>
              <span className="corner-superellipse flex h-[26px] items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(255,255,255,0.55)] px-[8px] py-[4px] text-[13px] leading-[18px] font-medium whitespace-nowrap text-white">
                活动专享价
              </span>
            </div>

            <div className="flex flex-col items-end gap-[2px] text-right leading-normal whitespace-nowrap">
              <span className="text-[15px] font-medium text-white">家居焕新季</span>
              <span className="text-[13px] font-normal whitespace-pre text-[rgba(255,255,255,0.88)]">
                {'官方直供  品质严选'}
              </span>
            </div>
          </div>
        </section>

        {/* 2. 促销标题与标签行（359:606） */}
        <section
          data-node-id="359:606"
          className="flex w-[438px] shrink-0 flex-col items-start gap-[10px]"
        >
          <div className="flex w-full items-start gap-[8px]">
            <span className="corner-superellipse flex h-[26px] shrink-0 items-center justify-center rounded-[12px] bg-[#d93025] px-[8px] py-[4px] text-[13px] leading-[18px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
              热卖
            </span>
            <h1 className="min-w-0 flex-1 text-[18px] leading-[25px] font-medium text-[rgba(255,255,255,0.96)]">
              {promoTitle}
            </h1>
          </div>

          <div className="flex h-[30px] w-full items-center justify-between">
            <div className="flex items-center gap-[8px]">
              <span className="corner-superellipse flex h-[30px] items-center justify-center rounded-[12px] bg-[#d93025] px-[8px] py-[6px] text-[13px] leading-[18px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                政府补贴
              </span>
              <span className="corner-superellipse flex h-[30px] items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(255,255,255,0.4)] bg-[rgba(255,255,255,0.06)] px-[8px] py-[6px] text-[13px] leading-[18px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                跨店满500减50
              </span>
              <span className="corner-superellipse flex h-[30px] items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(255,255,255,0.4)] bg-[rgba(255,255,255,0.06)] px-[8px] py-[6px] text-[13px] leading-[18px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                万人加购
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenCouponModal}
              className="flex shrink-0 cursor-pointer items-center gap-[2px] text-[14px] leading-normal font-medium whitespace-nowrap text-[#ff6842] transition-opacity duration-150 hover:opacity-85"
            >
              <span>领券</span>
              <IconChevronForward className="size-[12px] shrink-0" />
            </button>
          </div>
        </section>

        {/* 3. 奶杏色 Pop-3D 皇冠热销榜条带（359:620） */}
        <section
          data-node-id="359:620"
          data-name="Ranking Platter"
          className="corner-superellipse relative flex h-[48px] w-[438px] shrink-0 items-center justify-between overflow-hidden rounded-[22px] border border-[rgba(255,255,255,0.24)] pl-[16px] pr-[60px]"
        >
          <img
            src="/assets/negative/ranking-platter.png"
            alt="护眼桌面台灯热销榜 TOP 1"
            draggable={false}
            className="pointer-events-none absolute inset-0 size-full object-cover"
          />
          <div className="relative z-10 flex items-center gap-[8px]">
            <span className="corner-superellipse flex h-[24px] items-center justify-center rounded-[12px] bg-[#ff6842] px-[8px] py-[4px] text-[13px] leading-[18px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
              TOP 1
            </span>
            <span className="text-[15px] leading-normal font-medium whitespace-nowrap text-[#5c3a0e]">
              护眼桌面台灯热销榜
            </span>
          </div>

          <span className="relative z-10 flex items-center gap-[2px] text-[14px] leading-normal font-normal whitespace-nowrap text-[#8a5c1e]">
            <span>月售 1.2万+</span>
            <IconChevronForward className="size-[12px] shrink-0" />
          </span>
        </section>

        {/* 4. 三列卖点 + 已选规格 + 发货信息（359:626） */}
        <section
          data-node-id="359:626"
          className="corner-superellipse flex w-[438px] shrink-0 flex-col overflow-hidden rounded-[28px] bg-[rgba(0,0,0,0.22)]"
        >
          <div className="flex w-full items-center px-[10px] py-[12px]">
            <div className="flex min-w-0 flex-1 flex-col items-center gap-[2px] text-center leading-normal whitespace-nowrap">
              <span className="text-[15px] font-medium text-[rgba(255,255,255,0.96)]">
                RG0 无蓝光
              </span>
              <span className="text-[13px] font-normal text-[rgba(255,255,255,0.64)]">
                全光谱护眼
              </span>
            </div>
            <div aria-hidden className="h-[26px] w-px shrink-0 bg-[rgba(255,255,255,0.14)]" />
            <div className="flex min-w-0 flex-1 flex-col items-center gap-[2px] text-center leading-normal whitespace-nowrap">
              <span className="text-[15px] font-medium text-[rgba(255,255,255,0.96)]">
                98.6% 好评
              </span>
              <span className="text-[13px] font-normal text-[rgba(255,255,255,0.64)]">
                书房办公首选
              </span>
            </div>
            <div aria-hidden className="h-[26px] w-px shrink-0 bg-[rgba(255,255,255,0.14)]" />
            <div className="flex min-w-0 flex-1 flex-col items-center gap-[2px] text-center leading-normal whitespace-nowrap">
              <span className="text-[15px] font-medium text-[rgba(255,255,255,0.96)]">
                无极触控调光
              </span>
              <span className="text-[13px] font-normal text-[rgba(255,255,255,0.64)]">
                智能记忆亮度
              </span>
            </div>
          </div>

          <div aria-hidden className="h-px w-full bg-[rgba(255,255,255,0.14)]" />

          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={activeSpecMenu === 'color'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSpecMenu('color');
            }}
            className="flex h-[46px] w-full cursor-pointer items-center justify-between px-[18px] text-left transition-colors duration-150 hover:bg-[rgba(255,255,255,0.05)] active:bg-[rgba(255,255,255,0.08)]"
          >
            <span className="flex items-center gap-[12px] text-[15px] leading-normal">
              <span className="shrink-0 font-normal text-[rgba(255,255,255,0.64)]">
                已选
              </span>
              <span className="font-medium whitespace-pre text-[rgba(255,255,255,0.96)]">
                {`${product.name}  ${selectedColor.label}（1件）`}
              </span>
            </span>
            <IconChevronForward className="size-[13px] shrink-0 text-[rgba(255,255,255,0.55)]" />
          </button>

          <div aria-hidden className="h-px w-full bg-[rgba(255,255,255,0.14)]" />

          <div className="flex h-[44px] w-full items-center gap-[12px] px-[18px] leading-normal">
            <span className="shrink-0 text-[15px] font-normal text-[rgba(255,255,255,0.64)]">
              发货
            </span>
            <span className="text-[14px] font-normal whitespace-pre text-[rgba(255,255,255,0.88)]">
              {'现货极速发  48小时内发出  全国包邮'}
            </span>
          </div>
        </section>

        {/* 5. 折叠参数行与评价摘要行（359:649） */}
        <section
          data-node-id="359:649"
          className="corner-superellipse flex w-[438px] shrink-0 flex-col overflow-hidden rounded-[28px] bg-[rgba(0,0,0,0.22)]"
        >
          <button
            type="button"
            onClick={() => onExpandSpecs?.()}
            className="flex h-[44px] w-full cursor-pointer items-center justify-between px-[18px] text-left transition-colors duration-150 hover:bg-[rgba(255,255,255,0.05)] active:bg-[rgba(255,255,255,0.08)]"
          >
            <span className="flex items-center gap-[10px] leading-normal">
              <span className="shrink-0 text-[15px] font-normal text-[rgba(255,255,255,0.64)]">
                参数
              </span>
              <span className="text-[14px] font-normal whitespace-pre text-[rgba(255,255,255,0.76)]">
                {'显指 Ra≥95  3000K-4000K  13W…'}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-[2px] text-[14px] text-[rgba(255,255,255,0.55)]">
              <span>展开</span>
              <IconChevronForward className="size-[12px] shrink-0" />
            </span>
          </button>

          <div aria-hidden className="h-px w-full bg-[rgba(255,255,255,0.14)]" />

          <div className="flex h-[48px] w-full items-center justify-between px-[18px]">
            <div className="flex items-center gap-[8px]">
              <span className="text-[15px] leading-normal font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                评价 1.2万+
              </span>
              <span className="corner-superellipse flex h-[26px] items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(255,255,255,0.4)] bg-[rgba(255,255,255,0.06)] px-[8px] py-[4px] text-[13px] leading-[18px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                光线柔和
              </span>
              <span className="corner-superellipse flex h-[26px] items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(255,255,255,0.4)] bg-[rgba(255,255,255,0.06)] px-[8px] py-[4px] text-[13px] leading-[18px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                颜值高
              </span>
            </div>

            <span className="flex items-center gap-[2px] text-[14px] leading-normal font-medium whitespace-nowrap text-[#ff6842]">
              <span>98.6%</span>
              <IconChevronForward className="size-[12px] shrink-0" />
            </span>
          </div>
        </section>

        {/* 6. 底部极小低对比度灰字退换限制条款（359:664） */}
        <div
          data-node-id="359:664"
          data-name="Fine Print Container"
          className="w-[438px] shrink-0 px-[4px]"
        >
          <p className="text-[12px] leading-[17px] font-normal text-[rgba(255,255,255,0.36)]">
            *温馨提示：本商品属精密光学灯具，拆封通电影响二次销售不支持7天无理由退货；非质量问题退换需买家承担往返运费，下单即视为已知晓《售后条款》。
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside
      data-node-id={nodeId}
      data-detail-aside-scroll="true"
      onScroll={(e) => onAsideScroll(e.currentTarget.scrollTop)}
      className="no-scrollbar flex h-full w-[510px] shrink-0 flex-col gap-[24px] overflow-y-auto px-[36px] pb-[36px] pt-[92px]"
    >
      {/* 1. 商品标题、价格与简介（对齐下方 Inset 卡片 20px 内边距） */}
      <section data-node-id="173:2205" className="flex w-full shrink-0 flex-col gap-[8px] px-[20px]">
        <div className="flex w-full items-center justify-between font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
          <h1 className="text-[28px] leading-[36px] font-medium">{product.name}</h1>
          <div className="flex items-baseline">
            <span className="text-[24px] leading-normal font-medium">¥</span>
            <span className="text-[32px] leading-[38px] font-medium">{product.price}</span>
          </div>
        </div>

        <p
          data-node-id="178:2451"
          className="w-full overflow-hidden text-[15px] leading-[22px] font-medium text-ellipsis whitespace-nowrap text-[#b8b8be]"
        >
          {product.subtitle}
        </p>
      </section>

      {/* 2. 颜色与尺寸规格组卡片 */}
      <section
        data-node-id="173:2214"
        className="corner-superellipse flex w-full shrink-0 flex-col overflow-hidden rounded-[24px] bg-[rgba(0,0,0,0.22)]"
      >
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={activeSpecMenu === 'color'}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSpecMenu('color');
          }}
          className={`flex h-[60px] w-full cursor-pointer items-center justify-between border-b border-[rgba(255,255,255,0.12)] pl-[20px] pr-[14px] text-left transition-colors duration-150 hover:bg-[rgba(255,255,255,0.05)] active:bg-[rgba(255,255,255,0.08)] ${
            activeSpecMenu === 'color' ? 'bg-[rgba(255,255,255,0.06)]' : ''
          }`}
        >
          <span className="text-[15px] leading-[22px] font-medium text-[rgba(255,255,255,0.96)]">
            颜色
          </span>
          <span className="flex items-center gap-[8px]">
            <span
              aria-label={selectedColor.label}
              className="relative size-[32px] shrink-0 overflow-hidden rounded-full border border-[rgba(255,255,255,0.22)]"
            >
              <svg viewBox="0 0 32 32" className="size-full">
                <path d="M0 0H32L0 32V0Z" fill={selectedColor.primaryHex} />
                <path d="M32 32H0L32 0V32Z" fill={selectedColor.secondaryHex} />
              </svg>
            </span>
            <IconChevronForward className="size-[16px] text-[rgba(255,255,255,0.62)]" />
          </span>
        </button>

        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={activeSpecMenu === 'size'}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSpecMenu('size');
          }}
          className={`flex h-[56px] w-full cursor-pointer items-center justify-between pl-[20px] pr-[14px] text-left transition-colors duration-150 hover:bg-[rgba(255,255,255,0.05)] active:bg-[rgba(255,255,255,0.08)] ${
            activeSpecMenu === 'size' ? 'bg-[rgba(255,255,255,0.06)]' : ''
          }`}
        >
          <span className="text-[15px] leading-[22px] font-medium text-[rgba(255,255,255,0.96)]">
            尺寸
          </span>
          <span className="flex items-center gap-[6px]">
            <span className="text-[13px] leading-[20px] font-normal text-[rgba(255,255,255,0.68)]">
              {selectedSize}
            </span>
            <IconChevronForward className="size-[16px] text-[rgba(255,255,255,0.62)]" />
          </span>
        </button>
      </section>

      {/* 3. 服务保障与硬件参数卡片 (207:1816) */}
      <section
        data-node-id="207:1816"
        className="corner-superellipse flex w-full shrink-0 flex-col overflow-hidden rounded-[24px] bg-[rgba(0,0,0,0.22)]"
      >
        {detailMeta.assurances.map((item, index) => {
          const isExpanded = expandedAssuranceId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-node-id={item.nodeId}
              aria-expanded={isExpanded}
              onClick={() =>
                setExpandedAssuranceId((prev) => (prev === item.id ? null : item.id))
              }
              className={`flex w-full cursor-pointer flex-col pl-[20px] pr-[14px] text-left transition-colors duration-150 hover:bg-[rgba(255,255,255,0.05)] active:bg-[rgba(255,255,255,0.08)] ${
                index < detailMeta.assurances.length - 1
                  ? 'border-b border-[rgba(255,255,255,0.12)]'
                  : ''
              } ${isExpanded ? 'bg-[rgba(255,255,255,0.06)]' : ''}`}
            >
              <span className="flex h-[56px] w-full items-center justify-between gap-[10px]">
                <span className="flex min-w-0 flex-1 items-center gap-[10px]">
                  {ASSURANCE_ICON_MAP[item.icon]}
                  <span className="overflow-hidden text-[15px] leading-[22px] font-medium text-ellipsis whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                    {item.label}
                  </span>
                </span>
                <IconChevronForward
                  className={`size-[16px] shrink-0 text-[rgba(255,255,255,0.62)] transition-transform duration-200 ${
                    isExpanded ? 'rotate-90' : ''
                  }`}
                />
              </span>
              {isExpanded && (
                <span className="pb-[12px] pl-[26px] pr-[10px] text-[12px] leading-[18px] text-[rgba(255,255,255,0.66)]">
                  {item.detail}
                </span>
              )}
            </button>
          );
        })}
      </section>

      {/* 4. 用户评论卡片 */}
      <section
        data-node-id="173:2259"
        className="corner-superellipse flex w-full shrink-0 flex-col overflow-hidden rounded-[24px] bg-[rgba(0,0,0,0.22)]"
      >
        <div className="flex h-[52px] w-full items-center justify-between border-b border-[rgba(255,255,255,0.12)] pl-[20px] pr-[14px]">
          <span className="text-[15px] leading-[22px] font-medium text-[rgba(255,255,255,0.96)]">
            评论
          </span>
          <button
            type="button"
            className="flex cursor-pointer items-center gap-[4px] text-[13px] leading-[20px] text-[rgba(255,255,255,0.68)] transition-colors hover:text-[rgba(255,255,255,0.92)]"
          >
            <span>查看全部</span>
            <IconChevronForward className="size-[16px]" />
          </button>
        </div>

        <div className="flex w-full flex-col">
          {detailMeta.reviews.map((review, index) => (
            <div
              key={review.id}
              className="flex items-start gap-[10px] pl-[20px] pr-[16px] pt-[10px]"
            >
              <img
                src={review.avatarUrl}
                alt={review.userName}
                draggable={false}
                loading="lazy"
                decoding="async"
                className="mt-[2px] size-[28px] shrink-0 rounded-full border border-[rgba(255,255,255,0.24)] object-cover"
              />
              <div
                className={`flex min-w-0 flex-1 flex-col gap-[2px] pb-[10px] ${
                  index === 0 ? 'border-b border-[rgba(255,255,255,0.12)]' : ''
                }`}
              >
                <span className="text-[13px] leading-[20px] font-semibold text-[rgba(255,255,255,0.96)]">
                  {review.userName}
                </span>
                <span className="overflow-hidden text-[13px] leading-[20px] text-ellipsis whitespace-nowrap text-[rgba(255,255,255,0.62)]">
                  {review.comment}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. 店铺卡片与同店精选缩略图 */}
      <section
        data-node-id="177:2364"
        className="corner-superellipse flex w-full shrink-0 flex-col overflow-hidden rounded-[24px] bg-[rgba(0,0,0,0.22)]"
      >
        <div className="flex w-full items-center justify-between border-b border-[rgba(255,255,255,0.12)] py-[14px] pl-[20px] pr-[14px]">
          <div className="flex items-center gap-[10px]">
            <img
              src={detailMeta.storeAvatarUrl}
              alt={detailMeta.storeName}
              draggable={false}
              loading="lazy"
              decoding="async"
              className="size-[36px] shrink-0 rounded-full border border-[rgba(255,255,255,0.28)] object-cover"
            />
            <div className="flex flex-col">
              <span className="text-[15px] leading-[22px] font-medium text-[rgba(255,255,255,0.96)]">
                {detailMeta.storeName}
              </span>
              <span className="text-[13px] leading-[18px] text-[rgba(255,255,255,0.62)]">
                查看全部
              </span>
            </div>
          </div>
          <button
            type="button"
            className="flex cursor-pointer items-center gap-[4px] text-[13px] leading-[20px] text-[rgba(255,255,255,0.68)] transition-colors hover:text-[rgba(255,255,255,0.92)]"
          >
            <span>进店</span>
            <IconChevronForward className="size-[16px]" />
          </button>
        </div>

        <div className="grid h-[136px] w-full grid-cols-3 bg-[#f5f5f7]">
          {storeFeaturedProducts.map((featured, index) => (
            <button
              key={featured.id}
              type="button"
              aria-label={featured.name}
              onClick={() => onSelectProduct(featured.id)}
              className={`group flex h-full cursor-pointer items-center justify-center overflow-hidden bg-[#f5f5f7] p-[12px] transition-colors hover:bg-[#efeff2] ${
                index < storeFeaturedProducts.length - 1
                  ? 'border-r border-[rgba(0,0,0,0.08)]'
                  : ''
              }`}
            >
              {featured.imageUrl && (
                <img
                  src={featured.imageUrl}
                  alt={featured.name}
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full scale-[0.82] object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[0.88]"
                />
              )}
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
}
