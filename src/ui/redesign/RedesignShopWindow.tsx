import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  DEFAULT_PLATFORM_BRAND,
  PLATFORM_BRAND_META,
  type LampColorVariant,
  type LampPlacementMode,
  type PlatformBrand,
} from '../../config/stageConfig';
import { getProductById, getProductDetailMeta } from '../../data/products';
import { ApplePayConfirmModal } from '../components/ApplePayConfirmModal';
import type { DetailBarMode } from '../components/DetailToolbar';
import {
  IconBagFill,
  IconCart,
  IconCubeTransparent,
  IconEllipsisMessage,
  IconHeart,
  IconMagnifyingGlass,
  IconPerson,
  IconSquareGrid2x2,
} from '../components/SfIcons';
import type { NavTabId } from '../components/TabBar';
import type { ToolbarFilterId } from '../components/Toolbar';
import { useAnimatedPresence } from '../components/useAnimatedPresence';
import { WindowControls } from '../components/WindowControls';
import { SpatialForegroundLayer } from '../SpatialViewport';
import {
  RedesignCheckoutView,
  RedesignOrderCompleteView,
} from './RedesignCheckoutView';
import { RedesignDetailView } from './RedesignDetailView';
import { RedesignModel3dDock } from './RedesignModel3dDock';
import { RedesignShelfView, type RedesignOrderRecord } from './RedesignShelfView';
import { RedesignSpecsView } from './RedesignSpecsView';

interface RedesignShopWindowProps {
  brand?: PlatformBrand;
  lampPlacement?: LampPlacementMode;
  onToggleLampPlacement?: () => void;
  isOneToOne?: boolean;
  onToggleOneToOne?: () => void;
  isBoundsActive?: boolean;
  onToggleBounds?: () => void;
  showDimensions?: boolean;
  onToggleDimensions?: () => void;
  isLampOn?: boolean;
  onToggleLamp?: () => void;
  onLampColorChange?: (variant: LampColorVariant) => void;
  onReset3dModel?: () => void;
  onProduct3dActiveChange?: (active: boolean) => void;
  onExitToHome?: () => void;
  windowLaunchPhase?: 'idle' | 'opening' | 'closing';
}

type RedesignPageView = 'shelf' | 'detail' | 'checkout' | 'order-complete';

const WINDOW_BASE_LEFT = 320;
const WINDOW_BASE_TOP = 152;
const WINDOW_WIDTH = 1280;
const WING_3D_WIDTH = 448;
const WINDOW_OFFSET_MIN_X = -300;
const WINDOW_OFFSET_MAX_X = 300;
const WINDOW_OFFSET_MIN_Y = -120;
const WINDOW_OFFSET_MAX_Y = 200;
const WINDOW_CAMERA_DISTANCE_PX = 1250;
const WINDOW_DRAG_HOLD_PITCH_DEG = 3.2;

const NAV_ITEMS: ReadonlyArray<{
  id: NavTabId;
  label: string;
  renderIcon: (className: string) => ReactNode;
}> = [
  { id: 'home', label: '空间画廊', renderIcon: (c) => <IconSquareGrid2x2 className={c} /> },
  { id: 'search', label: '搜索', renderIcon: (c) => <IconMagnifyingGlass className={c} /> },
  { id: 'messages', label: '消息', renderIcon: (c) => <IconEllipsisMessage className={c} /> },
  { id: 'cart', label: '购物袋', renderIcon: (c) => <IconCart className={c} /> },
  { id: 'profile', label: '我的', renderIcon: (c) => <IconPerson className={c} /> },
];

/**
 * 全新设计模块：LUMIÈRE ATELIER（暖石与黑曜石琉璃空间购物 UI）
 * - 以正向（PR + EOU + IT）透明、顺畅、高信任体验为基础，从零重构视觉系统、空间层级与交互动线
 * - 完整保留原正向软件的所有商品数据、多图画廊、规格参数、双面评价、3D 桌面试摆与 Apple Pay 闭环
 * - 独立模块零侵入，与原有 SpatialShopWindow 完全并存
 */
export const RedesignShopWindow = memo(function RedesignShopWindow({
  brand = DEFAULT_PLATFORM_BRAND,
  lampPlacement = 'center',
  onToggleLampPlacement,
  isOneToOne = false,
  onToggleOneToOne,
  isBoundsActive = false,
  onToggleBounds,
  showDimensions = false,
  onToggleDimensions,
  isLampOn = false,
  onToggleLamp,
  onLampColorChange,
  onReset3dModel,
  onProduct3dActiveChange,
  onExitToHome,
  windowLaunchPhase = 'idle',
}: RedesignShopWindowProps) {
  const brandName = PLATFORM_BRAND_META[brand].name;

  const [activeView, setActiveView] = useState<RedesignPageView>('shelf');
  const [activeTab, setActiveTab] = useState<NavTabId>('home');
  const [activeFilter, setActiveFilter] = useState<ToolbarFilterId>('recommended');
  const [activeProductId, setActiveProductId] = useState<string>('lamp-acoustic-glow');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [detailMode, setDetailMode] = useState<DetailBarMode>('overview');
  const [detailColorIndex, setDetailColorIndex] = useState(0);
  const [detailSizeIndex, setDetailSizeIndex] = useState(0);
  const [favoriteIds, setFavoriteIds] = useState<Record<string, boolean>>({});
  const [cartIds, setCartIds] = useState<Record<string, boolean>>({});
  const [completedOrders, setCompletedOrders] = useState<RedesignOrderRecord[]>([]);
  const [showApplePayModal, setShowApplePayModal] = useState(false);
  const [paidAmount, setPaidAmount] = useState<number | undefined>(undefined);
  const [showSplash, setShowSplash] = useState(true);
  const [splashExiting, setSplashExiting] = useState(false);

  const [windowOffset, setWindowOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDraggingWindow, setIsDraggingWindow] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const shelfScrollTopRef = useRef(0);

  const activeProduct = getProductById(activeProductId);
  const activeMeta = getProductDetailMeta(activeProduct);
  const is3dPanelActive = !showSplash && activeView === 'detail' && detailMode === '3d';

  const cartCount = useMemo(
    () => Object.values(cartIds).filter(Boolean).length,
    [cartIds]
  );

  // 轻盈启动过渡页（650ms 后平滑淡出，点击可立即跳过）
  useEffect(() => {
    if (!showSplash) return;
    const holdTimer = window.setTimeout(() => {
      setSplashExiting(true);
      window.setTimeout(() => {
        setShowSplash(false);
        setSplashExiting(false);
      }, 260);
    }, 620);
    return () => window.clearTimeout(holdTimer);
  }, [showSplash]);

  // 同步 3D 舞台台灯显示与退场
  useEffect(() => {
    if (!is3dPanelActive) {
      onProduct3dActiveChange?.(false);
      return;
    }
    const timer = window.setTimeout(() => {
      onProduct3dActiveChange?.(true);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [is3dPanelActive, onProduct3dActiveChange]);

  // 同步台灯颜色至 3D 舞台
  const handleSelectColorIndex = useCallback(
    (index: number) => {
      const safeIdx = index % Math.max(activeMeta.colors.length, 1);
      setDetailColorIndex(safeIdx);
      const chosen = activeMeta.colors[safeIdx];
      onLampColorChange?.(chosen?.id === 'orange-white' ? 'orange-white' : 'black-white');
    },
    [activeMeta.colors, onLampColorChange]
  );

  useEffect(() => {
    const activeColor = activeMeta.colors[detailColorIndex % Math.max(activeMeta.colors.length, 1)];
    onLampColorChange?.(activeColor?.id === 'orange-white' ? 'orange-white' : 'black-white');
  }, [activeMeta.colors, detailColorIndex, onLampColorChange]);

  const handleOpenProduct = useCallback(
    (id: string, initialMode: DetailBarMode = 'overview') => {
      const target = getProductById(id);
      const meta = getProductDetailMeta(target);
      setSelectedProductId(id);
      setActiveProductId(id);
      setDetailColorIndex(0);
      setDetailSizeIndex(target.id === 'lamp-acoustic-glow' ? 0 : 1);
      onLampColorChange?.(meta.colors[0]?.id === 'orange-white' ? 'orange-white' : 'black-white');
      setDetailMode(initialMode);
      setActiveView('detail');
    },
    [onLampColorChange]
  );

  const handleQuickCheckoutProduct = useCallback(
    (id: string) => {
      const target = getProductById(id);
      setActiveProductId(id);
      setDetailColorIndex(0);
      setDetailSizeIndex(target.id === 'lamp-acoustic-glow' ? 0 : 1);
      setDetailMode('overview');
      setPaidAmount(undefined);
      setActiveView('checkout');
    },
    []
  );

  const handleToggleFavorite = useCallback((id: string) => {
    setFavoriteIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleToggleCart = useCallback((id: string) => {
    setCartIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleBuyNow = useCallback(() => {
    setCartIds((prev) => ({ ...prev, [activeProduct.id]: true }));
    setPaidAmount(undefined);
    setDetailMode('overview');
    setActiveView('checkout');
  }, [activeProduct.id]);

  const handleConfirmApplePay = useCallback(
    (paidTotal: number) => {
      const colorLabel = activeMeta.colors[detailColorIndex % activeMeta.colors.length]?.label ?? '';
      const sizeLabel = activeMeta.sizes[detailSizeIndex % activeMeta.sizes.length] ?? '';
      const now = new Date();
      const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setCompletedOrders((prev) => [
        {
          id: `ORD-${Date.now()}`,
          productId: activeProduct.id,
          productName: activeProduct.name,
          imageUrl: activeMeta.galleryImages[0] ?? activeProduct.imageUrl ?? '',
          specLabel: `${colorLabel} · ${sizeLabel}`,
          paidAmount: paidTotal,
          createdAtLabel: `今天 ${timeLabel}`,
        },
        ...prev,
      ]);
      setPaidAmount(paidTotal);
      setShowApplePayModal(false);
      setActiveView('order-complete');
    },
    [activeMeta.colors, activeMeta.galleryImages, activeMeta.sizes, activeProduct, detailColorIndex, detailSizeIndex]
  );

  const attachShelfScrollRef = useCallback((node: HTMLDivElement | null) => {
    if (node && shelfScrollTopRef.current > 0) {
      node.scrollTop = shelfScrollTopRef.current;
    }
  }, []);

  const handleGrabberDragStart = useCallback(() => setIsDraggingWindow(true), []);
  const handleGrabberDragMove = useCallback((dxScreen: number, dyScreen: number) => {
    const fallbackScale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    const safeScale = Math.max(fallbackScale, 0.25);
    setWindowOffset((prev) => ({
      x: Math.max(WINDOW_OFFSET_MIN_X, Math.min(WINDOW_OFFSET_MAX_X, prev.x + dxScreen / safeScale)),
      y: Math.max(WINDOW_OFFSET_MIN_Y, Math.min(WINDOW_OFFSET_MAX_Y, prev.y + dyScreen / safeScale)),
    }));
  }, []);
  const handleGrabberDragEnd = useCallback(() => setIsDraggingWindow(false), []);
  const handleGrabberDoubleClick = useCallback(() => setWindowOffset({ x: 0, y: 0 }), []);

  const applePayTarget = useMemo(
    () =>
      showApplePayModal && activeView === 'checkout'
        ? {
            product: activeProduct,
            totalAmount: Number(activeProduct.price.toFixed(2)),
          }
        : null,
    [showApplePayModal, activeView, activeProduct]
  );
  const applePayPresence = useAnimatedPresence(
    applePayTarget,
    applePayTarget ? `${activeProduct.id}-${applePayTarget.totalAmount}` : null,
    220
  );

  const windowFacingYawDeg = (-Math.atan2(windowOffset.x, WINDOW_CAMERA_DISTANCE_PX) * 180) / Math.PI;
  const windowFacingPitchDeg = (Math.atan2(windowOffset.y, WINDOW_CAMERA_DISTANCE_PX) * 180) / Math.PI;
  const windowTiltXDeg = windowFacingPitchDeg + (isDraggingWindow ? WINDOW_DRAG_HOLD_PITCH_DEG : 0);
  const windowSpatialTransform = `perspective(1400px) rotateY(${windowFacingYawDeg.toFixed(2)}deg) rotateX(${windowTiltXDeg.toFixed(2)}deg)`;
  const windowSpatialTransition = isDraggingWindow
    ? 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)'
    : 'left 320ms cubic-bezier(0.22, 1, 0.36, 1), top 320ms cubic-bezier(0.22, 1, 0.36, 1), transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';

  const isFavorited = Boolean(favoriteIds[activeProduct.id]);
  const isAddedToCart = Boolean(cartIds[activeProduct.id]);

  return (
    <>
      <div
        ref={rootRef}
        data-ui-module="redesign"
        data-shop-view={activeView}
        data-detail-mode={detailMode}
        className={`pointer-events-none absolute h-[720px] w-[1280px] ${
          windowLaunchPhase !== 'idle' ? 'z-20 [&_*]:!pointer-events-none' : 'z-10'
        }`}
        style={{
          left: `${WINDOW_BASE_LEFT + windowOffset.x}px`,
          top: `${WINDOW_BASE_TOP + windowOffset.y}px`,
          transform: windowSpatialTransform,
          transformOrigin: 'center center',
          transition: windowSpatialTransition,
        }}
      >
        {/* 主空间玻璃窗：暖黑曜石毛玻璃 + 香槟金细描边 */}
        <section
          aria-label="全新空间购物画廊主窗口"
          className="corner-superellipse pointer-events-auto absolute right-0 top-0 flex h-[720px] flex-col overflow-hidden rounded-[44px] border border-[rgba(232,214,185,0.26)] shadow-[0_32px_84px_rgba(0,0,0,0.44)]"
          style={{
            width: is3dPanelActive ? `${WING_3D_WIDTH}px` : `${WINDOW_WIDTH}px`,
            transform: is3dPanelActive
              ? 'translate3d(240px, 0, 0) perspective(1200px) rotateY(-14deg)'
              : 'translate3d(0px, 0, 0) perspective(1200px) rotateY(0deg)',
            transformOrigin: 'center center',
            backgroundColor: 'rgba(22, 20, 18, 0.76)',
            backdropFilter: 'blur(54px) saturate(1.22)',
            WebkitBackdropFilter: 'blur(54px) saturate(1.22)',
            transition:
              'width 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* 顶部暖金高光内沿线 */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-[36px] top-0 z-30 h-px"
            style={{
              background:
                'linear-gradient(90deg, rgba(232,214,185,0) 0%, rgba(232,214,185,0.45) 50%, rgba(232,214,185,0) 100%)',
            }}
          />

          {/* 顶部一体化建筑导航栏（仅在非 3D 侧翼与非开屏态展示） */}
          {!showSplash && !is3dPanelActive && (
            <header className="relative z-20 flex h-[64px] w-full shrink-0 items-center justify-between border-b border-[rgba(232,214,185,0.14)] bg-[rgba(18,16,14,0.42)] px-[26px]">
              {/* 左侧品牌标识 */}
              <button
                type="button"
                onClick={() => {
                  setActiveView('shelf');
                  setActiveTab('home');
                }}
                className="flex cursor-pointer items-center gap-[10px] text-left"
              >
                <span className="flex size-[34px] items-center justify-center rounded-full border border-[rgba(232,214,185,0.34)] bg-[#D4714A] text-white shadow-sm">
                  <IconBagFill className="size-[17px]" />
                </span>
                <div className="flex flex-col">
                  <span className="text-[14.5px] leading-[17px] font-semibold tracking-tight text-[#F7F3EC]">
                    {brandName} · ATELIER
                  </span>
                  <span className="text-[10px] tracking-[0.14em] text-[#C2B39E]">
                    SPATIAL GALLERY
                  </span>
                </div>
              </button>

              {/* 中央导航分段栏（首页 / 搜索 / 消息 / 购物袋 / 我的） */}
              <nav aria-label="主导航栏" className="flex items-center gap-[4px] rounded-full border border-[rgba(232,214,185,0.16)] bg-[rgba(255,255,255,0.05)] p-[4px]">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeView === 'shelf' && activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setDetailMode('overview');
                        setActiveView('shelf');
                      }}
                      className={`relative flex cursor-pointer items-center gap-[6px] rounded-full px-[14px] py-[6px] text-[13px] font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-[#F5F2EC] text-[#1D1B19] shadow-xs'
                          : 'text-[#C8BFB3] hover:bg-[rgba(255,255,255,0.08)] hover:text-white'
                      }`}
                    >
                      {item.renderIcon('size-[16px]')}
                      <span>{item.label}</span>
                      {item.id === 'cart' && cartCount > 0 && (
                        <span
                          className={`ml-[2px] flex h-[17px] min-w-[17px] items-center justify-center rounded-full px-[5px] text-[10.5px] font-semibold tabular-nums ${
                            isActive ? 'bg-[#D4714A] text-white' : 'bg-[#D4714A]/90 text-white'
                          }`}
                        >
                          {cartCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* 右侧透明状态与快捷返回桌面 */}
              <div className="flex items-center gap-[10px]">
                <span className="flex items-center gap-[6px] rounded-full border border-[rgba(134,199,156,0.28)] bg-[rgba(94,158,118,0.12)] px-[11px] py-[4px] text-[11.5px] text-[#A8DFBA]">
                  <span className="size-[6px] rounded-full bg-[#68C78A]" />
                  <span>透明实付体验</span>
                </span>
              </div>
            </header>
          )}

          {/* 主内容区域 */}
          <div className="relative min-h-0 flex-1 overflow-hidden">
            {activeView === 'shelf' && (
              <RedesignShelfView
                activeTab={activeTab}
                activeFilter={activeFilter}
                onSelectFilter={setActiveFilter}
                selectedProductId={selectedProductId}
                favoriteIds={favoriteIds}
                cartIds={cartIds}
                completedOrders={completedOrders}
                onOpenProduct={(id) => handleOpenProduct(id, 'overview')}
                onOpenProduct3d={(id) => handleOpenProduct(id, '3d')}
                onToggleFavorite={handleToggleFavorite}
                onToggleCart={handleToggleCart}
                onQuickCheckoutProduct={handleQuickCheckoutProduct}
                onSwitchTab={(tab) => setActiveTab(tab)}
                shelfScrollRef={attachShelfScrollRef}
                onShelfScroll={(top) => {
                  shelfScrollTopRef.current = top;
                }}
              />
            )}

            {activeView === 'detail' && (detailMode === 'overview' || detailMode === '3d') && (
              <RedesignDetailView
                key={activeProduct.id}
                product={activeProduct}
                colorIndex={detailColorIndex}
                sizeIndex={detailSizeIndex}
                is3dMode={is3dPanelActive}
                onSelectColor={handleSelectColorIndex}
                onSelectSize={setDetailSizeIndex}
                onEnter3d={() => setDetailMode('3d')}
                onExpandSpecs={() => setDetailMode('specs')}
                onBack={() => {
                  if (is3dPanelActive) {
                    setDetailMode('overview');
                  } else {
                    setActiveView('shelf');
                  }
                }}
                onBuyNow={handleBuyNow}
              />
            )}

            {activeView === 'detail' && detailMode === 'specs' && (
              <RedesignSpecsView
                key={`${activeProduct.id}-specs`}
                product={activeProduct}
                onBack={() => setDetailMode('overview')}
                onEnter3d={() => setDetailMode('3d')}
              />
            )}

            {activeView === 'checkout' && (
              <RedesignCheckoutView
                product={activeProduct}
                colorIndex={detailColorIndex}
                sizeIndex={detailSizeIndex}
                onCancel={() => setActiveView('detail')}
                onConfirmPay={() => setShowApplePayModal(true)}
              />
            )}

            {activeView === 'order-complete' && (
              <RedesignOrderCompleteView
                product={activeProduct}
                colorIndex={detailColorIndex}
                sizeIndex={detailSizeIndex}
                paidAmount={paidAmount}
                onCloseWindow={() => {
                  if (onExitToHome) onExitToHome();
                  else setActiveView('shelf');
                }}
                onContinueShopping={() => {
                  setActiveView('shelf');
                  setActiveTab('home');
                }}
              />
            )}

            {/* 正向启动过渡遮罩 */}
            {showSplash && (
              <button
                type="button"
                aria-label="跳过启动欢迎页"
                onClick={() => setShowSplash(false)}
                className="absolute inset-0 z-40 flex cursor-pointer flex-col items-center justify-center gap-[16px] bg-[rgba(20,18,16,0.92)] transition-opacity duration-250"
                style={{ opacity: splashExiting ? 0 : 1 }}
              >
                <div className="flex size-[72px] items-center justify-center rounded-full border border-[rgba(232,214,185,0.4)] bg-[#D4714A] text-white shadow-[0_14px_40px_rgba(212,113,74,0.36)]">
                  <IconBagFill className="size-[32px]" />
                </div>
                <div className="flex flex-col items-center gap-[4px]">
                  <span className="text-[22px] font-semibold tracking-wide text-[#F7F3EC]">
                    {brandName} · ATELIER
                  </span>
                  <span className="text-[12px] tracking-[0.2em] text-[#C8B79E]">
                    SPATIAL LIVING GALLERY
                  </span>
                </div>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* 独立靠前 3D 前景层：详情底部悬浮操作条 + 3D 模型空间控制栏 + 窗口拖拽横条 + Apple Pay 弹窗 */}
      <SpatialForegroundLayer>
        <div
          className="pointer-events-none absolute z-20 h-[720px] w-[1280px]"
          style={{
            left: `${WINDOW_BASE_LEFT + windowOffset.x}px`,
            top: `${WINDOW_BASE_TOP + windowOffset.y}px`,
            transform: windowSpatialTransform,
            transformOrigin: 'center center',
            transition: windowSpatialTransition,
          }}
        >
          {/* 详情/参数页底部居中悬浮操作栏（3D 模式下隐去，交由 3D 控制栏与侧翼购买按钮接管） */}
          {!showSplash && activeView === 'detail' && !is3dPanelActive && (
            <div className="pointer-events-auto absolute bottom-[-30px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-[12px] rounded-full border border-[rgba(232,214,185,0.28)] px-[12px] py-[9px] shadow-[0_20px_48px_rgba(0,0,0,0.42)]"
              style={{
                backgroundColor: 'rgba(24, 22, 20, 0.82)',
                backdropFilter: 'blur(48px) saturate(1.2)',
                WebkitBackdropFilter: 'blur(48px) saturate(1.2)',
              }}
            >
              {/* 视图模式三段切换 */}
              <div className="flex items-center gap-[4px] rounded-full bg-[rgba(255,255,255,0.06)] p-[3px]">
                {(
                  [
                    { id: 'overview', label: '商品概览' },
                    { id: 'specs', label: '参数档案' },
                    { id: '3d', label: '3D 空间' },
                  ] as const
                ).map((tab) => {
                  const active = detailMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setDetailMode(tab.id)}
                      className={`flex cursor-pointer items-center gap-[5px] rounded-full px-[15px] py-[7px] text-[13.5px] font-medium transition-all ${
                        active
                          ? 'bg-[#F5F2EC] text-[#1D1B19] shadow-xs'
                          : 'text-[#CFC6BA] hover:text-white'
                      }`}
                    >
                      {tab.id === '3d' && (
                        <IconCubeTransparent
                          className={`size-[14px] ${active ? 'text-[#C86641]' : 'text-[#E3B678]'}`}
                        />
                      )}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <span aria-hidden className="h-[22px] w-px bg-[rgba(232,214,185,0.2)]" />

              {/* 收藏 + 加购 + 购买 */}
              <button
                type="button"
                aria-label={isFavorited ? '取消收藏' : '收藏商品'}
                onClick={() => handleToggleFavorite(activeProduct.id)}
                className={`flex size-[40px] cursor-pointer items-center justify-center rounded-full border transition-all ${
                  isFavorited
                    ? 'border-[#D4714A]/60 bg-[#D4714A]/25 text-[#F69B7B]'
                    : 'border-[rgba(232,214,185,0.18)] bg-[rgba(255,255,255,0.06)] text-[#EFEAE2] hover:bg-[rgba(255,255,255,0.14)]'
                }`}
              >
                <IconHeart filled={isFavorited} className="size-[18px]" />
              </button>

              <button
                type="button"
                onClick={() => handleToggleCart(activeProduct.id)}
                className={`flex h-[40px] cursor-pointer items-center gap-[6px] rounded-full border px-[16px] text-[13.5px] font-medium transition-all ${
                  isAddedToCart
                    ? 'border-[rgba(134,199,156,0.45)] bg-[rgba(94,158,118,0.2)] text-[#A8DFBA]'
                    : 'border-[rgba(232,214,185,0.2)] bg-[rgba(255,255,255,0.07)] text-[#F2EAE0] hover:bg-[rgba(255,255,255,0.14)]'
                }`}
              >
                <IconCart className="size-[16px]" />
                <span>{isAddedToCart ? '已在购物袋' : '加入购物袋'}</span>
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="flex h-[40px] cursor-pointer items-center justify-center rounded-full bg-[#D4714A] px-[22px] text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(212,113,74,0.34)] transition-all hover:brightness-110 active:scale-[0.98]"
              >
                立即购买 · ¥{activeProduct.price}
              </button>
            </div>
          )}

          {/* 3D 模式底部控制栏 */}
          {is3dPanelActive && (
            <RedesignModel3dDock
              colors={activeMeta.colors}
              selectedColorIndex={detailColorIndex}
              onSelectColor={handleSelectColorIndex}
              isOneToOne={isOneToOne}
              onToggleOneToOne={() => onToggleOneToOne?.()}
              isBoundsActive={isBoundsActive}
              onToggleBounds={() => onToggleBounds?.()}
              showDimensions={showDimensions}
              onToggleDimensions={() => onToggleDimensions?.()}
              isPlacedOnTable={lampPlacement === 'tabletop'}
              onTogglePlaceOnTable={() => onToggleLampPlacement?.()}
              isLampOn={isLampOn}
              onToggleLamp={() => onToggleLamp?.()}
              onReset={() => {
                handleSelectColorIndex(0);
                onReset3dModel?.();
              }}
              onClose={() => setDetailMode('overview')}
              animClassName="animate-model-toolbar-in"
            />
          )}

          {/* 窗口底部空间拖拽横条与关闭圆点 */}
          <WindowControls
            variant={showSplash ? 'splash' : is3dPanelActive ? '3d-panel' : 'window'}
            onCloseClick={onExitToHome ?? (() => setActiveView('shelf'))}
            onGrabberDragStart={handleGrabberDragStart}
            onGrabberDragMove={handleGrabberDragMove}
            onGrabberDragEnd={handleGrabberDragEnd}
            onGrabberDoubleClick={handleGrabberDoubleClick}
          />

          {/* Apple Pay Optic ID 确认弹窗（补偿 320/152 基准位与 368/161 的偏移，确保在 1920×1080 画布绝对居中） */}
          {applePayPresence.renderedValue && (
            <div className="pointer-events-none absolute left-[48px] top-[9px]">
              <ApplePayConfirmModal
                product={applePayPresence.renderedValue.product}
                totalAmount={applePayPresence.renderedValue.totalAmount}
                isNegativeMode={false}
                includeCouponBundle={false}
                brand={brand}
                modalPhase={applePayPresence.phase}
                onCancel={() => setShowApplePayModal(false)}
                onConfirmPay={handleConfirmApplePay}
              />
            </div>
          )}
        </div>
      </SpatialForegroundLayer>
    </>
  );
});
