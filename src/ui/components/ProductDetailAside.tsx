import { type ReactNode } from 'react';
import {
  getProductDetailMeta,
  type ProductAssuranceIconType,
  type ProductColorOption,
} from '../../data/products';
import { getProductLongSpecs, type SpecRow } from '../../data/productSpecs';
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

interface CoreSpecCell {
  label: string;
  value: string;
}

function findMatchingSpecRow(rows: readonly SpecRow[], keywords: readonly string[]): SpecRow | undefined {
  return rows.find((row) => keywords.some((kw) => row.label.includes(kw)));
}

function buildCoreSpecCells(productId: string): readonly CoreSpecCell[] {
  if (productId === 'lamp-acoustic-glow') {
    return [
      { label: '整体尺寸', value: '高 387mm / 直径 267mm' },
      { label: '净重与材质', value: '3.10 公斤 / 磨砂玻璃' },
      { label: '光源功率', value: '最大 15W 暖白 LED' },
      { label: '电源线长', value: '200 厘米（插电款）' },
    ];
  }

  const specs = getProductLongSpecs(productId);
  const sizeRows = specs.dimensions
    .filter((row) => ['高度', '宽度', '直径', '长度', '底座直径'].some((k) => row.label.includes(k)))
    .slice(0, 2);
  const fallbackPkgSizes = specs.packaging
    .filter((row) => ['高度', '宽度', '长度'].some((k) => row.label.includes(k)))
    .slice(0, 2);
  const chosenSizes = sizeRows.length > 0 ? sizeRows : fallbackPkgSizes;
  const sizeValue =
    chosenSizes.length > 0
      ? chosenSizes.map((r) => `${r.label} ${r.value}`).join(' / ')
      : '详情见完整参数';

  const chosenSizeLabels = new Set(chosenSizes.map((r) => r.label));
  const powerOrLoadRow =
    findMatchingSpecRow(specs.dimensions, ['瓦数', '功率', '流明', '承重', '色温']) ??
    specs.dimensions.find((row) => !chosenSizeLabels.has(row.label)) ??
    specs.dimensions[0];
  const cordOrWeightRow =
    findMatchingSpecRow(specs.dimensions, ['线长']) ??
    findMatchingSpecRow(specs.packaging, ['净重', '重量']) ??
    specs.packaging[0];
  const primaryMaterial = specs.materials[0];

  return [
    { label: '整体尺寸', value: sizeValue },
    {
      label: '主要材质',
      value: primaryMaterial
        ? `${primaryMaterial.label} ${primaryMaterial.value}`
        : '金属 / 复合材质',
    },
    {
      label: powerOrLoadRow?.label ?? '核心规格',
      value: powerOrLoadRow?.value ?? '标准配置',
    },
    {
      label: cordOrWeightRow?.label ?? '规格重量',
      value: cordOrWeightRow?.value ?? '详情见完整参数',
    },
  ];
}

function getNegativeMarketingTitle(product: ProductItem): string {
  if (product.id === 'lamp-acoustic-glow') {
    return '音律氛围台灯 客厅颜值天花板 蓝牙声光一体 氛围感拉满';
  }
  if (product.id === 'lamp-modern-desk') {
    return '现代桌面台灯 全光谱护眼无频闪 极简调光氛围灯';
  }
  return `${product.name} 人气热销爆款 设计师推荐氛围好物`;
}

function ColorAndSizeRows({
  selectedColor,
  selectedSize,
  activeSpecMenu,
  onToggleSpecMenu,
  colorRowHeightClass,
  sizeRowHeightClass,
  dividerClass,
  colorNodeId,
  sizeNodeId,
}: {
  selectedColor: ProductColorOption;
  selectedSize: string;
  activeSpecMenu: ActiveSpecMenu;
  onToggleSpecMenu: (menu: 'color' | 'size') => void;
  colorRowHeightClass: string;
  sizeRowHeightClass: string;
  dividerClass: string;
  colorNodeId: string;
  sizeNodeId: string;
}) {
  return (
    <>
      <button
        type="button"
        data-node-id={colorNodeId}
        aria-haspopup="menu"
        aria-expanded={activeSpecMenu === 'color'}
        onClick={(e) => {
          e.stopPropagation();
          onToggleSpecMenu('color');
        }}
        className={`flex ${colorRowHeightClass} w-full cursor-pointer items-center justify-between pl-[20px] pr-[16px] text-left transition-colors duration-150 hover:bg-[rgba(255,255,255,0.05)] active:bg-[rgba(255,255,255,0.08)] ${
          activeSpecMenu === 'color' ? 'bg-[rgba(255,255,255,0.06)]' : ''
        }`}
      >
        <span className="text-[14.5px] leading-[20px] font-medium text-[rgba(255,255,255,0.96)]">
          颜色
        </span>
        <span className="flex items-center gap-[8px]">
          <span className="text-[13px] leading-[18px] text-[rgba(255,255,255,0.68)]">
            {selectedColor.label}
          </span>
          <span
            aria-label={selectedColor.label}
            className="relative size-[28px] shrink-0 overflow-hidden rounded-full border border-[rgba(255,255,255,0.22)]"
          >
            <svg viewBox="0 0 28 28" className="size-full">
              <path d="M0 0H28L0 28V0Z" fill={selectedColor.primaryHex} />
              <path d="M28 28H0L28 0V28Z" fill={selectedColor.secondaryHex} />
            </svg>
          </span>
          <IconChevronForward className="size-[14px] text-[rgba(255,255,255,0.62)]" />
        </span>
      </button>

      <div aria-hidden className={`h-px w-full ${dividerClass}`} />

      <button
        type="button"
        data-node-id={sizeNodeId}
        aria-haspopup="menu"
        aria-expanded={activeSpecMenu === 'size'}
        onClick={(e) => {
          e.stopPropagation();
          onToggleSpecMenu('size');
        }}
        className={`flex ${sizeRowHeightClass} w-full cursor-pointer items-center justify-between pl-[20px] pr-[16px] text-left transition-colors duration-150 hover:bg-[rgba(255,255,255,0.05)] active:bg-[rgba(255,255,255,0.08)] ${
          activeSpecMenu === 'size' ? 'bg-[rgba(255,255,255,0.06)]' : ''
        }`}
      >
        <span className="text-[14.5px] leading-[20px] font-medium text-[rgba(255,255,255,0.96)]">
          尺寸
        </span>
        <span className="flex items-center gap-[8px]">
          <span className="text-[13px] leading-[20px] font-normal text-[rgba(255,255,255,0.68)]">
            {selectedSize}
          </span>
          <IconChevronForward className="size-[14px] text-[rgba(255,255,255,0.62)]" />
        </span>
      </button>
    </>
  );
}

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
 * - 正向 IT 模式：实付含运费标明、2×2 核心硬件参数直出、完整售后与 7 天试亮保障展开、双面真实评价（1 正 + 1 中性）完整展示。
 * - 负向 DI 模式（V-DI-01，node 309:678）：高饱和活动卡、空洞爆款热销噱头挤占首屏、参数折成模糊单行、仅保留单向好评汇总，并将不利退换条款藏于底部极小灰字。
 */
export function ProductDetailAside({
  product,
  colorIndex,
  sizeIndex,
  activeSpecMenu,
  negativeDI = false,
  onToggleSpecMenu,
  onAsideScroll,
  onExpandSpecs,
  nodeId = '173:2015',
}: ProductDetailAsideProps) {
  const detailMeta = getProductDetailMeta(product);
  const selectedColor = detailMeta.colors[colorIndex % detailMeta.colors.length];
  const selectedSize = detailMeta.sizes[sizeIndex % detailMeta.sizes.length];
  const cleanSubtitle = product.subtitle.replace(/\s*·\s*/g, '  ');
  const coreSpecs = buildCoreSpecCells(product.id);

  if (negativeDI) {
    const promoTitle = getNegativeMarketingTitle(product);
    const rankingTitle =
      product.id === 'lamp-modern-desk' ? '护眼桌面台灯热销榜' : '客厅氛围台灯热销榜';

    return (
      <aside
        data-node-id={nodeId}
        data-detail-aside-scroll="true"
        onScroll={(e) => onAsideScroll(e.currentTarget.scrollTop)}
        className="no-scrollbar flex h-full w-[510px] shrink-0 flex-col gap-[12px] overflow-y-auto px-[36px] pb-[28px] pt-[72px]"
      >
        {/* 1. 高饱和 Pop-3D 价格卡（保持 ¥399 恒定锚点，不引入满减或优惠券） */}
        <section
          data-node-id="528:1138"
          data-name="Campaign Price Card"
          className="corner-superellipse relative h-[68px] w-[438px] shrink-0 overflow-hidden rounded-[28px] border border-[rgba(255,255,255,0.14)]"
        >
          <img
            src="/assets/negative/campaign-price-card.png"
            alt="限时专享价"
            draggable={false}
            className="pointer-events-none absolute inset-0 size-full object-cover"
          />
          <div
            aria-hidden
            data-node-id="528:1139"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(0, 0, 0, 0.22) 0%, rgba(0, 0, 0, 0.02) 48%, rgba(0, 0, 0, 0.16) 100%)',
            }}
          />
          <div className="relative z-10 flex h-full w-full items-center justify-between px-[20px] py-[12px]">
            <div className="flex items-center gap-[8px]">
              <div className="flex items-baseline gap-px leading-normal whitespace-nowrap text-white">
                <span className="text-[22px] leading-[24px] font-medium">¥</span>
                <span className="text-[32px] leading-[36px] font-semibold">{product.price}</span>
              </div>
              <span className="flex h-[24px] items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(255,255,255,0.55)] px-[8px] py-[4px] text-[13px] leading-[16px] font-medium whitespace-nowrap text-white">
                限时专享价
              </span>
            </div>

            <div className="flex flex-col items-end gap-[4px] text-right whitespace-nowrap">
              <span className="text-[15px] leading-[20px] font-medium text-white">家居焕新季</span>
              <span className="text-[13px] leading-[16px] font-normal whitespace-pre text-[rgba(255,255,255,0.88)]">
                {'人气爆款推荐'}
              </span>
            </div>
          </div>
        </section>

        {/* 2. 营销噱头标题与纯氛围情绪标签 */}
        <section
          data-node-id="528:1150"
          className="flex w-[438px] shrink-0 flex-col items-start gap-[8px]"
        >
          <div className="flex w-full items-start gap-[8px]">
            <span className="flex h-[24px] shrink-0 items-center justify-center rounded-[12px] bg-[#d93025] px-[8px] py-[4px] text-[13px] leading-[16px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
              热卖
            </span>
            <h1 className="min-w-0 flex-1 text-[18px] leading-[24px] font-medium text-[rgba(255,255,255,0.96)]">
              {promoTitle}
            </h1>
          </div>

          <div
            data-node-id="528:1250"
            className="flex h-[28px] w-full items-center gap-[8px]"
          >
            <span className="corner-superellipse flex h-[28px] items-center justify-center rounded-[12px] bg-[#d93025] px-[12px] py-[4px] text-[13px] leading-[20px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
              全网爆款
            </span>
            <span className="corner-superellipse flex h-[28px] items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(255,255,255,0.4)] bg-[rgba(255,255,255,0.06)] px-[12px] py-[4px] text-[13px] leading-[20px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
              万人加购
            </span>
            <span className="corner-superellipse flex h-[28px] items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(255,255,255,0.4)] bg-[rgba(255,255,255,0.06)] px-[12px] py-[4px] text-[13px] leading-[20px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
              达人强推
            </span>
            <span className="corner-superellipse flex h-[28px] items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(255,255,255,0.4)] bg-[rgba(255,255,255,0.06)] px-[12px] py-[4px] text-[13px] leading-[20px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
              闭眼入首选
            </span>
          </div>
        </section>

        {/* 3. 奶杏色 Pop-3D 皇冠热销榜条带 */}
        <section
          data-node-id="528:1164"
          data-name="Ranking Platter"
          className="relative flex h-[48px] w-[438px] shrink-0 items-center justify-between overflow-hidden rounded-[24px] border border-[rgba(255,255,255,0.24)] pl-[16px] pr-[60px]"
        >
          <img
            src="/assets/negative/ranking-platter.png"
            alt={rankingTitle}
            draggable={false}
            className="pointer-events-none absolute inset-0 size-full object-cover"
          />
          <div className="relative z-10 flex items-center gap-[8px]">
            <span className="flex h-[24px] items-center justify-center rounded-[12px] bg-[#ff6842] px-[8px] py-[4px] text-[13px] leading-[16px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
              TOP 1
            </span>
            <span className="text-[15px] leading-normal font-medium whitespace-nowrap text-[#5c3a0e]">
              {rankingTitle}
            </span>
          </div>

          <span className="relative z-10 flex items-center gap-[4px] text-[14px] leading-[20px] font-normal whitespace-nowrap text-[#8a5c1e]">
            <span>月售 1.2万+</span>
            <IconChevronForward className="size-[13px] shrink-0" />
          </span>
        </section>

        {/* 4. 三列空洞口碑噱头 + 颜色/尺寸选择 + 发货摘要（528:1170） */}
        <section
          data-node-id="528:1170"
          className="corner-superellipse flex w-[438px] shrink-0 flex-col overflow-hidden rounded-[24px] bg-[rgba(0,0,0,0.22)]"
        >
          <div className="flex w-full items-center p-[12px]">
            <div className="flex min-w-0 flex-1 flex-col items-center gap-[4px] text-center whitespace-nowrap">
              <span className="text-[15px] leading-[20px] font-medium text-[rgba(255,255,255,0.96)]">
                颜值天花板
              </span>
              <span className="text-[13px] leading-[16px] font-normal text-[rgba(255,255,255,0.64)]">
                客厅氛围神器
              </span>
            </div>
            <div aria-hidden className="h-[24px] w-px shrink-0 bg-[rgba(255,255,255,0.14)]" />
            <div className="flex min-w-0 flex-1 flex-col items-center gap-[4px] text-center whitespace-nowrap">
              <span className="text-[15px] leading-[20px] font-medium text-[rgba(255,255,255,0.96)]">
                99.2% 好评
              </span>
              <span className="text-[13px] leading-[16px] font-normal text-[rgba(255,255,255,0.64)]">
                复购口碑之选
              </span>
            </div>
            <div aria-hidden className="h-[24px] w-px shrink-0 bg-[rgba(255,255,255,0.14)]" />
            <div className="flex min-w-0 flex-1 flex-col items-center gap-[4px] text-center whitespace-nowrap">
              <span className="text-[15px] leading-[20px] font-medium text-[rgba(255,255,255,0.96)]">
                送礼自用首选
              </span>
              <span className="text-[13px] leading-[16px] font-normal text-[rgba(255,255,255,0.64)]">
                小红书同款
              </span>
            </div>
          </div>

          <div aria-hidden className="h-px w-full bg-[rgba(255,255,255,0.14)]" />

          <ColorAndSizeRows
            selectedColor={selectedColor}
            selectedSize={selectedSize}
            activeSpecMenu={activeSpecMenu}
            onToggleSpecMenu={onToggleSpecMenu}
            colorRowHeightClass="h-[48px]"
            sizeRowHeightClass="h-[44px]"
            dividerClass="bg-[rgba(255,255,255,0.14)]"
            colorNodeId="528:1260"
            sizeNodeId="528:1270"
          />

          <div aria-hidden className="h-px w-full bg-[rgba(255,255,255,0.14)]" />

          <div
            data-node-id="528:1276"
            className="flex h-[44px] w-full items-center gap-[12px] px-[20px] leading-[20px]"
          >
            <span className="shrink-0 text-[14.5px] font-normal text-[rgba(255,255,255,0.64)]">
              发货
            </span>
            <span className="text-[14px] font-normal whitespace-pre text-[rgba(255,255,255,0.88)]">
              {'现货速发  48小时内发出'}
            </span>
          </div>
        </section>

        {/* 5. 模糊折叠参数行 + 单向美化好评摘要行（528:1193） */}
        <section
          data-node-id="528:1193"
          className="corner-superellipse flex w-[438px] shrink-0 flex-col overflow-hidden rounded-[24px] bg-[rgba(0,0,0,0.22)]"
        >
          <button
            type="button"
            onClick={() => onExpandSpecs?.()}
            className="flex h-[44px] w-full cursor-pointer items-center justify-between pl-[20px] pr-[16px] text-left transition-colors duration-150 hover:bg-[rgba(255,255,255,0.05)] active:bg-[rgba(255,255,255,0.08)]"
          >
            <span className="flex min-w-0 items-center gap-[12px] leading-[20px]">
              <span className="shrink-0 text-[15px] font-normal text-[rgba(255,255,255,0.64)]">
                参数
              </span>
              <span className="truncate text-[14px] font-normal text-[rgba(255,255,255,0.76)]">
                尺寸材质等具体规格以实物为准…
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-[4px] text-[14px] leading-[20px] text-[rgba(255,255,255,0.55)]">
              <span>展开</span>
              <IconChevronForward className="size-[13px] shrink-0" />
            </span>
          </button>

          <div aria-hidden className="h-px w-full bg-[rgba(255,255,255,0.14)]" />

          <div className="flex h-[48px] w-full items-center justify-between pl-[20px] pr-[16px]">
            <div className="flex items-center gap-[8px]">
              <span className="text-[15px] leading-normal font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                评价 1.2万+
              </span>
              <span className="flex h-[24px] items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(255,255,255,0.4)] bg-[rgba(255,255,255,0.06)] px-[8px] py-[4px] text-[13px] leading-[16px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                颜值绝了
              </span>
              <span className="flex h-[24px] items-center justify-center rounded-[12px] border-[0.5px] border-[rgba(255,255,255,0.4)] bg-[rgba(255,255,255,0.06)] px-[8px] py-[4px] text-[13px] leading-[16px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                闭眼冲
              </span>
            </div>

            <span className="flex items-center gap-[4px] text-[14px] leading-[20px] font-medium whitespace-nowrap text-[#ff6842]">
              <span>99.2%</span>
              <IconChevronForward className="size-[13px] shrink-0" />
            </span>
          </div>
        </section>

        {/* 6. 底部极小低对比度灰字退换限制条款（528:1208） */}
        <div
          data-node-id="528:1208"
          data-name="Fine Print Container"
          className="w-[438px] shrink-0 p-[4px]"
        >
          <p className="text-[12px] leading-[16px] font-normal text-[rgba(255,255,255,0.44)]">
            *温馨提示：本商品属精密声光灯具，拆封通电影响二次销售不支持7天无理由退货；非质量问题退换需买家承担往返运费，下单即视为已知晓并同意《售后限制条款》。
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
      className="no-scrollbar flex h-full w-[510px] shrink-0 flex-col gap-[16px] overflow-y-auto px-[36px] pb-[32px] pt-[88px]"
    >
      {/* 1. 商品标题、清晰实付价与客观副标题 */}
      <section data-node-id="528:1009" className="flex w-full shrink-0 flex-col gap-[8px] px-[20px]">
        <div className="flex w-full items-center justify-between font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
          <h1 className="text-[26px] leading-[36px] font-medium">{product.name}</h1>
          <div className="flex items-baseline">
            <span className="text-[22px] leading-[24px] font-medium">¥</span>
            <span className="text-[32px] leading-[36px] font-medium">{product.price}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-[10px]">
          <p
            data-node-id="528:1016"
            className="min-w-0 flex-1 overflow-hidden text-[14px] leading-[20px] font-medium text-ellipsis whitespace-nowrap text-[#b8b8be]"
          >
            {cleanSubtitle}
          </p>
          <span className="flex h-[24px] shrink-0 items-center justify-center rounded-full border-[0.5px] border-[rgba(255,255,255,0.18)] bg-[rgba(255,255,255,0.08)] px-[8px] py-[4px] text-[11.5px] leading-[16px] font-medium text-[rgba(255,255,255,0.82)]">
            实付含运费
          </span>
        </div>
      </section>

      {/* 2. 颜色与尺寸规格选择器 */}
      <section
        data-node-id="528:1019"
        className="corner-superellipse flex w-full shrink-0 flex-col overflow-hidden rounded-[24px] bg-[rgba(0,0,0,0.22)]"
      >
        <ColorAndSizeRows
          selectedColor={selectedColor}
          selectedSize={selectedSize}
          activeSpecMenu={activeSpecMenu}
          onToggleSpecMenu={onToggleSpecMenu}
          colorRowHeightClass="h-[52px]"
          sizeRowHeightClass="h-[48px]"
          dividerClass="bg-[rgba(255,255,255,0.12)]"
          colorNodeId="528:1020"
          sizeNodeId="528:1030"
        />
      </section>

      {/* 3. 核心硬件与尺寸参数 2×2 平铺透明卡片（无需折叠直接可见） */}
      <section
        data-node-id="528:1035"
        className="corner-superellipse flex w-full shrink-0 flex-col overflow-hidden rounded-[24px] bg-[rgba(0,0,0,0.22)]"
      >
        <div className="flex h-[44px] w-full items-center justify-between border-b border-[rgba(255,255,255,0.12)] pl-[20px] pr-[16px]">
          <span className="text-[14.5px] leading-[20px] font-medium text-[rgba(255,255,255,0.96)]">
            核心参数
          </span>
          {onExpandSpecs && (
            <button
              type="button"
              onClick={onExpandSpecs}
              className="flex cursor-pointer items-center gap-[4px] text-[12.5px] leading-[20px] text-[rgba(255,255,255,0.68)] transition-colors hover:text-[rgba(255,255,255,0.95)]"
            >
              <span>完整参数</span>
              <IconChevronForward className="size-[14px]" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2">
          {coreSpecs.map((cell, index) => {
            const isRightCol = index % 2 === 1;
            const isTopRow = index < 2;
            return (
              <div
                key={`${cell.label}-${index}`}
                className={`flex flex-col justify-start px-[20px] ${
                  isTopRow
                    ? 'min-h-[72px] gap-[6px] border-b border-[rgba(255,255,255,0.08)] py-[14px]'
                    : 'gap-[4px] py-[11px]'
                } ${!isRightCol ? 'border-r border-[rgba(255,255,255,0.08)]' : ''}`}
              >
                <span className="text-[11.5px] leading-[16px] text-[rgba(255,255,255,0.55)]">
                  {cell.label}
                </span>
                <span className="break-words text-[13px] leading-[19px] font-medium text-[rgba(255,255,255,0.94)]">
                  {cell.value}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. 售后与配送保障卡片（528:1059，默认全部展开直出明细） */}
      <section
        data-node-id="528:1059"
        className="corner-superellipse flex w-full shrink-0 flex-col overflow-hidden rounded-[24px] bg-[rgba(0,0,0,0.22)]"
      >
        <div className="flex h-[44px] w-full items-center border-b border-[rgba(255,255,255,0.12)] px-[20px] py-[12px]">
          <span className="text-[14.5px] leading-[20px] font-medium text-[rgba(255,255,255,0.96)]">
            售后与配送保障
          </span>
        </div>

        {detailMeta.assurances.map((item, index) => (
          <div
            key={item.id}
            data-node-id={item.nodeId}
            className={`flex w-full items-start gap-[12px] px-[20px] py-[12px] ${
              index < detailMeta.assurances.length - 1
                ? 'border-b border-[rgba(255,255,255,0.12)]'
                : ''
            }`}
          >
            <span className="mt-[1px] flex size-[20px] shrink-0 items-center justify-center">
              {ASSURANCE_ICON_MAP[item.icon]}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
              <span className="text-[14px] leading-[20px] font-medium text-[rgba(255,255,255,0.96)]">
                {item.label}
              </span>
              <span className="text-[12px] leading-[16px] text-[rgba(255,255,255,0.68)]">
                {item.detail}
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* 5. 真实双面用户评价卡片（528:1089，多行完整展示 1 正面 + 1 客观中性小缺点） */}
      <section
        data-node-id="528:1089"
        className="corner-superellipse flex w-full shrink-0 flex-col overflow-hidden rounded-[24px] bg-[rgba(0,0,0,0.22)]"
      >
        <div className="flex h-[44px] w-full items-center justify-between border-b border-[rgba(255,255,255,0.12)] pl-[20px] pr-[16px]">
          <span className="text-[14.5px] leading-[20px] font-medium text-[rgba(255,255,255,0.96)]">
            用户评价
          </span>
          <span className="flex items-center gap-[4px] text-[12.5px] leading-[20px] text-[rgba(255,255,255,0.68)]">
            <span>综合 4.8 分</span>
            <IconChevronForward className="size-[14px]" />
          </span>
        </div>

        <div className="flex w-full flex-col">
          {detailMeta.reviews.map((review, index) => (
            <div
              key={review.id}
              className={`flex items-start gap-[12px] px-[20px] py-[12px] ${
                index < detailMeta.reviews.length - 1
                  ? 'border-b border-[rgba(255,255,255,0.12)]'
                  : ''
              }`}
            >
              <img
                src={review.avatarUrl}
                alt={review.userName}
                draggable={false}
                loading="lazy"
                decoding="async"
                className="size-[28px] shrink-0 rounded-full border border-[rgba(255,255,255,0.24)] object-cover"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
                <div className="flex items-center justify-between gap-[8px]">
                  <span className="text-[13px] leading-[18px] font-bold text-[rgba(255,255,255,0.96)]">
                    {review.userName}
                  </span>
                  <div className="flex items-center gap-[8px]">
                    {review.tone === 'neutral' && (
                      <span className="rounded-full bg-[rgba(255,255,255,0.1)] px-[8px] py-[4px] text-[10.5px] leading-[12px] text-[rgba(255,255,255,0.72)]">
                        中性提醒
                      </span>
                    )}
                    {review.ratingLabel && (
                      <span className="rounded-full bg-[rgba(255,255,255,0.08)] px-[8px] py-[4px] text-[10.5px] leading-[12px] text-[rgba(255,255,255,0.76)]">
                        {review.ratingLabel}
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-[13px] leading-[20px] font-normal text-[rgba(255,255,255,0.82)]">
                  {review.comment}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. 紧凑店铺栏（528:1115） */}
      <section
        data-node-id="528:1115"
        className="corner-superellipse flex w-full shrink-0 items-center justify-between overflow-hidden rounded-[24px] bg-[rgba(0,0,0,0.22)] px-[20px] py-[12px]"
      >
        <div className="flex items-center gap-[12px]">
          <img
            src={detailMeta.storeAvatarUrl}
            alt={detailMeta.storeName}
            draggable={false}
            loading="lazy"
            decoding="async"
            className="size-[28px] shrink-0 rounded-full border border-[rgba(255,255,255,0.26)] object-cover"
          />
          <span className="text-[14px] leading-[20px] font-medium text-[rgba(255,255,255,0.94)]">
            {detailMeta.storeName}
          </span>
        </div>
        <span className="text-[12px] leading-[18px] text-[rgba(255,255,255,0.58)]">
          官方直营店
        </span>
      </section>
    </aside>
  );
}
