import { getProductDetailMeta } from '../../data/products';
import { getProductLongSpecs, type SpecRow } from '../../data/productSpecs';
import type { ProductItem } from './ProductCard';

interface ProductLongDetailViewProps {
  product: ProductItem;
}

function VisionSectionHeader({ title, nodeId }: { title: string; nodeId?: string }) {
  return (
    <div
      data-node-id={nodeId}
      className="flex w-full flex-col items-start px-[20px] pb-[7px]"
    >
      <h2 className="text-[19px] leading-[24px] font-bold tracking-[-0.01em] text-[rgba(255,255,255,0.96)]">
        {title}
      </h2>
    </div>
  );
}

function VisionSectionFooter({ text }: { text: string }) {
  return (
    <div className="flex w-full flex-col items-start px-[20px] pt-[8px]">
      <p className="text-[13px] leading-[18px] font-medium text-[rgba(255,255,255,0.62)]">
        {text}
      </p>
    </div>
  );
}

function VisionSpecCard({ rows, nodeId }: { rows: SpecRow[]; nodeId?: string }) {
  return (
    <div
      data-node-id={nodeId}
      className="corner-superellipse flex w-full shrink-0 flex-col overflow-hidden rounded-[24px] bg-[rgba(0,0,0,0.22)]"
    >
      {rows.map((row, index) => (
        <div
          key={`${row.label}-${index}`}
          className={`flex min-h-[56px] w-full items-center justify-between gap-[16px] px-[20px] py-[14px] ${
            index < rows.length - 1 ? 'border-b border-[rgba(255,255,255,0.12)]' : ''
          }`}
        >
          <span className="shrink-0 text-[15px] leading-[22px] font-medium text-[rgba(255,255,255,0.96)]">
            {row.label}
          </span>
          <span className="text-right text-[15px] leading-[22px] font-normal text-[rgba(255,255,255,0.68)]">
            {row.value}
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * A-03 商品详情长图与规格说明视图（1:1 还原 Figma node 91:40 + Apple Design Resources visionOS 列表组件规范）
 *
 * - 左侧 770 × 720 连续纵向滚动区：首屏外观主图下方无缝拼接宜家中国官网（ikea.cn）官方商品详情长图
 * - 右侧 510 × 720 磨砂参数与保养栏：商品尺寸、包装信息、环境和材料、保养说明及产品信息
 */
export function ProductLongDetailView({
  product,
}: ProductLongDetailViewProps) {
  const detailMeta = getProductDetailMeta(product);
  const specs = getProductLongSpecs(product.id);
  const heroImage = detailMeta.galleryImages[0];
  const fallbackImages = detailMeta.galleryImages.slice(1);

  return (
    <div data-node-id="91:40" className="relative z-10 flex h-full w-full overflow-hidden">
      {/* 左侧连续上下滑动商品官网详情长图区 (770 × 720)：启用图层隔离与异步解码消除长图滚动卡顿 */}
      <div
        data-node-id="212:1847"
        className="no-scrollbar flex h-full w-[770px] shrink-0 flex-col overflow-y-auto bg-white"
        style={{
          contain: 'layout paint',
          transform: 'translateZ(0)',
          willChange: 'scroll-position',
        }}
      >
        {/* 首屏白底产品全貌图，对齐 Figma 初始视口构图 */}
        {heroImage && (
          <div className="flex h-[720px] w-full shrink-0 items-center justify-center bg-white">
            <img
              src={heroImage}
              alt={`${product.name} 外观主图`}
              draggable={false}
              loading="eager"
              decoding="async"
              className="h-full w-full object-contain"
            />
          </div>
        )}

        {/* 宜家官网官方详情长图连续无缝拼贴：按需解码 + content-visibility 降低长图渲染开销 */}
        <div className="flex w-full shrink-0 flex-col bg-white">
          {specs.longDetailImages.map((imgUrl, idx) => {
            const fallbackUrl = fallbackImages[idx % Math.max(1, fallbackImages.length)];
            return (
              <img
                key={`${product.id}-long-${idx}`}
                src={imgUrl}
                alt={`${product.name} 宜家官网详情长图 ${idx + 1}`}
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
                className="block h-auto w-full shrink-0 select-none"
                style={{
                  contentVisibility: 'auto',
                  containIntrinsicSize: '770px 900px',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* 右侧商品基本规格、包装、环境材料与保养栏 (510 × 720) */}
      <aside
        data-node-id="212:1856"
        className="no-scrollbar flex h-full w-[510px] shrink-0 flex-col gap-[24px] overflow-y-auto px-[36px] pb-[84px] pt-[92px]"
      >
        {/* 标题与简介 */}
        <section data-node-id="212:1857" className="flex w-full shrink-0 flex-col gap-[8px] px-[20px]">
          <div className="flex w-full items-center justify-between font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
            <h1 className="text-[28px] leading-[36px] font-medium">{product.name}</h1>
            <div className="flex items-baseline">
              <span className="text-[24px] leading-normal font-medium">¥</span>
              <span className="text-[32px] leading-[38px] font-medium">{product.price}</span>
            </div>
          </div>
          <p className="w-full overflow-hidden text-[15px] leading-[22px] font-medium text-ellipsis whitespace-nowrap text-[#b8b8be]">
            {product.subtitle}
          </p>
        </section>

        {/* 1. 商品尺寸 */}
        <section data-node-id="212:2142" className="flex w-full shrink-0 flex-col items-start">
          <VisionSectionHeader title="商品尺寸" nodeId="212:2140" />
          <VisionSpecCard rows={specs.dimensions} nodeId="212:2021" />
        </section>

        {/* 2. 包装信息 */}
        <section data-node-id="212:2143" className="flex w-full shrink-0 flex-col items-start">
          <VisionSectionHeader title="包装信息" nodeId="212:2144" />
          <VisionSpecCard rows={specs.packaging} nodeId="212:2203" />
        </section>

        {/* 3. 环境和材料（采用 Apple visionOS Header + Row-Inset + Footer 组合规范） */}
        <section className="flex w-full shrink-0 flex-col items-start">
          <VisionSectionHeader title="环境和材料" />
          <VisionSpecCard rows={specs.materials} />
          <VisionSectionFooter text={specs.environmentNote} />
        </section>

        {/* 4. 保养说明（采用 Apple visionOS Header + Prose Inset Rows + Footer 组合规范） */}
        <section className="flex w-full shrink-0 flex-col items-start">
          <VisionSectionHeader title="保养说明" />
          <div className="corner-superellipse flex w-full shrink-0 flex-col overflow-hidden rounded-[24px] bg-[rgba(0,0,0,0.22)]">
            {specs.careInstructions.map((tip, index) => (
              <div
                key={`care-tip-${index}`}
                className={`flex w-full items-start gap-[10px] px-[20px] py-[14px] ${
                  index < specs.careInstructions.length - 1
                    ? 'border-b border-[rgba(255,255,255,0.12)]'
                    : ''
                }`}
              >
                <span
                  aria-hidden
                  className="mt-[8px] size-[5px] shrink-0 rounded-full bg-[rgba(255,255,255,0.68)]"
                />
                <p className="text-[15px] leading-[22px] font-normal text-[rgba(255,255,255,0.92)]">
                  {tip}
                </p>
              </div>
            ))}
          </div>
          <VisionSectionFooter text={specs.careNote} />
        </section>

        {/* 5. 设计师与货号编码 */}
        <section className="flex w-full shrink-0 flex-col items-start">
          <VisionSectionHeader title="产品信息" />
          <VisionSpecCard
            rows={[
              { label: '所属系列', value: specs.seriesCode },
              ...(specs.articleCode ? [{ label: '官方货号', value: specs.articleCode }] : []),
              { label: '设计师', value: specs.designer },
            ]}
          />
        </section>
      </aside>
    </div>
  );
}
