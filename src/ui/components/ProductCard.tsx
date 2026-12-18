import { memo } from 'react';

export interface ProductItem {
  id: string;
  name: string;
  storeName: string;
  subtitle: string;
  price: number;
  tags: string[];
  imageUrl?: string;
  /** 商品所属品类（如 灯具 / 沙发 / 餐厨），用于详情规格与售后文案匹配 */
  category?: string;
}

interface ProductCardProps {
  product: ProductItem;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
}

/**
 * 空间货架商品卡片（对应 Figma Product Card 256 × 362）
 * - 商品简介位置展示店铺名称
 * - 下方标签区支持任意数量 Tag 自动换行排布
 */
export const ProductCard = memo(function ProductCard({
  product,
  isSelected = false,
  onSelect,
}: ProductCardProps) {
  return (
    <article
      onClick={() => onSelect?.(product.id)}
      data-name="Product Card"
      data-product-id={product.id}
      className={`group flex h-[362px] w-[256px] shrink-0 cursor-pointer flex-col items-start overflow-hidden transition-colors duration-200 hover:bg-[#fcfcfd] active:bg-[#f6f6f7] ${
        isSelected ? 'bg-[#fafafa]' : 'bg-white'
      }`}
    >
      {/* 商品主图槽位 (256 × 232)，收紧下方信息区底部留白同时完整容纳两行 Tag */}
      <div className="relative flex h-[232px] w-full shrink-0 items-center justify-center overflow-hidden bg-[#f5f5f7]">
        {product.imageUrl && (
          <img
            src={product.imageUrl}
            alt={product.name}
            draggable={false}
            loading="lazy"
            decoding="async"
            className="h-full w-full scale-[0.7] object-contain mix-blend-multiply transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[0.74]"
          />
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/[0.02]"
        />
      </div>

      {/* 商品详情区域 */}
      <div className="flex w-full flex-1 flex-col items-start gap-[4px] px-[16px] pt-[10px] pb-[8px]">
        {/* 标题 + 价格行 */}
        <div className="flex w-full items-start justify-between leading-none font-medium whitespace-nowrap">
          <h3 className="text-[18px] leading-[26px] font-medium text-black">
            {product.name}
          </h3>
          <div className="flex items-baseline text-[#ff6842]">
            <span className="text-[18px] leading-normal font-medium">¥</span>
            <span className="text-[22px] leading-[26px] font-medium">
              {product.price}
            </span>
          </div>
        </div>

        {/* 店铺名称 + 不限数量自动换行的 Tag 列表 */}
        <div className="flex w-full flex-col items-start gap-[6px]">
          <p className="w-full overflow-hidden text-[13px] leading-[18px] font-medium text-ellipsis whitespace-nowrap text-[#98989d]">
            {product.storeName}
          </p>
          <div className="flex w-full flex-wrap items-start gap-[6px]">
            {product.tags.map((tag, index) => (
              <span
                key={`${product.id}-tag-${index}`}
                className="flex items-center justify-center rounded-[12px] border border-[rgba(0,0,0,0.14)] bg-white px-[6px] py-[3px] text-[11px] leading-[16px] font-medium whitespace-nowrap text-[#98989d]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
});
