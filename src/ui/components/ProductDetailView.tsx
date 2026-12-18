import { memo, type WheelEvent, useEffect, useMemo, useRef, useState } from 'react';
import { getProductDetailMeta } from '../../data/products';
import { GlassSpecularBorder } from './GlassSpecularBorder';
import type { ProductItem } from './ProductCard';
import { ProductDetailAside } from './ProductDetailAside';
import { IconPersonFill } from './SfIcons';
import type { ActiveSpecMenu } from './SpecContextMenu';

interface ProductDetailViewProps {
  product: ProductItem;
  colorIndex: number;
  sizeIndex: number;
  activeSpecMenu: ActiveSpecMenu;
  is3dCollapsed?: boolean;
  is3dSettled?: boolean;
  negativeDI?: boolean;
  onToggleSpecMenu: (menu: 'color' | 'size') => void;
  onDismissSpecMenu: () => void;
  onAsideScroll: (scrollTop: number) => void;
  onSelectProduct: (id: string) => void;
  onExpandSpecs?: () => void;
  onOpenCouponModal?: () => void;
  demoSlideSignal?: { index: number; seq: number } | null;
}

const INDICATOR_DOT_SIZE = 6;
const INDICATOR_GAP = 6;
const INDICATOR_ACTIVE_HEIGHT = 20;
const INDICATOR_STEP = INDICATOR_DOT_SIZE + INDICATOR_GAP;

/**
 * A-02 商品详情主视图（1:1 还原 Figma node 91:22）
 * - 左侧 770 × 720 展示台：绑定宜家多角度真图图集，支持点击/滚轮上下滑动切换与平滑滑动指示器
 * - 右侧 510 × 720 磨砂详情流（标题价格 / 颜色尺寸规格 / 真实头像评论卡片 / 真实头像店铺卡片）
 */
export const ProductDetailView = memo(function ProductDetailView({
  product,
  colorIndex,
  sizeIndex,
  activeSpecMenu,
  is3dCollapsed = false,
  is3dSettled = false,
  negativeDI = false,
  onToggleSpecMenu,
  onDismissSpecMenu,
  onAsideScroll,
  onSelectProduct,
  onExpandSpecs,
  onOpenCouponModal,
  demoSlideSignal = null,
}: ProductDetailViewProps) {
  const detailMeta = useMemo(() => getProductDetailMeta(product), [product]);
  const [activeSlide, setActiveSlide] = useState(0);
  const wheelLockRef = useRef(0);

  useEffect(() => {
    setActiveSlide(0);
  }, [product.id]);

  useEffect(() => {
    if (!demoSlideSignal) return;
    const maxIdx = Math.max(detailMeta.galleryImages.length - 1, 0);
    setActiveSlide(Math.max(0, Math.min(demoSlideSignal.index, maxIdx)));
  }, [demoSlideSignal, detailMeta.galleryImages.length]);

  useEffect(() => {
    // 提前异步预解码当前商品的所有预览图，避免首次切换滑入时主线程同步解码掉帧
    const images = detailMeta.galleryImages;
    images.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    });
  }, [detailMeta.galleryImages]);

  const totalSlides = detailMeta.galleryImages.length;
  const safeSlideIndex = Math.min(activeSlide, Math.max(totalSlides - 1, 0));
  const indicatorTrackHeight =
    Math.max(totalSlides - 1, 0) * INDICATOR_STEP + INDICATOR_ACTIVE_HEIGHT;

  const handleStageWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (totalSlides <= 1 || Math.abs(e.deltaY) < 12) return;
    const now = performance.now();
    if (now - wheelLockRef.current < 420) return;
    wheelLockRef.current = now;

    if (e.deltaY > 0) {
      setActiveSlide((prev) => Math.min(prev + 1, totalSlides - 1));
    } else {
      setActiveSlide((prev) => Math.max(prev - 1, 0));
    }
  };

  return (
    <div
      data-node-id="91:22"
      onClick={() => {
        if (activeSpecMenu !== null) {
          onDismissSpecMenu();
        }
      }}
      className="relative z-10 h-full w-full overflow-hidden"
    >
      {/* 左侧多图展示舞台 (770 × 720)：紧贴右侧 510px 栏左缘固定定位（right-[510px]），窗口收起时无位移、无透明度变化，由窗口左缘自然裁切隐藏 */}
      <div
        data-node-id="171:2004"
        onWheel={handleStageWheel}
        className={`absolute right-[510px] top-0 h-full w-[770px] overflow-hidden bg-white ${is3dCollapsed ? 'pointer-events-none' : 'pointer-events-auto'}`}
        style={{
          contain: 'layout paint',
          visibility: is3dSettled ? 'hidden' : 'visible',
        }}
      >
        {/* 纵向图片轨道：使用固定像素 GPU 位移与预解码消除图片切换卡顿 */}
        <div
          key={product.id}
          onClick={() => {
            if (totalSlides <= 1) return;
            setActiveSlide((prev) => (prev + 1) % totalSlides);
          }}
          className="flex h-full w-full cursor-pointer flex-col transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{
            transform: `translate3d(0, -${safeSlideIndex * 720}px, 0)`,
            backfaceVisibility: 'hidden',
          }}
        >
          {detailMeta.galleryImages.map((imgUrl, index) => (
            <div
              key={imgUrl}
              className="flex h-[720px] w-full shrink-0 items-center justify-center overflow-hidden bg-white"
              style={{
                contain: 'strict',
                contentVisibility: index === safeSlideIndex ? 'visible' : 'auto',
              }}
            >
              <img
                src={imgUrl}
                alt={`${product.name} 详情图 ${index + 1}`}
                draggable={false}
                loading="eager"
                decoding="async"
                className="h-full w-full object-contain"
              />
            </div>
          ))}
        </div>

        {/* 右边缘图片指示器：独立滑块胶囊与圆点协同位移，与图片上下切换节奏同步 */}
        <div
          data-node-id="178:2509"
          className="absolute right-[12px] top-1/2 z-10 -translate-y-1/2 rounded-full border border-[rgba(255,255,255,0.48)] bg-[rgba(255,255,255,0.48)] py-[7px] shadow-[0_4px_16px_rgba(0,0,0,0.08)] backdrop-blur-md"
        >
          <div
            className="relative w-[18px]"
            style={{ height: `${indicatorTrackHeight}px` }}
          >
            {/* 跟随当前索引上下滑行的深色激活胶囊 */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-[6px] top-0 z-10 w-[6px] rounded-full bg-[rgba(48,48,52,0.82)] shadow-[0_1px_4px_rgba(0,0,0,0.18)] transition-transform duration-[480ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              style={{
                height: `${INDICATOR_ACTIVE_HEIGHT}px`,
                transform: `translate3d(0, ${safeSlideIndex * INDICATOR_STEP}px, 0)`,
              }}
            />

            {/* 各图圆点按钮：在滑块上下移动时平滑让位与淡入淡出 */}
            {detailMeta.galleryImages.map((imgUrl, index) => {
              const isCurrent = index === safeSlideIndex;
              let dotY = index * INDICATOR_STEP;
              if (isCurrent) {
                dotY =
                  safeSlideIndex * INDICATOR_STEP +
                  (INDICATOR_ACTIVE_HEIGHT - INDICATOR_DOT_SIZE) / 2;
              } else if (index > safeSlideIndex) {
                dotY =
                  (index - 1) * INDICATOR_STEP +
                  INDICATOR_ACTIVE_HEIGHT +
                  INDICATOR_GAP;
              }

              return (
                <button
                  key={imgUrl}
                  type="button"
                  aria-label={`查看第 ${index + 1} 张商品图`}
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => setActiveSlide(index)}
                  className="group/dot absolute left-0 top-0 flex h-[6px] w-[18px] cursor-pointer items-center justify-center transition-transform duration-[480ms] ease-[cubic-bezier(0.22,1,0.36,1)] before:absolute before:-inset-y-[3px] before:inset-x-0"
                  style={{
                    transform: `translate3d(0, ${dotY}px, 0)`,
                  }}
                >
                  <span
                    className={`size-[6px] rounded-full bg-[rgba(0,0,0,0.24)] transition-[opacity,transform,background-color] duration-300 ease-out group-hover/dot:scale-125 group-hover/dot:bg-[rgba(0,0,0,0.48)] ${
                      isCurrent ? 'scale-50 opacity-0' : 'scale-100 opacity-100'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* V-DI-01 负向实时社会认同气泡（仅负向 DI 展示，正向左侧保持纯净） */}
        {negativeDI && !is3dCollapsed && (
          <>
            <div
              data-node-id="528:1244"
              data-name="Live Browsing Glass Pill"
              className="pointer-events-none absolute left-[24px] top-[88px] z-10 flex h-[36px] items-center gap-[8px] overflow-hidden rounded-[100px] pl-[12px] pr-[16px]"
              style={{
                backgroundColor: 'rgba(84, 84, 90, 0.56)',
                backdropFilter: 'blur(24px) saturate(1.12)',
                WebkitBackdropFilter: 'blur(24px) saturate(1.12)',
                boxShadow: '0 4px 14px rgba(0, 0, 0, 0.14)',
              }}
            >
              <GlassSpecularBorder
                strokeWidth={1}
                roundedClassName="rounded-[100px]"
                className="z-20"
              />
              <span
                aria-hidden="true"
                className="relative z-10 inline-block size-[8px] shrink-0 animate-pulse rounded-full bg-[#ff6842]"
              />
              <span className="relative z-10 text-[12.5px] leading-[18px] font-medium whitespace-pre text-[rgba(255,255,255,0.96)]">
                {'热销榜 TOP 1  186 人正在浏览'}
              </span>
            </div>

            <div
              data-node-id="528:1132"
              data-name="Live Order Glass Pill"
              className="pointer-events-none absolute left-[24px] top-[664px] z-10 flex h-[36px] items-center gap-[8px] overflow-hidden rounded-[100px] pl-[12px] pr-[16px]"
              style={{
                backgroundColor: 'rgba(84, 84, 90, 0.56)',
                backdropFilter: 'blur(24px) saturate(1.12)',
                WebkitBackdropFilter: 'blur(24px) saturate(1.12)',
                boxShadow: '0 4px 14px rgba(0, 0, 0, 0.14)',
              }}
            >
              <GlassSpecularBorder
                strokeWidth={1}
                roundedClassName="rounded-[100px]"
                className="z-20"
              />
              <span className="relative z-10 flex size-[20px] shrink-0 items-center justify-center rounded-[100px] bg-[#ff6842] text-white">
                <IconPersonFill className="size-[11px]" />
              </span>
              <span className="relative z-10 text-[13px] leading-[18px] font-medium whitespace-nowrap text-[rgba(255,255,255,0.96)]">
                1分钟前 李** 刚刚下单了同款
              </span>
            </div>
          </>
        )}
      </div>

      {/* 右侧商品信息与规格栏 (510 × 720)：始终锚定于窗口右侧，随窗口向右收窄而保持完整清晰 */}
      <div className="pointer-events-auto absolute right-0 top-0 h-full w-[510px]">
        <ProductDetailAside
          nodeId={is3dCollapsed ? '190:1551' : negativeDI ? '528:1137' : '528:807'}
          product={product}
          colorIndex={colorIndex}
          sizeIndex={sizeIndex}
          activeSpecMenu={activeSpecMenu}
          negativeDI={negativeDI}
          onToggleSpecMenu={onToggleSpecMenu}
          onAsideScroll={onAsideScroll}
          onSelectProduct={onSelectProduct}
          onExpandSpecs={onExpandSpecs}
          onOpenCouponModal={onOpenCouponModal}
        />
      </div>
    </div>
  );
});
