import { useMemo, useState, type ReactNode } from 'react';
import { SHELF_PRODUCTS, getProductById } from '../../data/products';
import type { ProductItem } from '../components/ProductCard';
import {
  IconBolt,
  IconCalendar,
  IconCart,
  IconCheckmarkShield,
  IconClock,
  IconCubeTransparent,
  IconDieFace5,
  IconGiftcard,
  IconHeart,
  IconMagnifyingGlass,
  IconShippingBox,
  IconWalletBifold,
} from '../components/SfIcons';
import type { NavTabId } from '../components/TabBar';
import type { ToolbarFilterId } from '../components/Toolbar';

export interface RedesignOrderRecord {
  id: string;
  productId: string;
  productName: string;
  imageUrl: string;
  specLabel: string;
  paidAmount: number;
  createdAtLabel: string;
}

interface RedesignShelfViewProps {
  activeTab: NavTabId;
  activeFilter: ToolbarFilterId;
  onSelectFilter: (filter: ToolbarFilterId) => void;
  selectedProductId: string | null;
  favoriteIds: Record<string, boolean>;
  cartIds: Record<string, boolean>;
  completedOrders: readonly RedesignOrderRecord[];
  onOpenProduct: (id: string) => void;
  onOpenProduct3d: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleCart: (id: string) => void;
  onQuickCheckoutProduct: (id: string) => void;
  onSwitchTab: (tab: NavTabId) => void;
  shelfScrollRef?: (node: HTMLDivElement | null) => void;
  onShelfScroll?: (scrollTop: number) => void;
}

interface QuickActionDef {
  id: string;
  label: string;
  accent: string;
  renderIcon: (className: string) => ReactNode;
}

const QUICK_ACTIONS: readonly QuickActionDef[] = [
  {
    id: 'coupons',
    label: '领优惠',
    accent: '#E2725B',
    renderIcon: (className) => <IconGiftcard className={className} />,
  },
  {
    id: 'events',
    label: '活动',
    accent: '#9C8CE8',
    renderIcon: (className) => <IconDieFace5 className={className} />,
  },
  {
    id: 'flash-sale',
    label: '秒杀',
    accent: '#63B884',
    renderIcon: (className) => <IconBolt className={className} />,
  },
  {
    id: 'subsidy',
    label: '补贴',
    accent: '#D4A574',
    renderIcon: (className) => <IconWalletBifold className={className} />,
  },
  {
    id: 'check-in',
    label: '签到',
    accent: '#6BA7E8',
    renderIcon: (className) => <IconCalendar className={className} />,
  },
  {
    id: 'history',
    label: '历史',
    accent: '#E8A45C',
    renderIcon: (className) => <IconClock className={className} />,
  },
];

const CHANNEL_FILTERS: ReadonlyArray<{ id: ToolbarFilterId; label: string; en: string }> = [
  { id: 'recommended', label: '推荐', en: 'CURATED' },
  { id: 'following', label: '关注', en: 'ATELIERS' },
  { id: 'categories', label: '类别', en: 'ARCHIVE' },
];

const SEARCH_HINTS = ['音律氛围台灯', '台灯', '落地灯', '茶几', '玻璃', '橡木', '陶瓷'] as const;

function GalleryProductCard({
  product,
  isSelected,
  isFavorited,
  onSelect,
  onToggleFavorite,
}: {
  product: ProductItem;
  isSelected: boolean;
  isFavorited: boolean;
  onSelect: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}) {
  const has3d = product.tags.includes('3D');
  const displayTags = product.tags.filter((t) => t !== '3D').slice(0, 2);

  return (
    <article
      data-product-id={product.id}
      className={`group relative flex flex-col overflow-hidden rounded-[26px] border transition-all duration-300 ease-out hover:-translate-y-[2px] ${
        isSelected
          ? 'border-[#E3B678]/65 bg-[rgba(36,33,30,0.84)] shadow-[0_14px_34px_rgba(0,0,0,0.34)]'
          : 'border-[rgba(232,214,185,0.14)] bg-[rgba(28,26,24,0.68)] hover:border-[rgba(232,214,185,0.34)] hover:bg-[rgba(36,33,30,0.82)] hover:shadow-[0_14px_32px_rgba(0,0,0,0.28)]'
      }`}
    >
      {/* 暖石画廊展台主图区 */}
      <div
        onClick={() => onSelect(product.id)}
        className="relative flex h-[196px] w-full cursor-pointer items-center justify-center overflow-hidden bg-[#F5F2EC] p-[18px]"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.85) 0%, rgba(237,231,222,0.55) 100%)',
          }}
        />
        {product.imageUrl && (
          <img
            src={product.imageUrl}
            alt={product.name}
            draggable={false}
            loading="lazy"
            decoding="async"
            className="relative z-10 h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
        )}

        {has3d && (
          <span className="pointer-events-none absolute left-[12px] top-[12px] z-20 flex items-center gap-[4px] rounded-full border border-[rgba(28,26,24,0.12)] bg-[rgba(255,255,255,0.86)] px-[9px] py-[3px] text-[11px] font-semibold tracking-[0.04em] text-[#262320] shadow-xs backdrop-blur-md">
            <IconCubeTransparent className="size-[12px] text-[#C86641]" />
            <span>3D</span>
          </span>
        )}

        <button
          type="button"
          aria-label={isFavorited ? '取消收藏' : '收藏商品'}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(product.id);
          }}
          className={`absolute right-[12px] top-[12px] z-20 flex size-[30px] cursor-pointer items-center justify-center rounded-full border transition-all duration-200 ${
            isFavorited
              ? 'border-[#D4714A]/50 bg-[#D4714A] text-white shadow-sm'
              : 'border-[rgba(28,26,24,0.12)] bg-[rgba(255,255,255,0.82)] text-[#524C45] opacity-0 backdrop-blur-md hover:bg-white group-hover:opacity-100'
          }`}
        >
          <IconHeart filled={isFavorited} className="size-[14px]" />
        </button>
      </div>

      {/* 下半部信息与价格区 */}
      <button
        type="button"
        onClick={() => onSelect(product.id)}
        className="flex flex-1 cursor-pointer flex-col justify-between gap-[10px] p-[16px] text-left"
      >
        <div className="flex flex-col gap-[4px]">
          <span className="truncate text-[11px] font-medium tracking-[0.04em] text-[#B9AFA2]">
            {product.storeName}
          </span>
          <h3 className="truncate text-[15.5px] leading-[21px] font-semibold text-[#F7F3EC]">
            {product.name}
          </h3>
          <p className="truncate text-[12.5px] leading-[18px] text-[#ABA195]">
            {product.subtitle}
          </p>
        </div>

        <div className="flex items-end justify-between gap-[8px] pt-[2px]">
          <div className="flex items-baseline gap-[2px] tabular-nums text-[#F4E6D1]">
            <span className="text-[13px] font-medium text-[#D9A773]">¥</span>
            <span className="text-[20px] leading-[22px] font-semibold tracking-tight">
              {product.price}
            </span>
          </div>

          <div className="flex flex-wrap justify-end gap-[4px]">
            {displayTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[rgba(232,214,185,0.16)] bg-[rgba(255,255,255,0.06)] px-[7px] py-[2px] text-[10.5px] leading-[14px] text-[#CEC5B9]"
              >
                {tag === '七天无理由退换货' ? '7天无理由' : tag}
              </span>
            ))}
          </div>
        </div>
      </button>
    </article>
  );
}

export function RedesignShelfView({
  activeTab,
  activeFilter,
  onSelectFilter,
  selectedProductId,
  favoriteIds,
  cartIds,
  completedOrders,
  onOpenProduct,
  onOpenProduct3d,
  onToggleFavorite,
  onToggleCart,
  onQuickCheckoutProduct,
  onSwitchTab,
  shelfScrollRef,
  onShelfScroll,
}: RedesignShelfViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickToast, setQuickToast] = useState<string | null>(null);
  const [isBannerExpanded, setIsBannerExpanded] = useState(false);

  const heroLamp = useMemo(() => getProductById('lamp-acoustic-glow'), []);

  const allCategories = useMemo(() => {
    const set = new Set<string>();
    SHELF_PRODUCTS.forEach((p) => {
      if (p.category) set.add(p.category);
      else if (p.id.startsWith('lamp-') || p.id.startsWith('floor-')) set.add('灯具');
      else if (p.id.startsWith('table-')) set.add('桌几');
    });
    return ['全部', ...Array.from(set)];
  }, []);

  const filteredProducts = useMemo(() => {
    if (activeFilter === 'following') {
      const followedStores = new Set(['声光造物旗舰店', '北欧光语旗舰店', '素器照明设计馆', '慕光家居官方店']);
      return SHELF_PRODUCTS.filter((p) => followedStores.has(p.storeName));
    }
    if (activeFilter === 'categories' && selectedCategory !== '全部') {
      return SHELF_PRODUCTS.filter((p) => {
        const cat =
          p.category ??
          (p.id.startsWith('lamp-') || p.id.startsWith('floor-')
            ? '灯具'
            : p.id.startsWith('table-')
              ? '桌几'
              : '家居');
        return cat === selectedCategory;
      });
    }
    return SHELF_PRODUCTS;
  }, [activeFilter, selectedCategory]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SHELF_PRODUCTS.slice(0, 16);
    return SHELF_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.storeName.toLowerCase().includes(q) ||
        (p.category?.toLowerCase().includes(q) ?? false) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const cartProducts = useMemo(
    () => SHELF_PRODUCTS.filter((p) => cartIds[p.id]),
    [cartIds]
  );

  const favoriteProducts = useMemo(
    () => SHELF_PRODUCTS.filter((p) => favoriteIds[p.id]),
    [favoriteIds]
  );

  const triggerQuickAction = (action: QuickActionDef) => {
    const messages: Record<string, string> = {
      coupons: '当前全店商品均已标明实付价，无隐藏满减门槛',
      events: '2026 家居灵感季已开启，所有灯具支持 3D 桌面试摆',
      'flash-sale': '正在浏览精选现货好物，支持 48 小时内发出',
      subsidy: '全品类透明定价，支持电子发票与官方质保',
      'check-in': '今日已签到，祝您在空间画廊选购愉快',
      history: '已为您定位最近关注的声光氛围灯具系列',
    };
    setQuickToast(messages[action.id] ?? `已打开「${action.label}」`);
    window.setTimeout(() => {
      setQuickToast((prev) => (prev === (messages[action.id] ?? `已打开「${action.label}」`) ? null : prev));
    }, 2400);
  };

  // 搜索视图
  if (activeTab === 'search') {
    return (
      <div className="no-scrollbar flex h-full w-full flex-col gap-[22px] overflow-y-auto px-[32px] pb-[36px] pt-[24px]">
        <div className="flex flex-col gap-[14px] rounded-[28px] border border-[rgba(232,214,185,0.18)] bg-[rgba(26,24,22,0.72)] p-[22px]">
          <div className="flex items-center gap-[12px] rounded-full border border-[rgba(232,214,185,0.22)] bg-[rgba(255,255,255,0.06)] px-[18px] py-[11px]">
            <IconMagnifyingGlass className="size-[18px] shrink-0 text-[#D9A773]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索灯具、茶几、材质或品牌店铺（共 137 款空间商品）…"
              className="w-full bg-transparent text-[15px] text-[#F7F3EC] placeholder-[#8E857B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="cursor-pointer rounded-full bg-[rgba(255,255,255,0.1)] px-[10px] py-[3px] text-[12px] text-[#D8CFC3] hover:bg-[rgba(255,255,255,0.18)]"
              >
                清空
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-[8px]">
            <span className="text-[12px] text-[#9A9085]">热门关键词</span>
            {SEARCH_HINTS.map((hint) => (
              <button
                key={hint}
                type="button"
                onClick={() => setSearchQuery(hint)}
                className="cursor-pointer rounded-full border border-[rgba(232,214,185,0.18)] bg-[rgba(255,255,255,0.05)] px-[12px] py-[4px] text-[12.5px] text-[#DDD5CA] transition-colors hover:border-[#E3B678]/50 hover:bg-[rgba(227,182,120,0.14)]"
              >
                {hint}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between px-[4px]">
          <span className="text-[13.5px] font-medium text-[#C5BCB0]">
            {searchQuery.trim()
              ? `找到 ${searchResults.length} 款匹配商品`
              : `精选推荐（共 ${SHELF_PRODUCTS.length} 款可搜索）`}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-[16px]">
          {searchResults.map((product) => (
            <GalleryProductCard
              key={product.id}
              product={product}
              isSelected={selectedProductId === product.id}
              isFavorited={Boolean(favoriteIds[product.id])}
              onSelect={onOpenProduct}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </div>
    );
  }

  // 消息视图
  if (activeTab === 'messages') {
    const notices = [
      {
        id: 'msg-1',
        title: '声光造物旗舰店 · 空间试摆指南',
        time: '刚刚',
        body: '音律氛围台灯支持 1:1 真实比例与客厅桌面试摆，可随时切换墨黑与陶土粉配色并体验开灯暖光效果。',
      },
      {
        id: 'msg-2',
        title: '平台服务保障中心',
        time: '今天 10:20',
        body: '所有自营与旗舰店商品均明示实付总价（含运费），支持 7 天无理由退换（开箱通电试亮完好可退）与电子发票。',
      },
      {
        id: 'msg-3',
        title: '上海仓物流通知',
        time: '昨天 18:45',
        body: '当前上海仓现货充足，今日下单预计明日直发，配送全程免运费。',
      },
    ];
    return (
      <div className="no-scrollbar flex h-full w-full flex-col gap-[18px] overflow-y-auto px-[36px] pb-[36px] pt-[24px]">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-[11px] tracking-[0.14em] text-[#D9A773]">INBOX · 服务通知</p>
            <h2 className="mt-[4px] text-[22px] font-semibold text-[#F7F3EC]">消息中心</h2>
          </div>
          <span className="rounded-full border border-[rgba(94,158,118,0.35)] bg-[rgba(94,158,118,0.14)] px-[12px] py-[4px] text-[12px] text-[#A9DFBA]">
            零营销打扰模式已开启
          </span>
        </div>

        <div className="flex flex-col gap-[12px]">
          {notices.map((msg) => (
            <div
              key={msg.id}
              className="flex flex-col gap-[8px] rounded-[24px] border border-[rgba(232,214,185,0.16)] bg-[rgba(28,26,24,0.72)] p-[20px]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[15.5px] font-semibold text-[#F7F3EC]">{msg.title}</span>
                <span className="text-[12px] text-[#9A9085]">{msg.time}</span>
              </div>
              <p className="text-[13.5px] leading-[21px] text-[#C8BFB3]">{msg.body}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 购物车视图
  if (activeTab === 'cart') {
    const totalPrice = cartProducts.reduce((sum, p) => sum + p.price, 0);
    return (
      <div className="no-scrollbar flex h-full w-full flex-col gap-[20px] overflow-y-auto px-[36px] pb-[36px] pt-[24px]">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] tracking-[0.14em] text-[#D9A773]">SHOPPING BAG</p>
            <h2 className="mt-[4px] text-[22px] font-semibold text-[#F7F3EC]">
              购物袋（{cartProducts.length}）
            </h2>
          </div>
          {cartProducts.length > 0 && (
            <div className="flex items-center gap-[14px]">
              <span className="text-[14px] text-[#C5BCB0]">
                合计实付（包邮）：
                <strong className="ml-[4px] text-[22px] font-semibold tabular-nums text-[#E3B678]">
                  ¥{totalPrice}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => onQuickCheckoutProduct(cartProducts[0].id)}
                className="cursor-pointer rounded-full bg-[#D4714A] px-[22px] py-[10px] text-[14px] font-semibold text-white transition-all hover:brightness-110 active:scale-[0.98]"
              >
                去核对下单
              </button>
            </div>
          )}
        </div>

        {cartProducts.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-[14px] rounded-[28px] border border-[rgba(232,214,185,0.14)] bg-[rgba(28,26,24,0.58)] p-[48px] text-center">
            <IconCart className="size-[44px] text-[#9E9386]" />
            <p className="text-[16px] font-medium text-[#E8E1D7]">购物袋还是空的</p>
            <p className="text-[13.5px] text-[#9E9386]">
              可以先进入 3D 空间试摆音律氛围台灯，满意后再加入购物袋或直接下单。
            </p>
            <div className="mt-[6px] flex items-center gap-[12px]">
              <button
                type="button"
                onClick={() => onOpenProduct3d(heroLamp.id)}
                className="cursor-pointer rounded-full bg-[#D4714A] px-[20px] py-[9px] text-[13.5px] font-medium text-white transition-all hover:brightness-110"
              >
                3D 试摆音律氛围台灯
              </button>
              <button
                type="button"
                onClick={() => onSwitchTab('home')}
                className="cursor-pointer rounded-full border border-[rgba(232,214,185,0.22)] bg-[rgba(255,255,255,0.06)] px-[20px] py-[9px] text-[13.5px] text-[#EFEAE2] hover:bg-[rgba(255,255,255,0.12)]"
              >
                返回空间画廊
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-[12px]">
            {cartProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-[18px] rounded-[24px] border border-[rgba(232,214,185,0.16)] bg-[rgba(28,26,24,0.72)] p-[16px]"
              >
                <button
                  type="button"
                  onClick={() => onOpenProduct(product.id)}
                  className="flex size-[84px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[16px] bg-[#F5F2EC] p-[8px]"
                >
                  {product.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      draggable={false}
                      className="size-full object-contain"
                    />
                  )}
                </button>
                <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
                  <span className="text-[12px] text-[#B5ABA0]">{product.storeName}</span>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product.id)}
                    className="cursor-pointer truncate text-left text-[16px] font-semibold text-[#F7F3EC] hover:text-[#E3B678]"
                  >
                    {product.name}
                  </button>
                  <span className="truncate text-[13px] text-[#A2988C]">{product.subtitle}</span>
                </div>
                <div className="flex items-center gap-[14px]">
                  <span className="text-[20px] font-semibold tabular-nums text-[#F4E6D1]">
                    ¥{product.price}
                  </span>
                  <button
                    type="button"
                    onClick={() => onQuickCheckoutProduct(product.id)}
                    className="cursor-pointer rounded-full bg-[rgba(212,113,74,0.2)] px-[14px] py-[7px] text-[13px] font-medium text-[#F4B497] hover:bg-[#D4714A] hover:text-white"
                  >
                    结算
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleCart(product.id)}
                    className="cursor-pointer rounded-full border border-[rgba(255,255,255,0.14)] px-[12px] py-[7px] text-[12.5px] text-[#B5ABA0] hover:bg-[rgba(255,255,255,0.08)] hover:text-white"
                  >
                    移除
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 我的视图
  if (activeTab === 'profile') {
    return (
      <div className="no-scrollbar flex h-full w-full flex-col gap-[22px] overflow-y-auto px-[36px] pb-[36px] pt-[24px]">
        <div className="flex items-center justify-between rounded-[28px] border border-[rgba(232,214,185,0.18)] bg-[rgba(28,26,24,0.72)] p-[22px]">
          <div className="flex items-center gap-[16px]">
            <div className="flex size-[56px] items-center justify-center rounded-full border border-[#E3B678]/40 bg-[#D4714A]/25 text-[20px] font-semibold text-[#F4E6D1]">
              林
            </div>
            <div className="flex flex-col gap-[4px]">
              <span className="text-[18px] font-semibold text-[#F7F3EC]">林先生</span>
              <span className="text-[13px] text-[#B3A99D]">
                默认收货地址：上海市静安区南京西路 1266 号 · 138****6210
              </span>
            </div>
          </div>
          <div className="flex items-center gap-[20px] text-center">
            <div>
              <p className="text-[20px] font-semibold tabular-nums text-[#F4E6D1]">
                {favoriteProducts.length}
              </p>
              <p className="text-[12px] text-[#A2988C]">收藏</p>
            </div>
            <div className="h-[24px] w-px bg-[rgba(232,214,185,0.16)]" />
            <div>
              <p className="text-[20px] font-semibold tabular-nums text-[#F4E6D1]">
                {cartProducts.length}
              </p>
              <p className="text-[12px] text-[#A2988C]">购物袋</p>
            </div>
            <div className="h-[24px] w-px bg-[rgba(232,214,185,0.16)]" />
            <div>
              <p className="text-[20px] font-semibold tabular-nums text-[#F4E6D1]">
                {completedOrders.length}
              </p>
              <p className="text-[12px] text-[#A2988C]">订单</p>
            </div>
          </div>
        </div>

        {/* 订单记录 */}
        <section className="flex flex-col gap-[12px]">
          <h3 className="text-[15px] font-semibold text-[#F4E6D1]">最近订单</h3>
          {completedOrders.length === 0 ? (
            <div className="rounded-[22px] border border-[rgba(232,214,185,0.14)] bg-[rgba(28,26,24,0.55)] p-[20px] text-[13.5px] text-[#A2988C]">
              暂无已完成的订单，下单后将在此处展示发货进度与电子发票入口。
            </div>
          ) : (
            <div className="flex flex-col gap-[10px]">
              {completedOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between rounded-[22px] border border-[rgba(232,214,185,0.16)] bg-[rgba(28,26,24,0.72)] p-[16px]"
                >
                  <div className="flex items-center gap-[14px]">
                    <div className="flex size-[60px] items-center justify-center overflow-hidden rounded-[14px] bg-[#F5F2EC] p-[6px]">
                      <img src={order.imageUrl} alt={order.productName} className="size-full object-contain" />
                    </div>
                    <div className="flex flex-col gap-[3px]">
                      <span className="text-[15px] font-semibold text-[#F7F3EC]">{order.productName}</span>
                      <span className="text-[12.5px] text-[#A79D91]">{order.specLabel} · 数量 1</span>
                      <span className="text-[12px] text-[#88B899]">已下单 · 预计明日由上海仓发出</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[18px] font-semibold tabular-nums text-[#F4E6D1]">¥{order.paidAmount}</p>
                    <p className="text-[11.5px] text-[#9A9085]">{order.createdAtLabel}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 我的收藏 */}
        <section className="flex flex-col gap-[12px]">
          <h3 className="text-[15px] font-semibold text-[#F4E6D1]">我的收藏</h3>
          {favoriteProducts.length === 0 ? (
            <div className="rounded-[22px] border border-[rgba(232,214,185,0.14)] bg-[rgba(28,26,24,0.55)] p-[20px] text-[13.5px] text-[#A2988C]">
              点击商品卡片右上角心形图标即可收藏心仪家居。
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-[14px]">
              {favoriteProducts.map((product) => (
                <GalleryProductCard
                  key={product.id}
                  product={product}
                  isSelected={selectedProductId === product.id}
                  isFavorited={true}
                  onSelect={onOpenProduct}
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // 主画廊货架视图（首页）
  return (
    <div
      ref={shelfScrollRef}
      onScroll={(e) => onShelfScroll?.(e.currentTarget.scrollTop)}
      data-page-layer="redesign-shelf"
      className="no-scrollbar relative flex h-full w-full flex-col gap-[22px] overflow-y-auto px-[28px] pb-[44px] pt-[20px]"
    >
      {/* 1. 顶部建筑画廊式 Split Hero：左 62% 灵感主视觉 + 右 38% 焦点 3D 台灯与 6 快捷入口 */}
      <section className="grid shrink-0 grid-cols-12 gap-[16px]">
        {/* 左：2026 家居灵感视觉卡片 */}
        <button
          type="button"
          onClick={() => setIsBannerExpanded((prev) => !prev)}
          className="group relative col-span-7 h-[312px] cursor-pointer overflow-hidden rounded-[30px] border border-[rgba(232,214,185,0.22)] bg-[#23201D] text-left shadow-[0_18px_40px_rgba(0,0,0,0.3)]"
        >
          <img
            src="/assets/banner-inspiration-2026.webp"
            alt="家居灵感 home inspiration 2026"
            draggable={false}
            className={`size-full object-cover transition-transform duration-700 ease-out ${
              isBannerExpanded ? 'scale-[1.05]' : 'group-hover:scale-[1.03]'
            }`}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(12deg, rgba(20,18,16,0.78) 0%, rgba(20,18,16,0.22) 48%, rgba(20,18,16,0.06) 100%)',
            }}
          />
          <div className="absolute inset-x-[24px] bottom-[22px] flex items-end justify-between">
            <div className="flex flex-col gap-[6px]">
              <span className="inline-flex w-fit items-center gap-[6px] rounded-full border border-[rgba(244,230,209,0.28)] bg-[rgba(20,18,16,0.52)] px-[11px] py-[4px] text-[11px] font-medium tracking-[0.12em] text-[#E9CFA6] backdrop-blur-md">
                HOME INSPIRATION · 2026
              </span>
              <h2 className="text-[24px] leading-[30px] font-semibold tracking-tight text-white">
                家居灵感空间展
              </h2>
              <p className="text-[13px] text-[rgba(255,255,255,0.78)]">
                真实 1:1 比例预演 · 光影材质透明可见
              </p>
            </div>
            <span className="rounded-full border border-[rgba(255,255,255,0.28)] bg-[rgba(255,255,255,0.16)] px-[14px] py-[7px] text-[12.5px] font-medium text-white backdrop-blur-md transition-colors group-hover:bg-[rgba(255,255,255,0.26)]">
              {isBannerExpanded ? '已展开灵感视图' : '10% OFF 精选'}
            </span>
          </div>
        </button>

        {/* 右：核心 3D 焦点台灯卡 + 6 项快捷入口 */}
        <div className="col-span-5 flex h-[312px] flex-col gap-[12px]">
          {/* 核心焦点台灯卡：一键进入详情或直接 3D 试摆 */}
          <div className="flex flex-1 items-center gap-[16px] overflow-hidden rounded-[26px] border border-[rgba(232,214,185,0.22)] bg-[rgba(34,31,28,0.78)] p-[14px] shadow-[0_12px_28px_rgba(0,0,0,0.26)]">
            <button
              type="button"
              onClick={() => onOpenProduct(heroLamp.id)}
              className="relative flex size-[126px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[20px] bg-[#F5F2EC] p-[10px]"
            >
              {heroLamp.imageUrl && (
                <img
                  src={heroLamp.imageUrl}
                  alt={heroLamp.name}
                  draggable={false}
                  className="size-full object-contain transition-transform duration-300 hover:scale-105"
                />
              )}
              <span className="absolute left-[8px] top-[8px] rounded-full bg-[#1F1D1B]/85 px-[7px] py-[2px] text-[10px] font-semibold tracking-[0.06em] text-[#E9CFA6]">
                3D 主推
              </span>
            </button>

            <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-[2px]">
              <div className="flex flex-col gap-[3px]">
                <span className="text-[11px] font-medium tracking-[0.08em] text-[#D9A773]">
                  FEATURED · {heroLamp.storeName}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenProduct(heroLamp.id)}
                  className="cursor-pointer truncate text-left text-[17px] font-semibold text-[#F7F3EC] hover:text-[#E3B678]"
                >
                  {heroLamp.name}
                </button>
                <p className="truncate text-[12.5px] text-[#ADA397]">{heroLamp.subtitle}</p>
              </div>

              <div className="flex items-center justify-between gap-[8px]">
                <div className="flex items-baseline gap-[2px] tabular-nums">
                  <span className="text-[13px] text-[#D9A773]">¥</span>
                  <span className="text-[22px] font-semibold text-[#F7F3EC]">{heroLamp.price}</span>
                  <span className="ml-[4px] text-[11px] text-[#9BC9A9]">包邮</span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenProduct3d(heroLamp.id)}
                  className="flex cursor-pointer items-center gap-[5px] rounded-full bg-[#D4714A] px-[13px] py-[7px] text-[12.5px] font-medium text-white shadow-sm transition-all hover:brightness-110 active:scale-[0.97]"
                >
                  <IconCubeTransparent className="size-[14px]" />
                  <span>3D 试摆</span>
                </button>
              </div>
            </div>
          </div>

          {/* 6 项快捷入口（保留全部原功能：领优惠/活动/秒杀/补贴/签到/历史） */}
          <div className="grid h-[142px] shrink-0 grid-cols-3 grid-rows-2 gap-[8px]">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={() => triggerQuickAction(action)}
                className="group flex cursor-pointer items-center gap-[10px] rounded-[18px] border border-[rgba(232,214,185,0.14)] bg-[rgba(30,28,25,0.68)] px-[12px] py-[10px] text-left transition-all duration-200 hover:border-[rgba(232,214,185,0.34)] hover:bg-[rgba(44,40,36,0.85)] active:scale-[0.98]"
              >
                <span
                  className="flex size-[36px] shrink-0 items-center justify-center rounded-[12px] bg-[rgba(255,255,255,0.08)] transition-transform duration-200 group-hover:scale-105"
                  style={{ color: action.accent }}
                >
                  {action.renderIcon('size-[34px]')}
                </span>
                <span className="text-[13.5px] font-medium whitespace-nowrap text-[#EFEAE2]">
                  {action.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 快捷入口轻提示 */}
      {quickToast && (
        <div
          role="status"
          className="flex items-center justify-between rounded-[16px] border border-[#E3B678]/35 bg-[rgba(227,182,120,0.14)] px-[16px] py-[10px] text-[13px] text-[#F5E6CE]"
        >
          <span>{quickToast}</span>
          <button
            type="button"
            onClick={() => setQuickToast(null)}
            className="cursor-pointer text-[12px] text-[#E3B678] hover:underline"
          >
            知道了
          </button>
        </div>
      )}

      {/* 2. 频道筛选条（推荐 / 关注 / 类别）+ 透明承诺摘要 */}
      <section className="flex flex-col gap-[12px]">
        <div className="flex items-center justify-between gap-[16px]">
          <div
            role="tablist"
            aria-label="货架频道切换"
            className="flex items-center gap-[6px] rounded-full border border-[rgba(232,214,185,0.16)] bg-[rgba(24,22,20,0.72)] p-[4px]"
          >
            {CHANNEL_FILTERS.map((item) => {
              const active = item.id === activeFilter;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectFilter(item.id)}
                  className={`flex cursor-pointer items-center gap-[6px] rounded-full px-[16px] py-[7px] text-[13.5px] font-medium transition-all duration-200 ${
                    active
                      ? 'bg-[#F5F2EC] text-[#1D1B19] shadow-sm'
                      : 'text-[#C2B8AC] hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`text-[10px] tracking-[0.08em] ${
                      active ? 'text-[#8C6D46]' : 'text-[#847A6E]'
                    }`}
                  >
                    {item.en}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-[16px] text-[12px] text-[#B8AEA2]">
            <span className="flex items-center gap-[5px]">
              <IconCheckmarkShield className="size-[14px] text-[#78B98E]" />
              <span>实付透明无隐性加价</span>
            </span>
            <span className="flex items-center gap-[5px]">
              <IconShippingBox className="size-[14px] text-[#D9A773]" />
              <span>共 {filteredProducts.length} 款空间好物</span>
            </span>
          </div>
        </div>

        {/* 当切换至「类别」时展开可交互分类胶囊 */}
        {activeFilter === 'categories' && (
          <div className="flex flex-wrap items-center gap-[8px]">
            {allCategories.map((cat) => {
              const active = cat === selectedCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`cursor-pointer rounded-full border px-[13px] py-[5px] text-[12.5px] font-medium transition-all ${
                    active
                      ? 'border-[#E3B678]/65 bg-[#E3B678]/20 text-[#F7E7CE]'
                      : 'border-[rgba(232,214,185,0.14)] bg-[rgba(255,255,255,0.04)] text-[#BDB3A7] hover:border-[rgba(232,214,185,0.3)] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. 四列画廊商品网格 */}
      <section className="grid grid-cols-4 gap-[16px]">
        {filteredProducts.map((product) => (
          <GalleryProductCard
            key={product.id}
            product={product}
            isSelected={selectedProductId === product.id}
            isFavorited={Boolean(favoriteIds[product.id])}
            onSelect={onOpenProduct}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </section>
    </div>
  );
}
