import { getProductDetailMeta } from '../../data/products';
import { DetailNavBar } from './DetailNavBar';
import { SpatialPillLayers, usePillSpotlight } from './GazeHoverSpotlight';
import type { ProductItem } from './ProductCard';
import { IconCheckmark } from './SfIcons';

interface OrderCompleteViewProps {
  product: ProductItem;
  colorIndex: number;
  sizeIndex: number;
  paidAmount?: number;
  onCloseWindow: () => void;
  onContinueShopping: () => void;
}

/**
 * A-08 确认完成 / 一键轻退视图（1:1 还原 Figma node 91:112）
 * - 居中绿色完成徽标 + "已下单" 状态与商品金额卡片（494px）
 * - 底部提供「关闭窗口」与「继续逛客厅」双胶囊操作按钮
 */
export function OrderCompleteView({
  product,
  colorIndex,
  sizeIndex,
  paidAmount,
  onCloseWindow,
  onContinueShopping,
}: OrderCompleteViewProps) {
  const detailMeta = getProductDetailMeta(product);
  const selectedColor = detailMeta.colors[colorIndex % detailMeta.colors.length];
  const selectedSize = detailMeta.sizes[sizeIndex % detailMeta.sizes.length];
  const thumbnailUrl = detailMeta.galleryImages[0] ?? product.imageUrl ?? '/assets/detail-hero-lamp.webp';
  const formattedSpec = `${selectedColor.label}\u00A0\u00A0${selectedSize}`;

  const { updatePointer, clearHover, getProps } = usePillSpotlight<'close'>();
  const closeSpot = getProps('close');

  return (
    <div data-node-id="91:112" className="relative z-10 h-full w-full overflow-hidden">
      {/* 顶部悬浮 Navigation Bar (236:1327) */}
      <DetailNavBar
        nodeId="236:1327"
        onBack={onContinueShopping}
        backAriaLabel="返回货架首页"
        backOnLightBackdrop={false}
      />

      {/* 上部完成状态与订单商品卡片 (494px, top=91px, pt=40px) */}
      <div
        data-node-id="237:1610"
        className="absolute left-1/2 top-[91px] flex w-[494px] -translate-x-1/2 flex-col items-center gap-[40px] pt-[40px]"
      >
        {/* 绿色完成圆标 (237:1611) */}
        <div
          data-node-id="237:1611"
          className="flex size-[64px] shrink-0 items-center justify-center rounded-[100px] bg-[#34c759]"
        >
          <IconCheckmark
            className="size-[28px] text-[rgba(255,255,255,0.96)]"
            strokeWidth={2.35}
          />
        </div>

        {/* 标题说明 + 商品卡 (237:1640) */}
        <div data-node-id="237:1640" className="flex w-full shrink-0 flex-col items-center gap-[24px]">
          <div data-node-id="237:1629" className="flex flex-col items-center gap-[12px] whitespace-nowrap">
            <h1 className="text-[28px] leading-[normal] font-bold text-[rgba(255,255,255,0.96)]">
              已下单
            </h1>
            <p className="text-[15px] leading-[normal] font-normal text-[rgba(255,255,255,0.72)]">
              预计明日由上海仓发出
            </p>
          </div>

          <section
            data-node-id="237:1631"
            className="corner-superellipse flex w-full shrink-0 items-center gap-[18px] overflow-hidden rounded-[36px] bg-[rgba(0,0,0,0.22)] p-[18px]"
          >
            <div
              data-node-id="237:1632"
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

            <div data-node-id="237:1633" className="flex min-w-0 flex-1 flex-col items-start gap-[5px]">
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

            <span className="shrink-0 text-[24px] leading-[normal] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
              ¥{paidAmount ?? product.price}
            </span>
          </section>
        </div>
      </div>

      {/* 底部操作按钮组与提示 (494px, top=545px) */}
      <div
        data-node-id="237:1639"
        className="absolute left-1/2 top-[545px] flex w-[494px] -translate-x-1/2 flex-col items-start gap-[36px]"
      >
        <div data-node-id="237:1622" className="flex h-[50px] w-full shrink-0 items-start gap-[14px]">
          <button
            type="button"
            data-node-id="237:1623"
            onPointerEnter={(e) => updatePointer('close', e)}
            onPointerMove={(e) => updatePointer('close', e)}
            onPointerLeave={() => clearHover('close')}
            onClick={onCloseWindow}
            className="relative flex h-[50px] flex-1 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] text-[17px] leading-[normal] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)] transition-opacity duration-150 active:opacity-85"
          >
            <SpatialPillLayers
              hasIdlePlatter
              isActive={false}
              isHovered={closeSpot.isHovered}
              x={closeSpot.x}
              y={closeSpot.y}
              hasCoords={closeSpot.hasCoords}
              spotlightSize={84}
            />
            <span className="relative z-10">关闭窗口</span>
          </button>

          <button
            type="button"
            data-node-id="237:1625"
            onClick={onContinueShopping}
            className="flex h-[50px] flex-1 cursor-pointer items-center justify-center overflow-hidden rounded-[100px] bg-[rgba(255,255,255,0.96)] text-[17px] leading-[normal] font-medium whitespace-nowrap text-[#1d1d1f] shadow-xs transition-all duration-150 hover:brightness-105 active:scale-[0.98]"
          >
            继续逛客厅
          </button>
        </div>

        <p className="w-full text-center text-[13px] leading-[normal] font-normal text-[rgba(255,255,255,0.64)]">
          订单详情可在个人中心随时查看
        </p>
      </div>
    </div>
  );
}
