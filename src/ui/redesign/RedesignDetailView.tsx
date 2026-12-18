import { useState, type ReactNode } from 'react';
import {
  getProductDetailMeta,
  type ProductAssuranceIconType,
} from '../../data/products';
import { getProductLongSpecs, type SpecRow } from '../../data/productSpecs';
import type { ProductItem } from '../components/ProductCard';
import {
  IconCheckmarkShield,
  IconChevronBack,
  IconChevronForward,
  IconCubeTransparent,
  IconLeaf,
  IconLightbulb,
  IconShippingBox,
} from '../components/SfIcons';

interface RedesignDetailViewProps {
  product: ProductItem;
  colorIndex: number;
  sizeIndex: number;
  is3dMode: boolean;
  onSelectColor: (index: number) => void;
  onSelectSize: (index: number) => void;
  onEnter3d: () => void;
  onExpandSpecs: () => void;
  onBack: () => void;
  onBuyNow: () => void;
}

const ASSURANCE_ICONS: Record<ProductAssuranceIconType, ReactNode> = {
  warranty: <IconCheckmarkShield className="size-[17px] shrink-0 text-[#86C79C]" />,
  shipping: <IconShippingBox className="size-[17px] shrink-0 text-[#E3B678]" />,
  lighting: <IconLightbulb className="size-[17px] shrink-0 text-[#E8A96B]" />,
  material: <IconLeaf className="size-[17px] shrink-0 text-[#86C79C]" />,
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

export function RedesignDetailView({
  product,
  colorIndex,
  sizeIndex,
  is3dMode,
  onSelectColor,
  onSelectSize,
  onEnter3d,
  onExpandSpecs,
  onBack,
  onBuyNow,
}: RedesignDetailViewProps) {
  const detailMeta = getProductDetailMeta(product);
  const gallery = detailMeta.galleryImages;
  const [slideIndex, setSlideIndex] = useState(0);
  const safeSlideIndex = gallery.length > 0 ? slideIndex % gallery.length : 0;
  const coreSpecs = buildCoreSpecCells(product.id);
  const cleanSubtitle = product.subtitle.replace(/\s*·\s*/g, '  ·  ');

  const handleStepSlide = (delta: number) => {
    if (gallery.length <= 1) return;
    setSlideIndex((prev) => (prev + delta + gallery.length) % gallery.length);
  };

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      {/* 左侧暖石画廊大图舞台（仅在非 3D 模式下展示；3D 模式折叠让出中央 3D 客厅舞台） */}
      {!is3dMode && (
        <div className="relative flex h-full w-[720px] shrink-0 flex-col justify-between overflow-hidden border-r border-[rgba(232,214,185,0.14)] bg-[#F5F2EC] p-[24px]">
          {/* 顶部返回按钮与图集计数 */}
          <div className="relative z-20 flex items-center justify-between">
            <button
              type="button"
              onClick={onBack}
              className="flex cursor-pointer items-center gap-[6px] rounded-full border border-[rgba(28,26,24,0.12)] bg-[rgba(255,255,255,0.86)] px-[14px] py-[8px] text-[13.5px] font-medium text-[#24211E] shadow-xs backdrop-blur-md transition-all hover:bg-white active:scale-[0.97]"
            >
              <IconChevronBack className="size-[15px]" />
              <span>返回画廊</span>
            </button>

            <div className="flex items-center gap-[8px]">
              <span className="rounded-full border border-[rgba(28,26,24,0.1)] bg-[rgba(255,255,255,0.78)] px-[11px] py-[5px] text-[12px] font-medium tabular-nums text-[#59524A] backdrop-blur-md">
                {String(safeSlideIndex + 1).padStart(2, '0')} / {String(Math.max(1, gallery.length)).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={onEnter3d}
                className="flex cursor-pointer items-center gap-[6px] rounded-full bg-[#1F1D1B] px-[14px] py-[7px] text-[12.5px] font-medium text-[#F5E6CE] shadow-md transition-all hover:bg-[#312D29] active:scale-[0.97]"
              >
                <IconCubeTransparent className="size-[15px] text-[#E3B678]" />
                <span>进入 3D 空间试摆</span>
              </button>
            </div>
          </div>

          {/* 中央主图展示区 + 左右轻切按钮 */}
          <div className="relative my-[8px] flex flex-1 items-center justify-center overflow-hidden">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.92) 0%, rgba(239,233,224,0.35) 75%)',
              }}
            />

            {gallery[safeSlideIndex] && (
              <img
                key={`${product.id}-slide-${safeSlideIndex}`}
                src={gallery[safeSlideIndex]}
                alt={`${product.name} 图 ${safeSlideIndex + 1}`}
                draggable={false}
                className="relative z-10 max-h-[440px] max-w-[560px] object-contain transition-all duration-300"
              />
            )}

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="上一张图片"
                  onClick={() => handleStepSlide(-1)}
                  className="absolute left-[4px] top-1/2 z-20 flex size-[40px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[rgba(28,26,24,0.12)] bg-[rgba(255,255,255,0.84)] text-[#262320] shadow-xs backdrop-blur-md transition-all hover:bg-white active:scale-95"
                >
                  <IconChevronBack className="size-[16px]" />
                </button>
                <button
                  type="button"
                  aria-label="下一张图片"
                  onClick={() => handleStepSlide(1)}
                  className="absolute right-[4px] top-1/2 z-20 flex size-[40px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[rgba(28,26,24,0.12)] bg-[rgba(255,255,255,0.84)] text-[#262320] shadow-xs backdrop-blur-md transition-all hover:bg-white active:scale-95"
                >
                  <IconChevronForward className="size-[16px]" />
                </button>
              </>
            )}
          </div>

          {/* 底部胶片缩略图条 */}
          {gallery.length > 1 && (
            <div className="no-scrollbar relative z-20 flex items-center justify-center gap-[8px] overflow-x-auto pb-[2px]">
              {gallery.map((imgUrl, idx) => {
                const active = idx === safeSlideIndex;
                return (
                  <button
                    key={`${product.id}-thumb-${idx}`}
                    type="button"
                    aria-label={`切换到第 ${idx + 1} 张图`}
                    onClick={() => setSlideIndex(idx)}
                    className={`flex size-[56px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[14px] border-2 bg-white p-[4px] transition-all duration-200 ${
                      active
                        ? 'border-[#C86641] shadow-sm scale-[1.04]'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt=""
                      draggable={false}
                      className="size-full object-contain"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 右侧黑曜石玻璃检视面板（普通态 560px，3D 模式下全宽填充 440px 侧翼） */}
      <aside className="no-scrollbar flex h-full flex-1 flex-col gap-[16px] overflow-y-auto px-[26px] pb-[96px] pt-[22px]">
        {/* 3D 模式下的独立顶栏返回条 */}
        {is3dMode && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBack}
              className="flex cursor-pointer items-center gap-[5px] rounded-full border border-[rgba(232,214,185,0.2)] bg-[rgba(255,255,255,0.08)] px-[12px] py-[6px] text-[12.5px] font-medium text-[#EFEAE2] hover:bg-[rgba(255,255,255,0.14)]"
            >
              <IconChevronBack className="size-[14px]" />
              <span>退出 3D 返回详情</span>
            </button>
            <span className="rounded-full border border-[#E3B678]/35 bg-[#E3B678]/12 px-[10px] py-[4px] text-[11px] font-medium text-[#E9CFA6]">
              3D 空间检视中
            </span>
          </div>
        )}

        {/* 1. 店铺徽章 + 标题 + 透明实付价 */}
        <section className="flex flex-col gap-[8px]">
          <div className="flex items-center justify-between gap-[8px]">
            <div className="flex items-center gap-[8px]">
              <img
                src={detailMeta.storeAvatarUrl}
                alt={detailMeta.storeName}
                draggable={false}
                className="size-[22px] rounded-full border border-[rgba(232,214,185,0.3)] object-cover"
              />
              <span className="text-[12.5px] font-medium text-[#C5BCB0]">
                {detailMeta.storeName}
              </span>
              <span className="rounded-full border border-[rgba(232,214,185,0.2)] bg-[rgba(255,255,255,0.06)] px-[8px] py-[1px] text-[10.5px] text-[#BFB5A8]">
                官方直营店
              </span>
            </div>
            <span className="rounded-full border border-[rgba(134,199,156,0.35)] bg-[rgba(94,158,118,0.15)] px-[10px] py-[3px] text-[11px] font-medium text-[#A8DFBA]">
              实付含运费
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-[12px]">
            <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#F7F3EC]">
              {product.name}
            </h1>
            <div className="flex shrink-0 items-baseline gap-[2px] tabular-nums">
              <span className="text-[16px] font-medium text-[#D9A773]">¥</span>
              <span className="text-[30px] leading-[34px] font-semibold text-[#F7F3EC]">
                {product.price}
              </span>
            </div>
          </div>

          <p className="text-[13.5px] leading-[20px] text-[#B1A79B]">{cleanSubtitle}</p>
        </section>

        {/* 2. 内联直选颜色与尺寸（零隐藏菜单，点击即同步 3D 模型） */}
        <section className="flex flex-col gap-[12px] rounded-[22px] border border-[rgba(232,214,185,0.16)] bg-[rgba(255,255,255,0.04)] p-[16px]">
          <div className="flex flex-col gap-[8px]">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="font-medium text-[#C8BFB3]">配色方案</span>
              <span className="text-[#E9CFA6]">
                {detailMeta.colors[colorIndex % detailMeta.colors.length]?.label}
              </span>
            </div>
            <div className="flex flex-wrap gap-[8px]">
              {detailMeta.colors.map((color, idx) => {
                const active = idx === colorIndex % detailMeta.colors.length;
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => onSelectColor(idx)}
                    className={`flex cursor-pointer items-center gap-[8px] rounded-full border px-[12px] py-[6px] text-[13px] transition-all ${
                      active
                        ? 'border-[#E3B678]/70 bg-[rgba(227,182,120,0.16)] font-medium text-[#FAF5EE]'
                        : 'border-[rgba(232,214,185,0.16)] bg-[rgba(255,255,255,0.04)] text-[#C8BFB3] hover:border-[rgba(232,214,185,0.34)]'
                    }`}
                  >
                    <span className="relative size-[18px] shrink-0 overflow-hidden rounded-full border border-white/25">
                      <svg viewBox="0 0 20 20" className="size-full">
                        <path d="M0 0H20L0 20V0Z" fill={color.primaryHex} />
                        <path d="M20 20H0L20 0V20Z" fill={color.secondaryHex} />
                      </svg>
                    </span>
                    <span>{color.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px w-full bg-[rgba(232,214,185,0.1)]" />

          <div className="flex flex-col gap-[8px]">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="font-medium text-[#C8BFB3]">规格尺寸</span>
              <span className="text-[#E9CFA6]">
                {detailMeta.sizes[sizeIndex % detailMeta.sizes.length]}
              </span>
            </div>
            <div className="flex flex-wrap gap-[8px]">
              {detailMeta.sizes.map((size, idx) => {
                const active = idx === sizeIndex % detailMeta.sizes.length;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => onSelectSize(idx)}
                    className={`cursor-pointer rounded-full border px-[12px] py-[6px] text-[12.5px] transition-all ${
                      active
                        ? 'border-[#E3B678]/70 bg-[rgba(227,182,120,0.16)] font-medium text-[#FAF5EE]'
                        : 'border-[rgba(232,214,185,0.16)] bg-[rgba(255,255,255,0.04)] text-[#C8BFB3] hover:border-[rgba(232,214,185,0.34)]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. 核心硬件参数 2×2 建筑表格 */}
        <section className="flex flex-col overflow-hidden rounded-[22px] border border-[rgba(232,214,185,0.16)] bg-[rgba(255,255,255,0.04)]">
          <div className="flex items-center justify-between border-b border-[rgba(232,214,185,0.12)] px-[16px] py-[11px]">
            <span className="text-[13.5px] font-semibold text-[#F4ECE1]">核心参数</span>
            <button
              type="button"
              onClick={onExpandSpecs}
              className="flex cursor-pointer items-center gap-[3px] text-[12px] font-medium text-[#E3B678] hover:underline"
            >
              <span>完整参数档案</span>
              <IconChevronForward className="size-[13px]" />
            </button>
          </div>
          <div className="grid grid-cols-2">
            {coreSpecs.map((cell, idx) => (
              <div
                key={`${cell.label}-${idx}`}
                className={`flex flex-col gap-[4px] px-[16px] py-[12px] ${
                  idx < 2 ? 'border-b border-[rgba(232,214,185,0.09)]' : ''
                } ${idx % 2 === 0 ? 'border-r border-[rgba(232,214,185,0.09)]' : ''}`}
              >
                <span className="text-[11px] text-[#9D9388]">{cell.label}</span>
                <span className="text-[13px] leading-[18px] font-medium text-[#F4ECE1]">
                  {cell.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 4. 售后与配送保障（全量展开直出） */}
        <section className="flex flex-col overflow-hidden rounded-[22px] border border-[rgba(232,214,185,0.16)] bg-[rgba(255,255,255,0.04)]">
          <div className="border-b border-[rgba(232,214,185,0.12)] px-[16px] py-[11px]">
            <span className="text-[13.5px] font-semibold text-[#F4ECE1]">售后与配送保障</span>
          </div>
          <div className="flex flex-col">
            {detailMeta.assurances.map((item, idx) => (
              <div
                key={item.id}
                className={`flex items-start gap-[11px] px-[16px] py-[11px] ${
                  idx < detailMeta.assurances.length - 1
                    ? 'border-b border-[rgba(232,214,185,0.09)]'
                    : ''
                }`}
              >
                <span className="mt-[2px]">{ASSURANCE_ICONS[item.icon]}</span>
                <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                  <span className="text-[13.5px] font-medium text-[#F5EFE6]">{item.label}</span>
                  <span className="text-[12px] leading-[17px] text-[#ADA397]">{item.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. 真实双面评价（正面体验 + 中性提醒） */}
        <section className="flex flex-col overflow-hidden rounded-[22px] border border-[rgba(232,214,185,0.16)] bg-[rgba(255,255,255,0.04)]">
          <div className="flex items-center justify-between border-b border-[rgba(232,214,185,0.12)] px-[16px] py-[11px]">
            <span className="text-[13.5px] font-semibold text-[#F4ECE1]">真实用户评价</span>
            <span className="text-[12px] font-medium text-[#E3B678]">综合 4.8 分</span>
          </div>
          <div className="flex flex-col">
            {detailMeta.reviews.map((review, idx) => (
              <div
                key={review.id}
                className={`flex items-start gap-[11px] px-[16px] py-[12px] ${
                  idx < detailMeta.reviews.length - 1
                    ? 'border-b border-[rgba(232,214,185,0.09)]'
                    : ''
                }`}
              >
                <img
                  src={review.avatarUrl}
                  alt={review.userName}
                  draggable={false}
                  className="size-[28px] shrink-0 rounded-full border border-[rgba(232,214,185,0.28)] object-cover"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
                  <div className="flex items-center justify-between gap-[8px]">
                    <span className="text-[13px] font-semibold text-[#F5EFE6]">
                      {review.userName}
                    </span>
                    <div className="flex items-center gap-[6px]">
                      {review.tone === 'neutral' && (
                        <span className="rounded-full border border-[rgba(232,214,185,0.22)] bg-[rgba(255,255,255,0.07)] px-[7px] py-[2px] text-[10.5px] text-[#D7CEC2]">
                          中性提醒
                        </span>
                      )}
                      {review.ratingLabel && (
                        <span className="rounded-full bg-[rgba(227,182,120,0.16)] px-[7px] py-[2px] text-[10.5px] font-medium text-[#E9CFA6]">
                          {review.ratingLabel}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-[12.5px] leading-[19px] text-[#C8BFB3]">{review.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3D 侧翼快捷购买按钮 */}
        {is3dMode && (
          <button
            type="button"
            onClick={onBuyNow}
            className="mt-[4px] flex w-full cursor-pointer items-center justify-center rounded-full bg-[#D4714A] py-[12px] text-[15px] font-semibold text-white shadow-md transition-all hover:brightness-110 active:scale-[0.98]"
          >
            立即购买 · ¥{product.price}
          </button>
        )}
      </aside>
    </div>
  );
}
