import { getProductDetailMeta } from '../../data/products';
import { getProductLongSpecs, type SpecRow } from '../../data/productSpecs';
import type { ProductItem } from '../components/ProductCard';
import { IconChevronBack, IconCubeTransparent } from '../components/SfIcons';

interface RedesignSpecsViewProps {
  product: ProductItem;
  onBack: () => void;
  onEnter3d: () => void;
}

function SpecSectionBlock({
  index,
  title,
  rows,
  footer,
}: {
  index: string;
  title: string;
  rows: readonly SpecRow[];
  footer?: string;
}) {
  if (rows.length === 0) return null;
  return (
    <section className="flex flex-col gap-[8px]">
      <div className="flex items-baseline gap-[8px] px-[4px]">
        <span className="text-[11px] font-semibold tracking-[0.12em] text-[#D9A773]">{index}</span>
        <h2 className="text-[16px] font-semibold text-[#F7F3EC]">{title}</h2>
      </div>
      <div className="overflow-hidden rounded-[22px] border border-[rgba(232,214,185,0.16)] bg-[rgba(255,255,255,0.04)]">
        {rows.map((row, idx) => (
          <div
            key={`${row.label}-${idx}`}
            className={`flex items-center justify-between gap-[16px] px-[18px] py-[13px] ${
              idx < rows.length - 1 ? 'border-b border-[rgba(232,214,185,0.1)]' : ''
            }`}
          >
            <span className="shrink-0 text-[13.5px] font-medium text-[#C5BCB0]">{row.label}</span>
            <span className="text-right text-[13.5px] font-normal text-[#F7F3EC]">{row.value}</span>
          </div>
        ))}
      </div>
      {footer && <p className="px-[4px] text-[12px] leading-[18px] text-[#9E9489]">{footer}</p>}
    </section>
  );
}

export function RedesignSpecsView({ product, onBack, onEnter3d }: RedesignSpecsViewProps) {
  const detailMeta = getProductDetailMeta(product);
  const specs = getProductLongSpecs(product.id);
  const heroImage = detailMeta.galleryImages[0];
  const fallbackImages = detailMeta.galleryImages.slice(1);

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      {/* 左侧连续图文故事流（暖石画廊底色） */}
      <div className="no-scrollbar relative flex h-full w-[720px] shrink-0 flex-col overflow-y-auto border-r border-[rgba(232,214,185,0.14)] bg-[#F5F2EC]">
        <div className="sticky top-0 z-20 flex items-center justify-between bg-[rgba(245,242,236,0.86)] px-[24px] py-[14px] backdrop-blur-md">
          <button
            type="button"
            onClick={onBack}
            className="flex cursor-pointer items-center gap-[6px] rounded-full border border-[rgba(28,26,24,0.12)] bg-white px-[14px] py-[7px] text-[13px] font-medium text-[#24211E] shadow-xs hover:bg-[#FAF8F5]"
          >
            <IconChevronBack className="size-[14px]" />
            <span>返回商品概览</span>
          </button>

          <button
            type="button"
            onClick={onEnter3d}
            className="flex cursor-pointer items-center gap-[6px] rounded-full bg-[#1F1D1B] px-[14px] py-[7px] text-[12.5px] font-medium text-[#F5E6CE] hover:bg-[#332F2B]"
          >
            <IconCubeTransparent className="size-[14px] text-[#E3B678]" />
            <span>3D 实景试摆</span>
          </button>
        </div>

        {heroImage && (
          <div className="flex h-[540px] w-full shrink-0 items-center justify-center bg-[#F5F2EC] p-[32px]">
            <img
              src={heroImage}
              alt={`${product.name} 外观主图`}
              draggable={false}
              className="h-full w-full object-contain"
            />
          </div>
        )}

        <div className="flex w-full shrink-0 flex-col bg-white">
          {specs.longDetailImages.map((imgUrl, idx) => {
            const fallbackUrl = fallbackImages[idx % Math.max(1, fallbackImages.length)];
            return (
              <img
                key={`${product.id}-redesign-long-${idx}`}
                src={imgUrl}
                alt={`${product.name} 详情图 ${idx + 1}`}
                draggable={false}
                decoding="async"
                loading={idx > 1 ? 'lazy' : 'eager'}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.dataset.fallbackApplied) {
                    img.style.display = 'none';
                    return;
                  }
                  img.dataset.fallbackApplied = 'true';
                  if (fallbackUrl) {
                    img.src = fallbackUrl;
                  } else {
                    img.style.display = 'none';
                  }
                }}
                className="block h-auto w-full shrink-0"
              />
            );
          })}
        </div>
      </div>

      {/* 右侧完整规格档案 */}
      <aside className="no-scrollbar flex h-full flex-1 flex-col gap-[22px] overflow-y-auto px-[28px] pb-[96px] pt-[24px]">
        <div className="flex flex-col gap-[6px] border-b border-[rgba(232,214,185,0.14)] pb-[16px]">
          <span className="text-[11px] font-semibold tracking-[0.14em] text-[#D9A773]">
            TECHNICAL SPECIFICATION ARCHIVE
          </span>
          <div className="flex items-baseline justify-between gap-[12px]">
            <h1 className="text-[24px] font-semibold text-[#F7F3EC]">{product.name}</h1>
            <span className="text-[24px] font-semibold tabular-nums text-[#E9CFA6]">
              ¥{product.price}
            </span>
          </div>
          <p className="text-[13.5px] text-[#ABA195]">{product.subtitle}</p>
        </div>

        <SpecSectionBlock index="01" title="商品尺寸" rows={specs.dimensions} />
        <SpecSectionBlock index="02" title="包装信息" rows={specs.packaging} />
        <SpecSectionBlock
          index="03"
          title="环境和材料"
          rows={specs.materials}
          footer={specs.environmentNote}
        />

        {/* 04 保养说明 */}
        <section className="flex flex-col gap-[8px]">
          <div className="flex items-baseline gap-[8px] px-[4px]">
            <span className="text-[11px] font-semibold tracking-[0.12em] text-[#D9A773]">04</span>
            <h2 className="text-[16px] font-semibold text-[#F7F3EC]">保养说明</h2>
          </div>
          <div className="overflow-hidden rounded-[22px] border border-[rgba(232,214,185,0.16)] bg-[rgba(255,255,255,0.04)]">
            {specs.careInstructions.map((tip, idx) => (
              <div
                key={`care-${idx}`}
                className={`flex items-start gap-[10px] px-[18px] py-[13px] ${
                  idx < specs.careInstructions.length - 1
                    ? 'border-b border-[rgba(232,214,185,0.1)]'
                    : ''
                }`}
              >
                <span className="mt-[7px] size-[5px] shrink-0 rounded-full bg-[#D9A773]" />
                <p className="text-[13.5px] leading-[21px] text-[#EDE6DC]">{tip}</p>
              </div>
            ))}
          </div>
          {specs.careNote && (
            <p className="px-[4px] text-[12px] leading-[18px] text-[#9E9489]">{specs.careNote}</p>
          )}
        </section>

        <SpecSectionBlock
          index="05"
          title="产品信息"
          rows={[
            { label: '所属系列', value: specs.seriesCode },
            ...(specs.articleCode ? [{ label: '官方货号', value: specs.articleCode }] : []),
            { label: '设计师', value: specs.designer },
          ]}
        />
      </aside>
    </div>
  );
}
