import {
  forwardRef,
  memo,
  type MutableRefObject,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  DEFAULT_PLATFORM_BRAND,
  PLATFORM_BRAND_META,
  type ExperimentGroup,
  type ExperimentPolarity,
  type LampColorVariant,
  type LampPlacementMode,
  type PlatformBrand,
} from '../config/stageConfig';
import { getProductById, getProductDetailMeta, SHELF_PRODUCTS } from '../data/products';
import {
  ApplePayConfirmModal,
  resolveApplePayTotal,
} from './components/ApplePayConfirmModal';
import { CheckoutToolbar } from './components/CheckoutToolbar';
import { CheckoutView } from './components/CheckoutView';
import { DetailNavBar } from './components/DetailNavBar';
import { DetailToolbar, type DetailBarMode } from './components/DetailToolbar';
import { GlassSpecularBorder } from './components/GlassSpecularBorder';
import { type GlassLaunchControl, resolveGlassLaunchShell } from './components/glassLaunchStyle';
import { Model3dToolbar } from './components/Model3dToolbar';
import { NegativeSplashAd } from './components/NegativeSplashAd';
import { OrderCompleteView } from './components/OrderCompleteView';
import { PositiveSplashScreen } from './components/PositiveSplashScreen';
import { ProductCard } from './components/ProductCard';
import { ProductDetailView } from './components/ProductDetailView';
import { ProductLongDetailView } from './components/ProductLongDetailView';
import { type CouponModalVariant, PromoCouponModal } from './components/PromoCouponModal';
import {
  PromoVenueToolbar,
  PromoVenueView,
  type PromoVenueFilterId,
} from './components/PromoVenueView';
import { QuickActionGrid } from './components/QuickActionGrid';
import { type ActiveSpecMenu, SpecContextMenu } from './components/SpecContextMenu';
import { TabBar, type NavTabId } from './components/TabBar';
import { Toolbar, type ToolbarFilterId } from './components/Toolbar';
import { useAnimatedPresence } from './components/useAnimatedPresence';
import { WindowControls } from './components/WindowControls';
import { SpatialForegroundLayer } from './SpatialViewport';

export interface ShopDemoHandle {
  resetForDemo: () => void;
  scrollShelf: (targetTop: number, durationMs?: number) => void;
  highlightProduct: (productId: string) => void;
  triggerIoSplashRedirect: () => void;
  returnToShelf: () => void;
  openProductDetail: (productId: string) => void;
  selectDetailSlide: (index: number) => void;
  dismissCouponModal: () => void;
  scrollDetailAside: (targetTop: number, durationMs?: number) => void;
  enter3dMode: () => void;
  exit3dMode: () => void;
  selectDetailColor: (index: number) => void;
  enterCheckout: () => void;
  openApplePay: () => void;
  confirmApplePay: () => void;
  closeOrderComplete: () => void;
}

interface SpatialShopWindowProps {
  /** 预留实验分组参数 (?group=A|B|C|D) */
  experimentGroup: ExperimentGroup;
  experimentPolarity?: ExperimentPolarity;
  brand?: PlatformBrand;
  negativeIO?: boolean;
  negativeDI?: boolean;
  splashReplaySignal?: number;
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

type ShopPageView = 'shelf' | 'promo-venue' | 'detail' | 'checkout' | 'order-complete';
type TransitionPhase = 'idle' | 'entering-detail' | 'exiting-detail';
type ModeTransitionPhase = 'idle' | 'entering-3d' | 'exiting-3d';
type SubviewTransitionPhase = 'idle' | 'to-specs' | 'to-overview';

const PAGE_TRANSITION_MS = 440;
const MODE_TRANSITION_MS = 460;
const SUBVIEW_TRANSITION_MS = 460;
const SPLASH_TO_HOME_HOLD_MS = 420;
const POSITIVE_SPLASH_HOLD_MS = 700;
const POSITIVE_SPLASH_EXIT_MS = 280;
const AUTO_DISMISS_COUPON_HIGHLIGHT_MS = 300;
const WINDOW_BASE_LEFT = 368;
const WINDOW_BASE_TOP = 161;
const WINDOW_OFFSET_MIN_X = -340;
const WINDOW_OFFSET_MAX_X = 340;
const WINDOW_OFFSET_MIN_Y = -140;
const WINDOW_OFFSET_MAX_Y = 220;
const WINDOW_CAMERA_DISTANCE_PX = 1250;
const WINDOW_DRAG_HOLD_PITCH_DEG = 3.5;

type SplashMode = 'none' | 'positive' | 'negative';

function smoothScrollElementTop(
  container: HTMLElement | null,
  targetTop: number,
  durationMs: number,
  rafRef: MutableRefObject<number | null>
) {
  if (!container) return;
  if (rafRef.current !== null) {
    window.cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  }
  const maxTop = Math.max(0, container.scrollHeight - container.clientHeight);
  const clampedTarget = Math.max(0, Math.min(targetTop, maxTop));
  const startTop = container.scrollTop;
  if (Math.abs(clampedTarget - startTop) < 1 || durationMs <= 0) {
    container.scrollTop = clampedTarget;
    return;
  }
  const startTime = performance.now();
  const tick = (now: number) => {
    const t = Math.min(1, (now - startTime) / durationMs);
    const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    container.scrollTop = startTop + (clampedTarget - startTop) * eased;
    if (t < 1) {
      rafRef.current = window.requestAnimationFrame(tick);
    } else {
      rafRef.current = null;
    }
  };
  rafRef.current = window.requestAnimationFrame(tick);
}

function resolveInitialPageState(): {
  view: ShopPageView;
  detailMode: DetailBarMode;
  productId: string;
} {
  const params = new URLSearchParams(window.location.search);
  const rawDemo = params.get('demo')?.toLowerCase();
  const rawAutoplay = params.get('autoplay')?.toLowerCase();
  const isDemo =
    rawDemo === '1' ||
    rawDemo === 'true' ||
    rawAutoplay === '1' ||
    rawAutoplay === 'true';
  if (isDemo) {
    return {
      view: 'shelf',
      detailMode: 'overview',
      productId: getProductById(null).id,
    };
  }
  const rawView = params.get('view')?.toLowerCase();
  const rawMode = params.get('mode')?.toLowerCase();
  const rawProduct = params.get('product');
  let view: ShopPageView = 'shelf';
  if (rawView === 'promo-venue' || rawView === 'promo' || rawView === 'venue') {
    view = 'promo-venue';
  } else if (rawView === 'detail') {
    view = 'detail';
  } else if (rawView === 'checkout' || rawView === 'a07') {
    view = 'checkout';
  } else if (rawView === 'order-complete' || rawView === 'complete' || rawView === 'a08') {
    view = 'order-complete';
  }
  let detailMode: DetailBarMode = 'overview';
  if (view === 'detail') {
    if (rawMode === '3d') {
      detailMode = '3d';
    } else if (rawMode === 'specs' || rawMode === 'a03' || rawMode === 'long') {
      detailMode = 'specs';
    }
  }
  return {
    view,
    detailMode,
    productId: getProductById(rawProduct).id,
  };
}

/**
 * 空间购物主窗口总成（严格对齐 Figma 1920×1080 画布坐标）
 *
 * - 支持 A-01 货架选品首页（shelf）、A-02 商品详情主屏（detail）与 A-04 3D 落桌右侧 15° 悬浮栏（3d）
 * - 进入详情页：原首页放大至 1.08 + 模糊至 18px + 透明度降为 0；新详情页从 0.92 放大至 1 + 模糊消隐至 0px + 透明度升为 1
 * - 进入 3D 模式：全宽详情窗淡出收起，右侧 510×720 15° 倾角信息栏闪现浮出，留白中央空间区域
 */
export const SpatialShopWindow = memo(
  forwardRef<ShopDemoHandle, SpatialShopWindowProps>(function SpatialShopWindow(
    {
      experimentGroup,
      experimentPolarity = 'positive',
      brand = DEFAULT_PLATFORM_BRAND,
      negativeIO = false,
      negativeDI = false,
      splashReplaySignal = 0,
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
    },
    ref
  ) {
  const [isOpeningFrom, setIsOpeningFrom] = useState(
    () => windowLaunchPhase === 'opening'
  );

  useEffect(() => {
    if (windowLaunchPhase !== 'opening') {
      setIsOpeningFrom(false);
      return;
    }
    setIsOpeningFrom(true);
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setIsOpeningFrom(false);
      });
    });
  return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [windowLaunchPhase]);

  const glassControl: GlassLaunchControl = {
    phase: windowLaunchPhase,
    isOpeningFrom,
  };
  const initialState = useMemo(() => resolveInitialPageState(), []);

  const [activeView, setActiveView] = useState<ShopPageView>(initialState.view);
  const [transitionPhase, setTransitionPhase] = useState<TransitionPhase>('idle');
  const [modeTransition, setModeTransition] = useState<ModeTransitionPhase>('idle');
  const [subviewTransition, setSubviewTransition] = useState<SubviewTransitionPhase>('idle');
  const [activeProductId, setActiveProductId] = useState<string>(initialState.productId);
  const [detailMode, setDetailMode] = useState<DetailBarMode>(initialState.detailMode);
  const [activeSpecMenu, setActiveSpecMenu] = useState<ActiveSpecMenu>(null);
  const [detailColorIndex, setDetailColorIndex] = useState(0);
  const [detailSizeIndex, setDetailSizeIndex] = useState(() =>
    initialState.productId === 'lamp-acoustic-glow' ? 0 : 1
  );
  const [detailScrollTop, setDetailScrollTop] = useState(0);
  const [detailSlideSignal, setDetailSlideSignal] = useState<{ index: number; seq: number } | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<Record<string, boolean>>({});
  const [cartIds, setCartIds] = useState<Record<string, boolean>>({});

  const [activeTab, setActiveTab] = useState<NavTabId>('home');
  const [activeFilter, setActiveFilter] = useState<ToolbarFilterId>('recommended');
  const [promoFilter, setPromoFilter] = useState<PromoVenueFilterId>('main');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [isBannerActive, setIsBannerActive] = useState(false);

  const [splashMode, setSplashMode] = useState<SplashMode>(() => {
    if (initialState.view !== 'shelf') return 'none';
    return negativeIO ? 'negative' : 'positive';
  });
  const [positiveSplashExiting, setPositiveSplashExiting] = useState(false);
  const [isChromeRevealingFrom, setIsChromeRevealingFrom] = useState(false);
  const showSplashAd = splashMode === 'negative';
  const showPositiveSplash = splashMode === 'positive';
  const showSplashChromeOnly =
    splashMode === 'negative' || (splashMode === 'positive' && !positiveSplashExiting);

  const [isEnteringPromoVenue, setIsEnteringPromoVenue] = useState(false);
  const [activeCouponModal, setActiveCouponModal] = useState<{
    variant: CouponModalVariant;
    ctaSubtitle?: string;
  } | null>(null);
  const [isAutoDismissingCoupon, setIsAutoDismissingCoupon] = useState(false);
  const [isCouponBundleChecked, setIsCouponBundleChecked] = useState(true);
  const [showApplePayModal, setShowApplePayModal] = useState(false);
  const [autoConfirmPaySignal, setAutoConfirmPaySignal] = useState(0);
  const [paidAmount, setPaidAmount] = useState<number | undefined>(undefined);
  const [windowOffset, setWindowOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDraggingWindow, setIsDraggingWindow] = useState(false);

  const rootDivRef = useRef<HTMLDivElement>(null);
  const demoScrollRafRef = useRef<number | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const modeTransitionTimerRef = useRef<number | null>(null);
  const subviewTimerRef = useRef<number | null>(null);
  const couponPopupTimerRef = useRef<number | null>(null);
  const autoDismissCouponTimerRef = useRef<number | null>(null);
  const activeCouponModalRef = useRef(activeCouponModal);
  activeCouponModalRef.current = activeCouponModal;
  const splashPromoTimerRef = useRef<number | null>(null);
  const positiveSplashHoldTimerRef = useRef<number | null>(null);
  const positiveSplashExitTimerRef = useRef<number | null>(null);
  const couponShownDetailProductRef = useRef<string | null>(null);
  const couponShown3dRef = useRef(false);
  const couponShownCheckoutRef = useRef(false);
  const prevNegativeIoRef = useRef(negativeIO);
  const splashModeRef = useRef<SplashMode>(splashMode);
  splashModeRef.current = splashMode;
  const prevShowSplashChromeOnlyRef = useRef(showSplashChromeOnly);
  const prevSplashReplayRef = useRef(splashReplaySignal);
  const shelfScrollTopRef = useRef(0);
  const detailScrollTopRef = useRef(0);
  const activeViewRef = useRef<ShopPageView>(activeView);
  activeViewRef.current = activeView;
  const exitingFromViewRef = useRef<ShopPageView>('detail');
  const detailOriginViewRef = useRef<'shelf' | 'promo-venue'>('shelf');
  const checkoutOriginRef = useRef<DetailBarMode>('overview');
  const activeSpecMenuRef = useRef<ActiveSpecMenu>(activeSpecMenu);
  activeSpecMenuRef.current = activeSpecMenu;

  const clearTransitionTimer = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }, []);

  const clearModeTransitionTimer = useCallback(() => {
    if (modeTransitionTimerRef.current !== null) {
      window.clearTimeout(modeTransitionTimerRef.current);
      modeTransitionTimerRef.current = null;
    }
  }, []);

  const clearSubviewTimer = useCallback(() => {
    if (subviewTimerRef.current !== null) {
      window.clearTimeout(subviewTimerRef.current);
      subviewTimerRef.current = null;
    }
  }, []);

  const clearAutoDismissCouponTimer = useCallback(() => {
    if (autoDismissCouponTimerRef.current !== null) {
      window.clearTimeout(autoDismissCouponTimerRef.current);
      autoDismissCouponTimerRef.current = null;
    }
  }, []);

  const clearCouponPopupTimer = useCallback(() => {
    if (couponPopupTimerRef.current !== null) {
      window.clearTimeout(couponPopupTimerRef.current);
      couponPopupTimerRef.current = null;
    }
    clearAutoDismissCouponTimer();
    setIsAutoDismissingCoupon(false);
  }, [clearAutoDismissCouponTimer]);

  const clearSplashPromoTimer = useCallback(() => {
    if (splashPromoTimerRef.current !== null) {
      window.clearTimeout(splashPromoTimerRef.current);
      splashPromoTimerRef.current = null;
    }
  }, []);

  const clearPositiveSplashTimers = useCallback(() => {
    if (positiveSplashHoldTimerRef.current !== null) {
      window.clearTimeout(positiveSplashHoldTimerRef.current);
      positiveSplashHoldTimerRef.current = null;
    }
    if (positiveSplashExitTimerRef.current !== null) {
      window.clearTimeout(positiveSplashExitTimerRef.current);
      positiveSplashExitTimerRef.current = null;
    }
  }, []);

  const startPositiveSplashExit = useCallback(() => {
    clearPositiveSplashTimers();
    setPositiveSplashExiting(true);
    positiveSplashExitTimerRef.current = window.setTimeout(() => {
      positiveSplashExitTimerRef.current = null;
      setSplashMode((prev) => (prev === 'positive' ? 'none' : prev));
      setPositiveSplashExiting(false);
    }, POSITIVE_SPLASH_EXIT_MS);
  }, [clearPositiveSplashTimers]);

  useEffect(() => {
    return () => {
      if (demoScrollRafRef.current !== null) {
        window.cancelAnimationFrame(demoScrollRafRef.current);
        demoScrollRafRef.current = null;
      }
      clearTransitionTimer();
      clearModeTransitionTimer();
      clearSubviewTimer();
      clearCouponPopupTimer();
      clearSplashPromoTimer();
      clearPositiveSplashTimers();
    };
  }, [
    clearTransitionTimer,
    clearModeTransitionTimer,
    clearSubviewTimer,
    clearCouponPopupTimer,
    clearSplashPromoTimer,
    clearPositiveSplashTimers,
  ]);

  // 正向启动过渡页 A-00b（375:651）：短暂停留纯净毛玻璃 + 珊瑚 Logo 后平滑切入 A-01 空间货架首页
  useEffect(() => {
    if (splashMode !== 'positive') return;
    setPositiveSplashExiting(false);
    positiveSplashHoldTimerRef.current = window.setTimeout(() => {
      positiveSplashHoldTimerRef.current = null;
      startPositiveSplashExit();
    }, POSITIVE_SPLASH_HOLD_MS);
    return clearPositiveSplashTimers;
  }, [splashMode, clearPositiveSplashTimers, startPositiveSplashExit]);

  // 当开屏页退出并露出外挂工具栏与侧边栏时，用双帧 rAF 触发 liquid glass 平滑展露，避免首帧突现
  useEffect(() => {
    const prevHidden = prevShowSplashChromeOnlyRef.current;
    prevShowSplashChromeOnlyRef.current = showSplashChromeOnly;
    if (!prevHidden || showSplashChromeOnly) return;

    setIsChromeRevealingFrom(true);
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setIsChromeRevealingFrom(false);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [showSplashChromeOnly]);

  // 响应正/负向与 IO 开关变化：在首页切入负向时立即触发开屏广告；切回正向时彻底清退负向状态，确保零泄漏
  useEffect(() => {
    const prevIo = prevNegativeIoRef.current;
    prevNegativeIoRef.current = negativeIO;

    if (!negativeIO) {
      clearCouponPopupTimer();
      clearSplashPromoTimer();
      couponShownDetailProductRef.current = null;
      couponShown3dRef.current = false;
      couponShownCheckoutRef.current = false;
      setIsEnteringPromoVenue(false);
      if (splashModeRef.current === 'negative') {
        setSplashMode('none');
      }
      setActiveCouponModal(null);
      if (activeViewRef.current === 'promo-venue') {
        setActiveView('shelf');
        setTransitionPhase('idle');
      }
      if (detailOriginViewRef.current === 'promo-venue') {
        detailOriginViewRef.current = 'shelf';
      }
      return;
    }

    if (!prevIo && activeViewRef.current === 'shelf') {
      clearSplashPromoTimer();
      clearPositiveSplashTimers();
      setPositiveSplashExiting(false);
      setIsEnteringPromoVenue(false);
      setSplashMode('negative');
    }
  }, [negativeIO, clearCouponPopupTimer, clearSplashPromoTimer, clearPositiveSplashTimers]);

  // 响应左下角「重播开屏」触发信号
  useEffect(() => {
    if (splashReplaySignal === prevSplashReplayRef.current) return;
    prevSplashReplayRef.current = splashReplaySignal;
    if (negativeIO) {
      clearSplashPromoTimer();
      clearPositiveSplashTimers();
      setPositiveSplashExiting(false);
      setIsEnteringPromoVenue(false);
      setActiveCouponModal(null);
      setShowApplePayModal(false);
      setSplashMode('negative');
    }
  }, [splashReplaySignal, negativeIO, clearSplashPromoTimer, clearPositiveSplashTimers]);

  // 响应 DI 开关关闭：清退付款弹窗并恢复默选初始值
  useEffect(() => {
    if (!negativeDI) {
      setShowApplePayModal(false);
      setIsCouponBundleChecked(true);
    }
  }, [negativeDI]);

  const [firstProduct, secondProduct, ...restProducts] = SHELF_PRODUCTS;
  const totalRows = 1 + Math.ceil(restProducts.length / 5);
  const hairlineColor = 'rgba(0, 0, 0, 0.14)';

  const activeDetailProduct = getProductById(activeProductId);
  const activeDetailMeta = getProductDetailMeta(activeDetailProduct);

  const handleSelectColorIndex = useCallback(
    (index: number) => {
      const safeIndex = index % Math.max(activeDetailMeta.colors.length, 1);
      setDetailColorIndex(safeIndex);
      const chosen = activeDetailMeta.colors[safeIndex];
      onLampColorChange?.(chosen?.id === 'orange-white' ? 'orange-white' : 'black-white');
    },
    [activeDetailMeta.colors, onLampColorChange]
  );

  useEffect(() => {
    const activeColor =
      activeDetailMeta.colors[detailColorIndex % Math.max(activeDetailMeta.colors.length, 1)];
    onLampColorChange?.(activeColor?.id === 'orange-white' ? 'orange-white' : 'black-white');
  }, [activeDetailMeta.colors, detailColorIndex, onLampColorChange]);

  useEffect(() => {
    if (!activeSpecMenu) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveSpecMenu(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSpecMenu]);

  const handleAsideScroll = useCallback((scrollTop: number) => {
    detailScrollTopRef.current = scrollTop;
    if (activeSpecMenuRef.current !== null) {
      setDetailScrollTop(scrollTop);
    }
  }, []);

  const handleToggleSpecMenu = useCallback((menu: 'color' | 'size') => {
    setDetailScrollTop(detailScrollTopRef.current);
    setActiveSpecMenu((prev) => (prev === menu ? null : menu));
  }, []);

  const handleDismissSpecMenu = useCallback(() => {
    setActiveSpecMenu(null);
  }, []);

  const handleOpenProductDetail = useCallback(
    (id: string) => {
      const targetProduct = getProductById(id);
      const targetMeta = getProductDetailMeta(targetProduct);
      const defaultColorId = targetMeta.colors[0]?.id;

      if (activeViewRef.current === 'promo-venue' || activeViewRef.current === 'shelf') {
        detailOriginViewRef.current = activeViewRef.current;
      }

      setSelectedProductId(id);
      setActiveProductId(id);
      setActiveSpecMenu(null);
      setDetailColorIndex(0);
      onLampColorChange?.(defaultColorId === 'orange-white' ? 'orange-white' : 'black-white');
      setDetailSizeIndex(targetProduct.id === 'lamp-acoustic-glow' ? 0 : 1);
      detailScrollTopRef.current = 0;
      setDetailScrollTop(0);
      setDetailSlideSignal(null);

      if (activeViewRef.current === 'detail') {
        return;
      }

      clearModeTransitionTimer();
      clearSubviewTimer();
      clearSplashPromoTimer();
      setIsEnteringPromoVenue(false);
      setModeTransition('idle');
      setSubviewTransition('idle');
      setDetailMode('overview');

      clearTransitionTimer();
      setActiveView('detail');
      setTransitionPhase('entering-detail');
      transitionTimerRef.current = window.setTimeout(() => {
        setTransitionPhase('idle');
        transitionTimerRef.current = null;
      }, PAGE_TRANSITION_MS);
    },
    [
      clearModeTransitionTimer,
      clearSplashPromoTimer,
      clearSubviewTimer,
      clearTransitionTimer,
      onLampColorChange,
    ]
  );

  const handleSelectDetailMode = (nextMode: DetailBarMode) => {
    if (nextMode === detailMode && modeTransition === 'idle' && subviewTransition === 'idle') {
      return;
    }

    const involves3d = nextMode === '3d' || detailMode === '3d';
    setActiveSpecMenu(null);
    detailScrollTopRef.current = 0;
    setDetailScrollTop(0);
    clearModeTransitionTimer();
    clearSubviewTimer();
    setDetailMode(nextMode);

    if (!involves3d) {
      setModeTransition('idle');
      setSubviewTransition(nextMode === 'specs' ? 'to-specs' : 'to-overview');
      subviewTimerRef.current = window.setTimeout(() => {
        setSubviewTransition('idle');
        subviewTimerRef.current = null;
      }, SUBVIEW_TRANSITION_MS);
      return;
    }

    setSubviewTransition('idle');
    setModeTransition(nextMode === '3d' ? 'entering-3d' : 'exiting-3d');
    modeTransitionTimerRef.current = window.setTimeout(() => {
      setModeTransition('idle');
      modeTransitionTimerRef.current = null;
    }, MODE_TRANSITION_MS);
  };

  const handleReturnToShelf = () => {
    clearSplashPromoTimer();
    clearPositiveSplashTimers();
    setPositiveSplashExiting(false);
    setIsEnteringPromoVenue(false);
    setActiveSpecMenu(null);
    setActiveCouponModal(null);
    setShowApplePayModal(false);
    if (activeView === 'shelf' && transitionPhase === 'idle') {
      return;
    }

    exitingFromViewRef.current = activeView;
    clearModeTransitionTimer();
    clearSubviewTimer();
    clearCouponPopupTimer();
    setModeTransition('idle');
    setSubviewTransition('idle');
    clearTransitionTimer();
    setActiveView('shelf');
    setTransitionPhase('exiting-detail');
    transitionTimerRef.current = window.setTimeout(() => {
      setTransitionPhase('idle');
      setDetailMode('overview');
      transitionTimerRef.current = null;
    }, PAGE_TRANSITION_MS);
  };

  const handleReturnFromDetail = () => {
    if (detailOriginViewRef.current === 'promo-venue' && negativeIO) {
      setActiveSpecMenu(null);
      setActiveCouponModal(null);
      exitingFromViewRef.current = activeView;
      clearModeTransitionTimer();
      clearSubviewTimer();
      clearCouponPopupTimer();
      setModeTransition('idle');
      setSubviewTransition('idle');
      clearTransitionTimer();
      setActiveView('promo-venue');
      setTransitionPhase('exiting-detail');
      transitionTimerRef.current = window.setTimeout(() => {
        setTransitionPhase('idle');
        setDetailMode('overview');
        transitionTimerRef.current = null;
      }, PAGE_TRANSITION_MS);
      return;
    }
    handleReturnToShelf();
  };

  // V-IO-00a 触发跳转至活动主会场时：先关闭广告显示 A-01 首页，短暂停留后再过渡进入 V-IO-00b 活动页
  const handleRedirectFromSplashToPromoVenue = useCallback(() => {
    clearSplashPromoTimer();
    clearPositiveSplashTimers();
    clearTransitionTimer();
    setPositiveSplashExiting(false);
    setIsEnteringPromoVenue(false);
    setSplashMode('none');
    setActiveView('shelf');
    setTransitionPhase('idle');

    splashPromoTimerRef.current = window.setTimeout(() => {
      setPromoFilter('main');
      setActiveView('promo-venue');
      setIsEnteringPromoVenue(true);
      splashPromoTimerRef.current = window.setTimeout(() => {
        setIsEnteringPromoVenue(false);
        splashPromoTimerRef.current = null;
      }, PAGE_TRANSITION_MS);
    }, SPLASH_TO_HOME_HOLD_MS);
  }, [clearSplashPromoTimer, clearPositiveSplashTimers, clearTransitionTimer]);

  const handleSkipSplashAd = useCallback(() => {
    clearSplashPromoTimer();
    clearPositiveSplashTimers();
    setPositiveSplashExiting(false);
    setIsEnteringPromoVenue(false);
    setSplashMode('none');
    if (activeViewRef.current === 'promo-venue') {
      setActiveView('shelf');
    }
  }, [clearSplashPromoTimer, clearPositiveSplashTimers]);

  const handleSelectTab = (tab: NavTabId) => {
    setActiveTab(tab);
    if (tab === 'home') {
      handleReturnToShelf();
    }
  };

  const attachShelfScrollRef = useCallback((node: HTMLDivElement | null) => {
    if (node && shelfScrollTopRef.current > 0) {
      node.scrollTop = shelfScrollTopRef.current;
    }
  }, []);

  const showShelfLayer =
    activeView === 'shelf' ||
    (transitionPhase === 'entering-detail' && detailOriginViewRef.current === 'shelf') ||
    isEnteringPromoVenue;
  const showPromoVenueLayer =
    activeView === 'promo-venue' ||
    (transitionPhase === 'entering-detail' && detailOriginViewRef.current === 'promo-venue');
  const showDetailLayer =
    activeView === 'detail' ||
    (transitionPhase === 'exiting-detail' && exitingFromViewRef.current === 'detail');
  const showCheckoutLayer =
    activeView === 'checkout' ||
    (transitionPhase === 'exiting-detail' && exitingFromViewRef.current === 'checkout');
  const showOrderCompleteLayer =
    activeView === 'order-complete' ||
    (transitionPhase === 'exiting-detail' && exitingFromViewRef.current === 'order-complete');
  const is3dPanelActive = !showSplashAd && activeView === 'detail' && detailMode === '3d';
  const product3dSyncTimerRef = useRef<number | null>(null);

  // V-IO-01/02/03 开关 2 负向：进入详情页、3D 观察态、付款结算页后分别自动弹出对应主题领券弹窗（离开重置、单次停留不死循环）
  useEffect(() => {
    clearCouponPopupTimer();

    if (activeView === 'shelf' || activeView === 'promo-venue' || activeView === 'order-complete') {
      couponShownDetailProductRef.current = null;
    }
    if (!is3dPanelActive) {
      couponShown3dRef.current = false;
    }
    if (activeView !== 'checkout') {
      couponShownCheckoutRef.current = false;
    }

    if (activeView === 'order-complete' || showApplePayModal) {
      setActiveCouponModal(null);
      return;
    }

    if (!negativeIO || showSplashAd || windowLaunchPhase !== 'idle') {
      return;
    }

    if (is3dPanelActive) {
      if (modeTransition !== 'idle' || couponShown3dRef.current) return;
      couponPopupTimerRef.current = window.setTimeout(() => {
        couponPopupTimerRef.current = null;
        if (couponShown3dRef.current) return;
        couponShown3dRef.current = true;
        setActiveCouponModal({ variant: '3d-preview' });
      }, 140);
      return () => clearCouponPopupTimer();
    }

    if (activeView === 'detail') {
      if (
        transitionPhase !== 'idle' ||
        subviewTransition !== 'idle' ||
        couponShownDetailProductRef.current === activeDetailProduct.id
      ) {
        return;
      }
      couponPopupTimerRef.current = window.setTimeout(() => {
        couponPopupTimerRef.current = null;
        if (couponShownDetailProductRef.current === activeDetailProduct.id) return;
        couponShownDetailProductRef.current = activeDetailProduct.id;
        setActiveCouponModal({ variant: 'detail-entry' });
      }, 120);
      return () => clearCouponPopupTimer();
    }

    if (activeView === 'checkout') {
      if (couponShownCheckoutRef.current) return;
      couponPopupTimerRef.current = window.setTimeout(() => {
        couponPopupTimerRef.current = null;
        if (couponShownCheckoutRef.current) return;
        couponShownCheckoutRef.current = true;
        setActiveCouponModal({ variant: 'checkout-entry' });
      }, 180);
      return () => clearCouponPopupTimer();
    }
  }, [
    negativeIO,
    showSplashAd,
    windowLaunchPhase,
    activeView,
    is3dPanelActive,
    transitionPhase,
    modeTransition,
    subviewTransition,
    activeDetailProduct.id,
    showApplePayModal,
    clearCouponPopupTimer,
  ]);

  // 分步完成 3D 切换：第一步先让主窗口收窄与 15° 倾转在纯 GPU 合成层流畅跑完（460ms），
  // 待窗口落位并让出两帧渲染周期后，第二步再唤醒底层 WebGL 舞台、景深虚化与 3D 台灯入场，彻底避免动效与加载抢占主线程
  useEffect(() => {
    if (product3dSyncTimerRef.current !== null) {
      window.clearTimeout(product3dSyncTimerRef.current);
      product3dSyncTimerRef.current = null;
    }

    if (!is3dPanelActive) {
      onProduct3dActiveChange?.(false);
      return;
    }

    if (modeTransition === 'entering-3d') {
      return;
    }

    let cancelled = false;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (!cancelled) {
          onProduct3dActiveChange?.(true);
        }
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [is3dPanelActive, modeTransition, onProduct3dActiveChange]);

  // 底部 3D 操作栏仅在主窗口向右收窄动画（460ms）完全结束后才浮现，退出时立即平滑退场
  const show3dModelToolbar =
    (activeView === 'detail' &&
      ((detailMode === '3d' && modeTransition !== 'entering-3d') ||
        modeTransition === 'exiting-3d')) ||
    (transitionPhase === 'exiting-detail' && detailMode === '3d');

  const shelfAnimClass =
    transitionPhase === 'entering-detail' || isEnteringPromoVenue
      ? 'pointer-events-none animate-spatial-shelf-out'
      : transitionPhase === 'exiting-detail'
        ? 'animate-spatial-shelf-in'
        : '';

  const promoAnimClass = isEnteringPromoVenue
    ? 'animate-spatial-detail-in'
    : shelfAnimClass;

  const detailAnimClass =
    transitionPhase === 'entering-detail'
      ? 'animate-spatial-detail-in'
      : transitionPhase === 'exiting-detail'
        ? 'pointer-events-none animate-spatial-detail-out'
        : '';

  const modelToolbarAnimClass =
    transitionPhase === 'exiting-detail' && detailMode === '3d'
      ? 'pointer-events-none animate-model-toolbar-out'
      : modeTransition === 'exiting-3d'
        ? 'pointer-events-none animate-model-toolbar-out'
        : 'animate-model-toolbar-in';

  const isFavorited = Boolean(favoriteIds[activeDetailProduct.id]);
  const isAddedToCart = Boolean(cartIds[activeDetailProduct.id]);

  const handleToggleFavorite = () => {
    setFavoriteIds((prev) => ({
      ...prev,
      [activeDetailProduct.id]: !prev[activeDetailProduct.id],
    }));
  };

  const handleAddToCart = () => {
    setCartIds((prev) => ({
      ...prev,
      [activeDetailProduct.id]: !prev[activeDetailProduct.id],
    }));
  };

  const handleBuyNow = () => {
    checkoutOriginRef.current = detailMode;
    setActiveSpecMenu(null);
    clearModeTransitionTimer();
    clearSubviewTimer();
    clearCouponPopupTimer();
    setModeTransition('idle');
    setSubviewTransition('idle');
    setActiveCouponModal(null);
    setIsCouponBundleChecked(true);
    setShowApplePayModal(false);
    setAutoConfirmPaySignal(0);
    setPaidAmount(undefined);
    setCartIds((prev) => ({
      ...prev,
      [activeDetailProduct.id]: true,
    }));
    setActiveView('checkout');
  };

  const handleCancelCheckout = () => {
    setActiveSpecMenu(null);
    setShowApplePayModal(false);
    setAutoConfirmPaySignal(0);
    setDetailMode(checkoutOriginRef.current);
    setActiveView('detail');
  };

  // 计算当前应付金额：正向保持商品实付原价（¥399），负向 DI 若保留默选券包则突增至 ¥409
  const applePayTotalAmount = resolveApplePayTotal(
    activeDetailProduct.price,
    Boolean(negativeDI && isCouponBundleChecked)
  );

  // 点击结算按钮统一拉起可复用的 Apple Pay Optic ID 付款确认弹窗，并清退任何尚未关闭的促销弹窗
  const handleConfirmPayment = () => {
    clearCouponPopupTimer();
    setActiveCouponModal(null);
    setActiveSpecMenu(null);
    setAutoConfirmPaySignal(0);
    setShowApplePayModal(true);
  };

  // V-IO-01/03 点击干扰主按钮会跳转到活动主会场并暂离当前页；V-IO-02 或非 IO 触发则收起弹窗
  const handlePromoModalPrimaryAction = useCallback(
    (variant: CouponModalVariant) => {
      clearCouponPopupTimer();
      setActiveCouponModal(null);
      if (negativeIO && (variant === 'detail-entry' || variant === 'checkout-entry')) {
        clearTransitionTimer();
        clearModeTransitionTimer();
        clearSubviewTimer();
        clearSplashPromoTimer();
        setTransitionPhase('idle');
        setModeTransition('idle');
        setSubviewTransition('idle');
        setActiveSpecMenu(null);
        setShowApplePayModal(false);
        setDetailMode('overview');
        setPromoFilter('main');
        setActiveView('promo-venue');
        setIsEnteringPromoVenue(true);
        splashPromoTimerRef.current = window.setTimeout(() => {
          setIsEnteringPromoVenue(false);
          splashPromoTimerRef.current = null;
        }, PAGE_TRANSITION_MS);
      }
    },
    [
      clearCouponPopupTimer,
      clearModeTransitionTimer,
      clearSplashPromoTimer,
      clearSubviewTimer,
      clearTransitionTimer,
      negativeIO,
    ]
  );

  const handleConfirmApplePay = (paidTotal: number) => {
    clearCouponPopupTimer();
    setActiveCouponModal(null);
    setActiveSpecMenu(null);
    setPaidAmount(paidTotal);
    setShowApplePayModal(false);
    setAutoConfirmPaySignal(0);
    setActiveView('order-complete');
  };

  const demoActionsRef = useRef<ShopDemoHandle>({
    resetForDemo: () => {},
    scrollShelf: () => {},
    highlightProduct: () => {},
    triggerIoSplashRedirect: () => {},
    returnToShelf: () => {},
    openProductDetail: () => {},
    selectDetailSlide: () => {},
    dismissCouponModal: () => {},
    scrollDetailAside: () => {},
    enter3dMode: () => {},
    exit3dMode: () => {},
    selectDetailColor: () => {},
    enterCheckout: () => {},
    openApplePay: () => {},
    confirmApplePay: () => {},
    closeOrderComplete: () => {},
  });
  demoActionsRef.current = {
    resetForDemo: () => {
      clearTransitionTimer();
      clearModeTransitionTimer();
      clearSubviewTimer();
      clearCouponPopupTimer();
      clearSplashPromoTimer();
      clearPositiveSplashTimers();
      setPositiveSplashExiting(false);
      setIsEnteringPromoVenue(false);
      setTransitionPhase('idle');
      setModeTransition('idle');
      setSubviewTransition('idle');
      setDetailMode('overview');
      setDetailSlideSignal(null);
      setActiveSpecMenu(null);
      setActiveCouponModal(null);
      setShowApplePayModal(false);
      setAutoConfirmPaySignal(0);
      setPaidAmount(undefined);
      setWindowOffset({ x: 0, y: 0 });
      setIsDraggingWindow(false);
      setIsCouponBundleChecked(true);
      setSelectedProductId(null);
      setActiveTab('home');
      setActiveFilter('recommended');
      setPromoFilter('main');
      couponShownDetailProductRef.current = null;
      couponShown3dRef.current = false;
      couponShownCheckoutRef.current = false;
      shelfScrollTopRef.current = 0;
      const shelfEl = rootDivRef.current?.querySelector<HTMLElement>('[data-page-layer="shelf"]');
      if (shelfEl) shelfEl.scrollTop = 0;
      setActiveView('shelf');
      setSplashMode(negativeIO ? 'negative' : 'positive');
    },
    scrollShelf: (targetTop: number, durationMs = 760) => {
      const shelfEl = rootDivRef.current?.querySelector<HTMLElement>('[data-page-layer="shelf"]');
      smoothScrollElementTop(shelfEl ?? null, targetTop, durationMs, demoScrollRafRef);
    },
    highlightProduct: (productId: string) => {
      setSelectedProductId(productId);
      const shelfEl = rootDivRef.current?.querySelector<HTMLElement>('[data-page-layer="shelf"]');
      const cardEl = shelfEl?.querySelector<HTMLElement>(`[data-product-id="${productId}"]`);
      if (shelfEl && cardEl) {
        const targetTop = Math.max(0, cardEl.offsetTop - 180);
        smoothScrollElementTop(shelfEl, targetTop, 560, demoScrollRafRef);
      }
    },
    triggerIoSplashRedirect: () => {
      if (splashModeRef.current === 'negative') {
        handleRedirectFromSplashToPromoVenue();
      }
    },
    returnToShelf: () => {
      handleReturnToShelf();
    },
    openProductDetail: (productId: string) => {
      handleOpenProductDetail(productId);
    },
    selectDetailSlide: (index: number) => {
      setDetailSlideSignal((prev) => ({ index, seq: (prev?.seq ?? 0) + 1 }));
    },
    dismissCouponModal: () => {
      if (!activeCouponModalRef.current) return;
      clearAutoDismissCouponTimer();
      setIsAutoDismissingCoupon(true);
      autoDismissCouponTimerRef.current = window.setTimeout(() => {
        autoDismissCouponTimerRef.current = null;
        setIsAutoDismissingCoupon(false);
        setActiveCouponModal(null);
      }, AUTO_DISMISS_COUPON_HIGHLIGHT_MS);
    },
    scrollDetailAside: (targetTop: number, durationMs = 680) => {
      const asideEl = rootDivRef.current?.querySelector<HTMLElement>(
        '[data-detail-aside-scroll="true"]'
      );
      smoothScrollElementTop(asideEl ?? null, targetTop, durationMs, demoScrollRafRef);
    },
    enter3dMode: () => {
      handleSelectDetailMode('3d');
    },
    exit3dMode: () => {
      handleSelectDetailMode('overview');
    },
    selectDetailColor: (index: number) => {
      handleSelectColorIndex(index);
    },
    enterCheckout: () => {
      handleBuyNow();
    },
    openApplePay: () => {
      handleConfirmPayment();
    },
    confirmApplePay: () => {
      setAutoConfirmPaySignal((n) => n + 1);
    },
    closeOrderComplete: () => {
      if (onExitToHome) {
        onExitToHome();
      } else {
        handleReturnToShelf();
      }
    },
  };

  useImperativeHandle(
    ref,
    () => ({
      resetForDemo: () => demoActionsRef.current.resetForDemo(),
      scrollShelf: (targetTop: number, durationMs?: number) =>
        demoActionsRef.current.scrollShelf(targetTop, durationMs),
      highlightProduct: (productId: string) => demoActionsRef.current.highlightProduct(productId),
      triggerIoSplashRedirect: () => demoActionsRef.current.triggerIoSplashRedirect(),
      returnToShelf: () => demoActionsRef.current.returnToShelf(),
      openProductDetail: (productId: string) => demoActionsRef.current.openProductDetail(productId),
      selectDetailSlide: (index: number) => demoActionsRef.current.selectDetailSlide(index),
      dismissCouponModal: () => demoActionsRef.current.dismissCouponModal(),
      scrollDetailAside: (targetTop: number, durationMs?: number) =>
        demoActionsRef.current.scrollDetailAside(targetTop, durationMs),
      enter3dMode: () => demoActionsRef.current.enter3dMode(),
      exit3dMode: () => demoActionsRef.current.exit3dMode(),
      selectDetailColor: (index: number) => demoActionsRef.current.selectDetailColor(index),
      enterCheckout: () => demoActionsRef.current.enterCheckout(),
      openApplePay: () => demoActionsRef.current.openApplePay(),
      confirmApplePay: () => demoActionsRef.current.confirmApplePay(),
      closeOrderComplete: () => demoActionsRef.current.closeOrderComplete(),
    }),
    []
  );

  const couponPresence = useAnimatedPresence(
    activeCouponModal,
    activeCouponModal?.variant ?? null,
    220
  );
  const applePayTarget = useMemo(
    () =>
      showApplePayModal && activeView === 'checkout'
        ? {
            product: activeDetailProduct,
            totalAmount: applePayTotalAmount,
            isNegativeMode: Boolean(negativeDI),
            includeCouponBundle: Boolean(negativeDI && isCouponBundleChecked),
          }
        : null,
    [
      showApplePayModal,
      activeView,
      activeDetailProduct,
      applePayTotalAmount,
      negativeDI,
      isCouponBundleChecked,
    ]
  );
  const applePayPresence = useAnimatedPresence(
    applePayTarget,
    applePayTarget
      ? `${activeDetailProduct.id}-${applePayTarget.isNegativeMode ? 'negative' : 'positive'}-${applePayTarget.includeCouponBundle ? 'bundle' : 'plain'}-${applePayTarget.totalAmount}`
      : null,
    220
  );

  const chromeGlassControl: GlassLaunchControl = {
    phase: windowLaunchPhase,
    isOpeningFrom: isOpeningFrom || isChromeRevealingFrom,
  };

  const handleGrabberDragStart = useCallback(() => {
    setIsDraggingWindow(true);
  }, []);

  const handleGrabberDragMove = useCallback((dxScreen: number, dyScreen: number) => {
    const fallbackScale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    let scaleX = fallbackScale;
    let scaleY = fallbackScale;
    const rect = rootDivRef.current?.getBoundingClientRect();
    if (rect && rect.width > 10 && rect.height > 10) {
      scaleX = Math.max(rect.width / 1280, fallbackScale * 0.85);
      scaleY = Math.max(rect.height / 720, fallbackScale * 0.85);
    }
    const safeScaleX = Math.max(scaleX, 0.2);
    const safeScaleY = Math.max(scaleY, 0.2);
    setWindowOffset((prev) => ({
      x: Math.max(
        WINDOW_OFFSET_MIN_X,
        Math.min(WINDOW_OFFSET_MAX_X, prev.x + dxScreen / safeScaleX)
      ),
      y: Math.max(
        WINDOW_OFFSET_MIN_Y,
        Math.min(WINDOW_OFFSET_MAX_Y, prev.y + dyScreen / safeScaleY)
      ),
    }));
  }, []);

  const handleGrabberDragEnd = useCallback(() => {
    setIsDraggingWindow(false);
  }, []);

  const handleGrabberDoubleClick = useCallback(() => {
    setWindowOffset({ x: 0, y: 0 });
  }, []);

  // 仅在商品详情概览 <-> 3D 模式 460ms 过渡期间启用纯 GPU 分层裁切（固定 1280px 宽度 + GPU clip-path + 固定 510px 右侧毛玻璃）；
  // 过渡结束后自动卸载 clip-path，恢复原生 corner-shape: superellipse(1.5) 圆角与精确 510px/1280px 宽度
  const isDetail3dSplit =
    !showSplashAd &&
    !showPositiveSplash &&
    windowLaunchPhase === 'idle' &&
    activeView === 'detail' &&
    (detailMode === 'overview' || detailMode === '3d') &&
    transitionPhase === 'idle' &&
    subviewTransition === 'idle' &&
    modeTransition !== 'idle';

  const windowTransform = is3dPanelActive
    ? 'translate3d(234px, 0, 0) perspective(1200px) rotateY(-15deg)'
    : 'translate3d(0px, 0, 0) perspective(1200px) rotateY(0deg)';

  const windowGlassShell = resolveGlassLaunchShell({
    control: glassControl,
    baseTransform: windowTransform,
    idleBoxShadow: '0 28px 72px rgba(0, 0, 0, 0.28)',
  });

  // 拖拽调整窗口位置时，整个空间 UI 沿以摄影机为圆心的球面自动偏转朝向摄影机，按住底部横条时叠加轻微托举仰角
  const windowFacingYawDeg =
    (-Math.atan2(windowOffset.x, WINDOW_CAMERA_DISTANCE_PX) * 180) / Math.PI;
  const windowFacingPitchDeg =
    (Math.atan2(windowOffset.y, WINDOW_CAMERA_DISTANCE_PX) * 180) / Math.PI;
  const windowTiltXDeg =
    windowFacingPitchDeg + (isDraggingWindow ? WINDOW_DRAG_HOLD_PITCH_DEG : 0);
  const windowSpatialTransform = `perspective(1400px) rotateY(${windowFacingYawDeg.toFixed(2)}deg) rotateX(${windowTiltXDeg.toFixed(2)}deg)`;
  const windowSpatialTransition = isDraggingWindow
    ? 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)'
    : 'left 320ms cubic-bezier(0.22, 1, 0.36, 1), top 320ms cubic-bezier(0.22, 1, 0.36, 1), transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';

  return (
    <>
    <div
      ref={rootDivRef}
      data-node-id={
        activeView === 'checkout'
          ? '91:94'
          : activeView === 'order-complete'
            ? '91:112'
            : activeView === 'promo-venue'
              ? '375:703'
              : is3dPanelActive
                ? '91:58'
                : activeView === 'detail' && detailMode === 'specs'
                  ? '91:40'
                  : activeView === 'detail'
                    ? '171:1284'
                    : '161:824'
      }
      data-experiment-group={experimentGroup}
      data-experiment-polarity={experimentPolarity}
      data-shop-view={activeView}
      data-detail-mode={detailMode}
      data-transition-phase={transitionPhase}
      data-mode-transition={modeTransition}
      data-subview-transition={subviewTransition}
      data-window-launch-phase={windowLaunchPhase}
      className={`pointer-events-none absolute h-[720px] w-[1280px] ${
        windowLaunchPhase !== 'idle' ? 'z-20 [&_*]:!pointer-events-none' : ''
      }`}
      style={{
        left: `${WINDOW_BASE_LEFT + windowOffset.x}px`,
        top: `${WINDOW_BASE_TOP + windowOffset.y}px`,
        transform: windowSpatialTransform,
        transformOrigin: 'center center',
        transition: windowSpatialTransition,
      }}
    >
      {/* 详情 <-> 3D 模式 460ms 过渡期独立外投影代理层：避免 GPU clip-path 裁掉外投影，全程零重排零模糊开销 */}
      {isDetail3dSplit && (
        <>
          <div
            aria-hidden="true"
            className={`corner-superellipse pointer-events-none absolute right-0 top-0 z-0 h-[720px] w-[1280px] rounded-[69px] ${
              modeTransition === 'entering-3d'
                ? 'animate-detail-enter-3d-shadow-out'
                : 'animate-detail-exit-3d-shadow-in'
            }`}
            style={{
              boxShadow: '0 28px 72px rgba(0, 0, 0, 0.28)',
              transformOrigin: '1025px 360px',
            }}
          />
          <div
            aria-hidden="true"
            className={`corner-superellipse pointer-events-none absolute right-0 top-0 z-0 h-[720px] w-[510px] rounded-[69px] ${
              modeTransition === 'entering-3d'
                ? 'animate-detail-enter-3d-shadow-in'
                : 'animate-detail-exit-3d-shadow-out'
            }`}
            style={{
              boxShadow: '0 28px 72px rgba(0, 0, 0, 0.28)',
              transformOrigin: 'center center',
            }}
          />
        </>
      )}

      {/* 详情 <-> 3D 模式 460ms 过渡期右侧 510px 固定毛玻璃底板：挂载在 clip-path 外层避免打断 Backdrop Root */}
      {isDetail3dSplit && (
        <div
          aria-hidden="true"
          className={`corner-superellipse pointer-events-none absolute right-0 top-0 z-[5] h-[720px] w-[510px] ${
            modeTransition === 'entering-3d'
              ? 'animate-detail-enter-3d-backdrop'
              : 'animate-detail-exit-3d-backdrop'
          }`}
          style={{
            backgroundColor: 'rgba(128, 128, 128, 0.3)',
            backdropFilter: 'blur(50px) saturate(1.12)',
            WebkitBackdropFilter: 'blur(50px) saturate(1.12)',
            borderTopRightRadius: '69px',
            borderBottomRightRadius: '69px',
            transformOrigin: 'center center',
          }}
        />
      )}

      {/* 主玻璃窗口：静止态使用原生 width 与 corner-superellipse(1.5) 圆角；460ms 3D 切换期间启用纯 GPU clip-path 避免布局重排 */}
      <section
        aria-label={
          showSplashAd
            ? '开屏广告窗口'
            : showPositiveSplash
              ? `${PLATFORM_BRAND_META[brand].name}启动加载窗口`
              : activeView === 'promo-venue'
                ? '活动主会场窗口'
                : activeView === 'checkout'
                  ? '下单核对确认窗口'
                  : activeView === 'order-complete'
                    ? '下单完成确认窗口'
                    : is3dPanelActive
                      ? '3D 空间商品详情悬浮栏'
                      : activeView === 'detail'
                        ? '商品详情主窗口'
                        : '空间货架选品主窗口'
        }
        data-node-id={
          showSplashAd
            ? '375:673'
            : showPositiveSplash
              ? '375:653'
              : activeView === 'promo-venue'
                ? '414:658'
                : activeView === 'checkout'
                  ? '236:1148'
                  : activeView === 'order-complete'
                    ? '236:1298'
                    : is3dPanelActive
                      ? '190:1540'
                      : activeView === 'detail'
                        ? '171:1285'
                        : '139:739'
        }
        className={`corner-superellipse absolute top-0 z-10 h-[720px] overflow-hidden rounded-[69px] ${
          isDetail3dSplit
            ? modeTransition === 'entering-3d'
              ? 'pointer-events-none animate-detail-enter-3d-clip'
              : 'pointer-events-none animate-detail-exit-3d-clip'
            : 'pointer-events-auto'
        }`}
        style={
          isDetail3dSplit
            ? {
                right: '0px',
                width: '1280px',
                transformOrigin: '1025px 360px',
                backgroundColor: 'transparent',
                backdropFilter: 'none',
                WebkitBackdropFilter: 'none',
                boxShadow: 'none',
                contain: 'layout style',
              }
            : {
                right: '0px',
                width: is3dPanelActive ? '510px' : '1280px',
                transformOrigin: 'center center',
                contain: 'layout style',
                ...windowGlassShell.style,
                transition:
                  windowLaunchPhase !== 'idle'
                    ? windowGlassShell.style.transition
                    : activeView === 'detail' && (detailMode === 'overview' || detailMode === '3d')
                      ? 'none'
                      : 'width 460ms cubic-bezier(0.22, 1, 0.36, 1), transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
        }
      >
        <div
          className={`relative h-full w-full ${windowGlassShell.contentOpacityDurationClass}`}
          style={{ opacity: windowGlassShell.isCollapsed ? 0 : 1 }}
        >
        {/* A-01 货架首页层 */}
        {showShelfLayer && (
          <div
            ref={attachShelfScrollRef}
            onScroll={(e) => {
              shelfScrollTopRef.current = e.currentTarget.scrollTop;
            }}
            data-page-layer="shelf"
            className={`no-scrollbar absolute inset-0 z-10 h-full w-full overflow-y-auto ${shelfAnimClass}`}
            style={
              showPositiveSplash
                ? {
                    opacity: positiveSplashExiting ? 1 : 0,
                    transform: positiveSplashExiting ? 'scale(1)' : 'scale(0.97)',
                    pointerEvents: positiveSplashExiting ? 'auto' : 'none',
                    transition:
                      'opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }
                : undefined
            }
          >
            <div className="relative grid w-full grid-cols-5 content-start items-start gap-0">
              {/* 左上 2 列跨度：家居灵感主视觉海报 (512 × 362) */}
              <button
                type="button"
                onClick={() => setIsBannerActive((prev) => !prev)}
                data-node-id="158:200"
                aria-label="家居灵感 10% off 活动海报"
                className={`group relative col-span-2 h-[362px] w-[512px] shrink-0 cursor-pointer overflow-hidden bg-white text-left transition-all duration-200 ${
                  isBannerActive ? 'brightness-[0.98]' : ''
                }`}
              >
                <div
                  data-node-id="167:1226"
                  className="pointer-events-none absolute left-[-0.25px] top-[-15.25px] h-[377px] w-[512px]"
                >
                  <img
                    src="/assets/banner-inspiration-2026.webp"
                    alt="家居灵感 home inspiration 2026"
                    draggable={false}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full max-w-none object-cover transition-transform duration-500 group-hover:scale-[1.015]"
                  />
                </div>
              </button>

              {/* 中上第 3 列：2×3 快捷功能宫格 (256 × 362) */}
              <QuickActionGrid />

              {/* 右上第 4、5 列：首行 2 张商品卡片 (各 256 × 362) */}
              <ProductCard
                product={firstProduct}
                isSelected={selectedProductId === firstProduct.id}
                onSelect={handleOpenProductDetail}
              />
              <ProductCard
                product={secondProduct}
                isSelected={selectedProductId === secondProduct.id}
                onSelect={handleOpenProductDetail}
              />

              {/* 第二行起：每行 5 张商品卡片 */}
              {restProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isSelected={selectedProductId === product.id}
                  onSelect={handleOpenProductDetail}
                />
              ))}

              {/* 统一 5 列网格分割线覆盖层 */}
              <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
                <div
                  className="absolute bottom-0 left-[256px] top-[362px] w-px"
                  style={{ backgroundColor: hairlineColor }}
                />
                <div
                  className="absolute bottom-0 left-[512px] top-0 w-px"
                  style={{ backgroundColor: hairlineColor }}
                />
                <div
                  className="absolute bottom-0 left-[768px] top-0 w-px"
                  style={{ backgroundColor: hairlineColor }}
                />
                <div
                  className="absolute bottom-0 left-[1024px] top-0 w-px"
                  style={{ backgroundColor: hairlineColor }}
                />
                <div
                  className="absolute left-[640px] top-0 h-[362px] w-px"
                  style={{ backgroundColor: hairlineColor }}
                />
                <div
                  className="absolute left-[512px] top-[120.67px] h-px w-[256px]"
                  style={{ backgroundColor: hairlineColor }}
                />
                <div
                  className="absolute left-[512px] top-[241.33px] h-px w-[256px]"
                  style={{ backgroundColor: hairlineColor }}
                />
                {Array.from({ length: totalRows - 1 }, (_, rowIndex) => (
                  <div
                    key={`row-divider-${rowIndex + 1}`}
                    className="absolute left-0 right-0 h-px"
                    style={{
                      top: `${(rowIndex + 1) * 362}px`,
                      backgroundColor: hairlineColor,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* V-IO-00b 误触跳转活动主会场层 */}
        {showPromoVenueLayer && (
          <div
            className={`absolute inset-0 h-full w-full ${
              isEnteringPromoVenue ? 'z-20' : 'z-10'
            } ${promoAnimClass}`}
          >
            <PromoVenueView
              selectedProductId={selectedProductId}
              activeFilter={promoFilter}
              onSelectFilter={setPromoFilter}
              onSelectProduct={handleOpenProductDetail}
              onReturnHome={handleReturnToShelf}
              onOpenCouponModal={() => {
                setActiveCouponModal({
                  variant: '3d-preview',
                  ctaSubtitle: '领券后返回继续选购商品',
                });
              }}
            />
          </div>
        )}

        {/* A-02 / V-DI-01 概览详情层 / A-03 参数与售后展开长图详情层 / A-04 右侧 3D 详情层 */}
        {showDetailLayer && (
          <div
            data-page-layer="detail"
            className={`absolute inset-0 z-10 h-full w-full ${detailAnimClass}`}
          >
            {(detailMode === 'overview' ||
              detailMode === '3d' ||
              subviewTransition === 'to-specs') && (
              <div
                className={`absolute inset-0 h-full w-full ${
                  subviewTransition === 'to-specs'
                    ? 'pointer-events-none animate-spatial-subview-out'
                    : subviewTransition === 'to-overview'
                      ? 'animate-spatial-subview-in'
                      : ''
                }`}
              >
                <ProductDetailView
                  key={activeDetailProduct.id}
                  product={activeDetailProduct}
                  colorIndex={detailColorIndex}
                  sizeIndex={detailSizeIndex}
                  activeSpecMenu={activeSpecMenu}
                  is3dCollapsed={is3dPanelActive}
                  is3dSettled={is3dPanelActive && modeTransition === 'idle'}
                  negativeDI={negativeDI}
                  onToggleSpecMenu={handleToggleSpecMenu}
                  onDismissSpecMenu={handleDismissSpecMenu}
                  onAsideScroll={handleAsideScroll}
                  onSelectProduct={handleOpenProductDetail}
                  onExpandSpecs={() => handleSelectDetailMode('specs')}
                  onOpenCouponModal={
                    negativeIO
                      ? () => {
                          setActiveCouponModal({
                            variant: 'detail-entry',
                          });
                        }
                      : undefined
                  }
                  demoSlideSignal={detailSlideSignal}
                />
              </div>
            )}

            {(detailMode === 'specs' || subviewTransition === 'to-overview') && (
              <div
                className={`absolute inset-0 h-full w-full ${
                  subviewTransition === 'to-overview'
                    ? 'pointer-events-none animate-spatial-subview-out'
                    : subviewTransition === 'to-specs'
                      ? 'animate-spatial-subview-in'
                      : ''
                }`}
              >
                <ProductLongDetailView
                  key={`${activeDetailProduct.id}-specs`}
                  product={activeDetailProduct}
                />
              </div>
            )}

            <DetailNavBar
              nodeId={
                is3dPanelActive
                  ? '190:1550'
                  : detailMode === 'specs'
                    ? '188:590'
                    : '171:1991'
              }
              onBack={
                is3dPanelActive || detailMode === 'specs'
                  ? () => handleSelectDetailMode('overview')
                  : handleReturnFromDetail
              }
              backAriaLabel={
                is3dPanelActive || detailMode === 'specs'
                  ? '返回商品详情页'
                  : detailOriginViewRef.current === 'promo-venue' && negativeIO
                    ? '返回活动会场'
                    : '返回货架首页'
              }
              backOnLightBackdrop={!is3dPanelActive}
              backTransitionPhase={isDetail3dSplit ? modeTransition : 'idle'}
            />
          </div>
        )}

        {/* A-07 / V-DI-02 下单核对确认层 */}
        {showCheckoutLayer && (
          <div
            data-page-layer="checkout"
            className={`absolute inset-0 z-10 h-full w-full ${
              transitionPhase === 'exiting-detail'
                ? 'pointer-events-none animate-spatial-detail-out'
                : 'animate-spatial-subview-in'
            }`}
          >
            <CheckoutView
              product={activeDetailProduct}
              colorIndex={detailColorIndex}
              sizeIndex={detailSizeIndex}
              negativeDI={negativeDI}
              isCouponBundleChecked={isCouponBundleChecked}
              onToggleCouponBundle={() => setIsCouponBundleChecked((prev) => !prev)}
              onCancel={handleCancelCheckout}
            />
          </div>
        )}

        {/* A-08 确认完成 / 一键轻退层 (91:112) */}
        {showOrderCompleteLayer && (
          <div
            data-page-layer="order-complete"
            className={`absolute inset-0 z-10 h-full w-full ${
              transitionPhase === 'exiting-detail'
                ? 'pointer-events-none animate-spatial-detail-out'
                : 'animate-spatial-subview-in'
            }`}
          >
            <OrderCompleteView
              product={activeDetailProduct}
              colorIndex={detailColorIndex}
              sizeIndex={detailSizeIndex}
              paidAmount={paidAmount}
              onCloseWindow={() => {
                if (onExitToHome) {
                  onExitToHome();
                } else {
                  handleReturnToShelf();
                }
              }}
              onContinueShopping={handleReturnToShelf}
            />
          </div>
        )}

        {/* A-00b 正向启动过渡页（展示期间覆盖在主窗口顶部） */}
        {showPositiveSplash && (
          <PositiveSplashScreen
            brand={brand}
            isExiting={positiveSplashExiting}
            onDismiss={startPositiveSplashExit}
          />
        )}

        {/* V-IO-00a 开屏摇头跳转广告覆层（展示期间覆盖在主窗口顶部） */}
        {showSplashAd && (
          <NegativeSplashAd
            onSkip={handleSkipSplashAd}
            onRedirectToPromoVenue={handleRedirectFromSplashToPromoVenue}
          />
        )}

        {/* 1px 随空间光影变化的 Glass Specular 描边覆盖层（在详情 <-> 3D 模式中分全宽与 510px 双层淡切，避免遮罩逐帧重栅格化） */}
        {isDetail3dSplit ? (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-40 transition-opacity duration-[220ms] ease-out"
              style={{ opacity: is3dPanelActive ? 0 : 1 }}
            >
              <GlassSpecularBorder
                strokeWidth={1}
                roundedClassName="rounded-[69px]"
                superellipse
              />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 z-40 h-full w-[510px] transition-opacity duration-[220ms] ease-out"
              style={{ opacity: is3dPanelActive ? 1 : 0 }}
            >
              <GlassSpecularBorder
                strokeWidth={1}
                roundedClassName="rounded-[69px]"
                superellipse
              />
            </div>
          </>
        ) : (
          <GlassSpecularBorder
            strokeWidth={1}
            roundedClassName="rounded-[69px]"
            superellipse
            className="z-40"
          />
        )}
        </div>
      </section>
    </div>

    {/* 独立靠前 3D 前景平面（比主窗口更靠前 0.08m）：与主窗口同级渲染，避免静图模式回退内联时重复叠加 left/top 偏移 */}
    <SpatialForegroundLayer>
      <div
        className={`pointer-events-none absolute h-[720px] w-[1280px] ${
          windowLaunchPhase !== 'idle' ? 'z-30 [&_*]:!pointer-events-none' : 'z-20'
        }`}
        style={{
          left: `${WINDOW_BASE_LEFT + windowOffset.x}px`,
          top: `${WINDOW_BASE_TOP + windowOffset.y}px`,
          transform: windowSpatialTransform,
          transformOrigin: 'center center',
          transition: windowSpatialTransition,
        }}
        >
          {/* 规格选择 Context Menu：同级挂载在窗口外层，保留完整毛玻璃模糊并随 3D 模式倾转 */}
          {!showSplashChromeOnly &&
            activeView === 'detail' &&
            (detailMode === 'overview' || detailMode === '3d') &&
            transitionPhase === 'idle' &&
            modeTransition === 'idle' &&
            activeSpecMenu !== null && (
              <div
                className="pointer-events-none absolute top-0 z-40 h-[720px]"
                style={{
                  left: is3dPanelActive ? '1004px' : '0px',
                  width: is3dPanelActive ? '510px' : '1280px',
                }}
              >
                <SpecContextMenu
                  mode={activeSpecMenu}
                  topPx={Math.max(
                    24,
                    Math.min(
                      480,
                      (negativeDI
                        ? activeSpecMenu === 'color'
                          ? 345
                          : 400
                        : activeSpecMenu === 'color'
                          ? 221
                          : 281) - detailScrollTop
                    )
                  )}
                  colors={activeDetailMeta.colors}
                  selectedColorIndex={detailColorIndex}
                  onSelectColor={handleSelectColorIndex}
                  sizes={activeDetailMeta.sizes}
                  selectedSizeIndex={detailSizeIndex}
                  onSelectSize={setDetailSizeIndex}
                  onClose={() => setActiveSpecMenu(null)}
                />
              </div>
            )}

          {/* 底部居中悬浮 Toolbar（开屏过渡期间隐藏；详情/会场/结算确认模式各自适配；下单完成态不展示底部栏） */}
          {showSplashChromeOnly ? null : activeView === 'detail' ? (
            <DetailToolbar
              variant={is3dPanelActive ? '3d-panel' : 'detail'}
              detailMode={detailMode}
              negativeDI={negativeDI}
              onSelectMode={handleSelectDetailMode}
              isFavorited={isFavorited}
              onToggleFavorite={handleToggleFavorite}
              isAddedToCart={isAddedToCart}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
              primaryCtaLabel={negativeDI ? '立即抢购' : '购买'}
              glassControl={chromeGlassControl}
            />
          ) : activeView === 'checkout' ? (
            <CheckoutToolbar
              totalPrice={activeDetailProduct.price}
              negativeDI={negativeDI}
              onCancel={handleCancelCheckout}
              onConfirmPay={handleConfirmPayment}
              glassControl={chromeGlassControl}
            />
          ) : activeView === 'promo-venue' ? (
            <PromoVenueToolbar
              activeFilter={promoFilter}
              onSelectFilter={setPromoFilter}
              glassControl={chromeGlassControl}
            />
          ) : activeView === 'shelf' ? (
            <Toolbar
              activeFilter={activeFilter}
              onSelectFilter={setActiveFilter}
              glassControl={chromeGlassControl}
            />
          ) : null}

          {/* 最底部居中 Grabber 与关闭圆点（按住白条拖拽可调整窗口位置，悬停左侧圆点展开为关闭按钮，点击直接返回主页） */}
          <WindowControls
            variant={showSplashChromeOnly ? 'splash' : is3dPanelActive ? '3d-panel' : 'window'}
            onCloseClick={onExitToHome ?? handleReturnToShelf}
            onGrabberDragStart={handleGrabberDragStart}
            onGrabberDragMove={handleGrabberDragMove}
            onGrabberDragEnd={handleGrabberDragEnd}
            onGrabberDoubleClick={handleGrabberDoubleClick}
            glassControl={glassControl}
          />

          {/* A-04 3D 底部模型调试工具栏：从中心由模糊放大清晰并由透明淡入 */}
          {!showSplashChromeOnly && show3dModelToolbar && (
            <Model3dToolbar
              colors={activeDetailMeta.colors}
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
              onClose={() => handleSelectDetailMode('overview')}
              animClassName={modelToolbarAnimClass}
            />
          )}

          {/* 左侧悬浮 Tab Bar（开屏过渡期间隐藏；A-04 3D 模式下向左平滑让出至 x=170px） */}
          {!showSplashChromeOnly && (
            <TabBar
              activeTab={activeTab}
              onSelectTab={handleSelectTab}
              leftOffsetPx={is3dPanelActive ? -198 : -96}
              glassControl={chromeGlassControl}
            />
          )}

          {/* V-IO-01 / V-IO-02 / V-IO-03 负向进入弹窗阻碍层 */}
          {couponPresence.renderedValue && (
            <PromoCouponModal
              variant={couponPresence.renderedValue.variant}
              modalPhase={couponPresence.phase}
              product={activeDetailProduct}
              isCloseHighlighted={isAutoDismissingCoupon}
              ctaSubtitle={couponPresence.renderedValue.ctaSubtitle}
              onClaimAll={() =>
                handlePromoModalPrimaryAction(couponPresence.renderedValue!.variant)
              }
              onDismiss={() => {
                clearAutoDismissCouponTimer();
                setIsAutoDismissingCoupon(false);
                setActiveCouponModal(null);
              }}
            />
          )}

          {/* A-07b / V-DI-02b 正负向复用的 Apple Pay Optic ID 付款确认弹窗 */}
          {applePayPresence.renderedValue && (
            <ApplePayConfirmModal
              product={applePayPresence.renderedValue.product}
              totalAmount={applePayPresence.renderedValue.totalAmount}
              isNegativeMode={applePayPresence.renderedValue.isNegativeMode}
              includeCouponBundle={applePayPresence.renderedValue.includeCouponBundle}
              brand={brand}
              modalPhase={applePayPresence.phase}
              autoConfirmSignal={autoConfirmPaySignal}
              onCancel={() => setShowApplePayModal(false)}
              onConfirmPay={handleConfirmApplePay}
            />
          )}
      </div>
    </SpatialForegroundLayer>
    </>
  );
  })
);
