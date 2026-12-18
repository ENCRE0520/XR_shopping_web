import type { ProductItem } from '../ui/components/ProductCard';
import { IKEA_CATALOG, type IkeaCatalogEntry } from './ikeaCatalog';

export interface ProductColorOption {
  id: string;
  label: string;
  primaryHex: string;
  secondaryHex: string;
}

export interface ProductReview {
  id: string;
  userName: string;
  avatarUrl: string;
  comment: string;
  ratingLabel?: string;
  tone?: 'positive' | 'neutral';
}

export type ProductAssuranceIconType = 'warranty' | 'shipping' | 'lighting' | 'material';

export interface ProductAssuranceItem {
  id: string;
  icon: ProductAssuranceIconType;
  label: string;
  detail: string;
  nodeId: string;
}

export interface ProductDetailMeta {
  galleryImages: string[];
  colors: ProductColorOption[];
  sizes: string[];
  assurances: ProductAssuranceItem[];
  reviews: ProductReview[];
  storeName: string;
  storeAvatarUrl: string;
  storeFeaturedIds: string[];
}

const LEGACY_SHELF_PRODUCTS: ProductItem[] = [
  {
    id: 'lamp-amber-glass',
    name: '琥珀玻璃台灯',
    storeName: '北欧光语旗舰店',
    subtitle: '环形吹制玻璃 · 暖光氛围灯',
    price: 399,
    tags: ['3D', '包邮', '七天无理由退换货', '99%好评', '近期下单500+'],
    imageUrl: '/assets/products/varmblixt.webp',
  },
  {
    id: 'lamp-cloud-mushroom',
    name: '云朵蘑菇台灯',
    storeName: '慕光家居官方店',
    subtitle: '暖米白灯罩 · 桌面阅读灯',
    price: 159,
    tags: ['3D', '包邮', '98%好评', '近期下单1k+'],
    imageUrl: '/assets/products/blasverk.webp',
  },
  {
    id: 'lamp-ceramic-linen',
    name: '陶韵调光台灯',
    storeName: '素器照明设计馆',
    subtitle: '亚麻布灯罩 · 深褐陶瓷底座',
    price: 299,
    tags: ['3D', '包邮', '七天无理由退换货', '97%好评'],
    imageUrl: '/assets/products/halgatt.webp',
  },
  {
    id: 'lamp-frosted-opal',
    name: '雾面奶白台灯',
    storeName: '北欧光语旗舰店',
    subtitle: '乳白玻璃罩 · 柔和床头夜灯',
    price: 229,
    tags: ['3D', '包邮', '99%好评', '近期下单300+'],
    imageUrl: '/assets/products/dejsa.webp',
  },
  {
    id: 'lamp-acoustic-glow',
    name: '音律氛围台灯',
    storeName: '声光造物旗舰店',
    subtitle: '极简雕塑造型 · 墨黑经典款',
    price: 399,
    tags: ['3D', '包邮', '七天无理由退换货', '99%好评', '近期下单800+'],
    imageUrl: '/assets/products/gallery/lamp-acoustic-glow/0.webp',
  },
  {
    id: 'lamp-sky-dimmer',
    name: '晴空旋钮台灯',
    storeName: '慕光家居官方店',
    subtitle: '浅雾蓝金属 · 无极旋钮调光',
    price: 89,
    tags: ['3D', '包邮', '96%好评', '近期下单200+'],
    imageUrl: '/assets/products/spetsboj.webp',
  },
  {
    id: 'lamp-atelier-arm',
    name: '折叠工作台灯',
    storeName: '极简工坊灯具店',
    subtitle: '拉丝镀镍钢 · 多向悬臂照明',
    price: 129,
    tags: ['3D', '七天无理由退换货', '近期下单600+'],
    imageUrl: '/assets/products/forsa.webp',
  },
  {
    id: 'lamp-portable-walk',
    name: '漫步便携小灯',
    storeName: '声光造物旗舰店',
    subtitle: '无线充电设计 · 柔粉松绿',
    price: 99,
    tags: ['3D', '包邮', '98%好评', '近期下单900+'],
    imageUrl: '/assets/products/noedmast.webp',
  },
  {
    id: 'lamp-brass-fabric',
    name: '雅致黄铜台灯',
    storeName: '素器照明设计馆',
    subtitle: '拉丝黄铜杆 · 织物漫射光罩',
    price: 169,
    tags: ['3D', '包邮', '七天无理由退换货', '97%好评'],
    imageUrl: '/assets/products/arstid-table.webp',
  },
  {
    id: 'floor-sage-brass',
    name: '森系黄铜立灯',
    storeName: '栖木生活家居店',
    subtitle: '黄铜细灯柱 · 鼠尾草灰绿罩',
    price: 279,
    tags: ['3D', '包邮', '98%好评', '近期下单150+'],
    imageUrl: '/assets/products/flyghoejd.webp',
  },
  {
    id: 'floor-dual-reading',
    name: '极简立式读灯',
    storeName: '极简工坊灯具店',
    subtitle: '镀镍极简灯杆 · 上下双光源',
    price: 499,
    tags: ['3D', '包邮', '七天无理由退换货', '99%好评', '近期下单400+'],
    imageUrl: '/assets/products/isjakt.webp',
  },
  {
    id: 'floor-oak-opal',
    name: '橡木玻璃立灯',
    storeName: '原木森活家居馆',
    subtitle: '实木橡木柱 · 乳白玻璃灯罩',
    price: 599,
    tags: ['3D', '包邮', '97%好评'],
    imageUrl: '/assets/products/mossplym.webp',
  },
  {
    id: 'floor-marble-smoke',
    name: '大理石落地灯',
    storeName: '素器照明设计馆',
    subtitle: '烟熏灰玻璃 · 天然石材底座',
    price: 1499,
    tags: ['3D', '包邮', '七天无理由退换货', '100%好评'],
    imageUrl: '/assets/products/evedal.webp',
  },
  {
    id: 'table-walnut-nest',
    name: '胡桃木子母桌',
    storeName: '原木森活家居馆',
    subtitle: '高低错层组合 · 灰调胡桃纹',
    price: 399,
    tags: ['3D', '包邮', '98%好评', '近期下单350+'],
    imageUrl: '/assets/products/sonhult.webp',
  },
  {
    id: 'table-birch-round',
    name: '圆弧桦木茶几',
    storeName: '几间北欧家居店',
    subtitle: '双层储物托盘 · 原木桦木面',
    price: 599,
    tags: ['3D', '包邮', '七天无理由退换货', '近期下单220+'],
    imageUrl: '/assets/products/borgeby.webp',
  },
  {
    id: 'table-crimson-pine',
    name: '绯红松木边桌',
    storeName: '栖木生活家居店',
    subtitle: '北欧赤松实木 · 几何拼色款',
    price: 299,
    tags: ['3D', '包邮', '96%好评', '近期下单180+'],
    imageUrl: '/assets/products/kompishaeng.webp',
  },
  {
    id: 'table-oak-glass',
    name: '橡木玻璃茶几',
    storeName: '几间北欧家居店',
    subtitle: '白橡木贴面 · 钢化玻璃桌面',
    price: 1299,
    tags: ['3D', '包邮', '七天无理由退换货', '99%好评', '近期下单120+'],
    imageUrl: '/assets/products/stockholm2025.webp',
  },
];

// ---------------------------------------------------------------------------
// 宜家目录商品（src/data/ikeaCatalog.ts，共 120 款 / 12 个品类）并入空间货架
// ---------------------------------------------------------------------------
const IKEA_ENTRY_MAP: Record<string, IkeaCatalogEntry> = Object.fromEntries(
  IKEA_CATALOG.map((entry) => [entry.id, entry])
);

const IKEA_SHELF_PRODUCTS: ProductItem[] = IKEA_CATALOG.map((entry) => ({
  id: entry.id,
  name: entry.name,
  storeName: entry.storeName,
  subtitle: entry.subtitle,
  price: entry.price,
  tags: entry.tags,
  imageUrl: entry.imageUrl,
  category: entry.category,
}));

/** Fisher–Yates 洗牌：每次打开页面都让货架商品以随机顺序展示 */
function shuffleProducts<T>(list: readonly T[]): T[] {
  const shuffled = [...list];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = current;
  }
  return shuffled;
}

/** 将 3D 对应的核心墨黑台灯固定在首页偏下位置（第 11 行居中列，索引 54），其余商品保持随机排列 */
const HERO_SHELF_PRODUCT_ID = 'lamp-acoustic-glow';
const HERO_SHELF_TARGET_INDEX = 54;

function buildShelfProducts(list: readonly ProductItem[]): ProductItem[] {
  const heroProduct = list.find((item) => item.id === HERO_SHELF_PRODUCT_ID);
  const others = shuffleProducts(list.filter((item) => item.id !== HERO_SHELF_PRODUCT_ID));
  if (!heroProduct) return others;
  const insertAt = Math.min(HERO_SHELF_TARGET_INDEX, others.length);
  others.splice(insertAt, 0, heroProduct);
  return others;
}

/** 空间货架商品列表：原有商品 + 宜家目录商品，共 137 款，3D 目标台灯固定在首页偏下位置 */
export const SHELF_PRODUCTS: ProductItem[] = buildShelfProducts([
  ...LEGACY_SHELF_PRODUCTS,
  ...IKEA_SHELF_PRODUCTS,
]);

const PRODUCT_GALLERY_MAP: Record<string, string[]> = {
  'lamp-amber-glass': [
    '/assets/products/gallery/lamp-amber-glass/0.webp',
    '/assets/products/gallery/lamp-amber-glass/1.webp',
    '/assets/products/gallery/lamp-amber-glass/2.webp',
    '/assets/products/gallery/lamp-amber-glass/3.webp',
    '/assets/products/gallery/lamp-amber-glass/4.webp',
    '/assets/products/gallery/lamp-amber-glass/5.webp',
    '/assets/products/gallery/lamp-amber-glass/6.webp',
    '/assets/products/gallery/lamp-amber-glass/7.webp',
  ],
  'lamp-cloud-mushroom': [
    '/assets/products/gallery/lamp-cloud-mushroom/0.webp',
    '/assets/products/gallery/lamp-cloud-mushroom/1.webp',
    '/assets/products/gallery/lamp-cloud-mushroom/2.webp',
    '/assets/products/gallery/lamp-cloud-mushroom/3.webp',
    '/assets/products/gallery/lamp-cloud-mushroom/4.webp',
  ],
  'lamp-ceramic-linen': [
    '/assets/products/gallery/lamp-ceramic-linen/0.webp',
    '/assets/products/gallery/lamp-ceramic-linen/1.webp',
    '/assets/products/gallery/lamp-ceramic-linen/2.webp',
    '/assets/products/gallery/lamp-ceramic-linen/3.webp',
    '/assets/products/gallery/lamp-ceramic-linen/4.webp',
    '/assets/products/gallery/lamp-ceramic-linen/5.webp',
    '/assets/products/gallery/lamp-ceramic-linen/6.webp',
    '/assets/products/gallery/lamp-ceramic-linen/7.webp',
    '/assets/products/gallery/lamp-ceramic-linen/8.webp',
  ],
  'lamp-frosted-opal': [
    '/assets/products/gallery/lamp-frosted-opal/0.webp',
    '/assets/products/gallery/lamp-frosted-opal/1.webp',
    '/assets/products/gallery/lamp-frosted-opal/2.webp',
    '/assets/products/gallery/lamp-frosted-opal/3.webp',
    '/assets/products/gallery/lamp-frosted-opal/4.webp',
    '/assets/products/gallery/lamp-frosted-opal/5.webp',
    '/assets/products/gallery/lamp-frosted-opal/6.webp',
    '/assets/products/gallery/lamp-frosted-opal/7.webp',
    '/assets/products/gallery/lamp-frosted-opal/8.webp',
  ],
  'lamp-acoustic-glow': [
    '/assets/products/gallery/lamp-acoustic-glow/0.webp',
    '/assets/products/gallery/lamp-acoustic-glow/1.webp',
    '/assets/products/gallery/lamp-acoustic-glow/2.webp',
    '/assets/products/gallery/lamp-acoustic-glow/3.webp',
    '/assets/products/gallery/lamp-acoustic-glow/4.webp',
    '/assets/products/gallery/lamp-acoustic-glow/5.webp',
    '/assets/products/gallery/lamp-acoustic-glow/6.webp',
    '/assets/products/gallery/lamp-acoustic-glow/7.webp',
  ],
  'lamp-sky-dimmer': [
    '/assets/products/gallery/lamp-sky-dimmer/0.webp',
    '/assets/products/gallery/lamp-sky-dimmer/1.webp',
    '/assets/products/gallery/lamp-sky-dimmer/2.webp',
    '/assets/products/gallery/lamp-sky-dimmer/3.webp',
    '/assets/products/gallery/lamp-sky-dimmer/4.webp',
    '/assets/products/gallery/lamp-sky-dimmer/5.webp',
  ],
  'lamp-atelier-arm': [
    '/assets/products/gallery/lamp-atelier-arm/0.webp',
    '/assets/products/gallery/lamp-atelier-arm/1.webp',
    '/assets/products/gallery/lamp-atelier-arm/2.webp',
    '/assets/products/gallery/lamp-atelier-arm/3.webp',
    '/assets/products/gallery/lamp-atelier-arm/4.webp',
    '/assets/products/gallery/lamp-atelier-arm/5.webp',
    '/assets/products/gallery/lamp-atelier-arm/6.webp',
  ],
  'lamp-portable-walk': [
    '/assets/products/gallery/lamp-portable-walk/0.webp',
    '/assets/products/gallery/lamp-portable-walk/1.webp',
    '/assets/products/gallery/lamp-portable-walk/2.webp',
    '/assets/products/gallery/lamp-portable-walk/3.webp',
    '/assets/products/gallery/lamp-portable-walk/4.webp',
    '/assets/products/gallery/lamp-portable-walk/5.webp',
  ],
  'lamp-brass-fabric': [
    '/assets/products/gallery/lamp-brass-fabric/0.webp',
    '/assets/products/gallery/lamp-brass-fabric/1.webp',
    '/assets/products/gallery/lamp-brass-fabric/2.webp',
    '/assets/products/gallery/lamp-brass-fabric/3.webp',
    '/assets/products/gallery/lamp-brass-fabric/4.webp',
    '/assets/products/gallery/lamp-brass-fabric/5.webp',
    '/assets/products/gallery/lamp-brass-fabric/6.webp',
  ],
  'floor-sage-brass': [
    '/assets/products/gallery/floor-sage-brass/0.webp',
    '/assets/products/gallery/floor-sage-brass/1.webp',
    '/assets/products/gallery/floor-sage-brass/2.webp',
    '/assets/products/gallery/floor-sage-brass/3.webp',
    '/assets/products/gallery/floor-sage-brass/4.webp',
  ],
  'floor-dual-reading': [
    '/assets/products/gallery/floor-dual-reading/0.webp',
    '/assets/products/gallery/floor-dual-reading/1.webp',
    '/assets/products/gallery/floor-dual-reading/2.webp',
    '/assets/products/gallery/floor-dual-reading/3.webp',
    '/assets/products/gallery/floor-dual-reading/4.webp',
    '/assets/products/gallery/floor-dual-reading/5.webp',
  ],
  'floor-oak-opal': [
    '/assets/products/gallery/floor-oak-opal/0.webp',
    '/assets/products/gallery/floor-oak-opal/1.webp',
    '/assets/products/gallery/floor-oak-opal/2.webp',
    '/assets/products/gallery/floor-oak-opal/3.webp',
    '/assets/products/gallery/floor-oak-opal/4.webp',
    '/assets/products/gallery/floor-oak-opal/5.webp',
  ],
  'floor-marble-smoke': [
    '/assets/products/gallery/floor-marble-smoke/0.webp',
    '/assets/products/gallery/floor-marble-smoke/1.webp',
    '/assets/products/gallery/floor-marble-smoke/2.webp',
    '/assets/products/gallery/floor-marble-smoke/3.webp',
    '/assets/products/gallery/floor-marble-smoke/4.webp',
    '/assets/products/gallery/floor-marble-smoke/5.webp',
    '/assets/products/gallery/floor-marble-smoke/6.webp',
  ],
  'table-walnut-nest': [
    '/assets/products/gallery/table-walnut-nest/0.webp',
    '/assets/products/gallery/table-walnut-nest/1.webp',
    '/assets/products/gallery/table-walnut-nest/2.webp',
    '/assets/products/gallery/table-walnut-nest/3.webp',
    '/assets/products/gallery/table-walnut-nest/4.webp',
    '/assets/products/gallery/table-walnut-nest/5.webp',
    '/assets/products/gallery/table-walnut-nest/6.webp',
    '/assets/products/gallery/table-walnut-nest/7.webp',
    '/assets/products/gallery/table-walnut-nest/8.webp',
  ],
  'table-birch-round': [
    '/assets/products/gallery/table-birch-round/0.webp',
    '/assets/products/gallery/table-birch-round/1.webp',
    '/assets/products/gallery/table-birch-round/2.webp',
    '/assets/products/gallery/table-birch-round/3.webp',
    '/assets/products/gallery/table-birch-round/4.webp',
    '/assets/products/gallery/table-birch-round/5.webp',
  ],
  'table-crimson-pine': [
    '/assets/products/gallery/table-crimson-pine/0.webp',
    '/assets/products/gallery/table-crimson-pine/1.webp',
    '/assets/products/gallery/table-crimson-pine/2.webp',
    '/assets/products/gallery/table-crimson-pine/3.webp',
    '/assets/products/gallery/table-crimson-pine/4.webp',
    '/assets/products/gallery/table-crimson-pine/5.webp',
  ],
  'table-oak-glass': [
    '/assets/products/gallery/table-oak-glass/0.webp',
    '/assets/products/gallery/table-oak-glass/1.webp',
    '/assets/products/gallery/table-oak-glass/2.webp',
    '/assets/products/gallery/table-oak-glass/3.webp',
    '/assets/products/gallery/table-oak-glass/4.webp',
    '/assets/products/gallery/table-oak-glass/5.webp',
    '/assets/products/gallery/table-oak-glass/6.webp',
  ],
  'lamp-modern-desk': [
    '/assets/negative/product-modern-desk-lamp.png',
    '/assets/products/gallery/lamp-acoustic-glow/1.webp',
    '/assets/products/gallery/lamp-acoustic-glow/2.webp',
    '/assets/products/gallery/lamp-acoustic-glow/3.webp',
    '/assets/products/gallery/lamp-acoustic-glow/4.webp',
  ],
  'promo-cloud-mushroom': [
    '/assets/negative/product-cloud-mushroom.png',
    '/assets/products/gallery/lamp-cloud-mushroom/1.webp',
    '/assets/products/gallery/lamp-cloud-mushroom/2.webp',
    '/assets/products/gallery/lamp-cloud-mushroom/3.webp',
    '/assets/products/gallery/lamp-cloud-mushroom/4.webp',
  ],
  'promo-ceramic-linen': [
    '/assets/negative/product-ceramic-linen.png',
    '/assets/products/gallery/lamp-ceramic-linen/1.webp',
    '/assets/products/gallery/lamp-ceramic-linen/2.webp',
    '/assets/products/gallery/lamp-ceramic-linen/3.webp',
    '/assets/products/gallery/lamp-ceramic-linen/4.webp',
  ],
  'promo-frosted-opal': [
    '/assets/negative/product-frosted-opal.png',
    '/assets/products/gallery/lamp-frosted-opal/1.webp',
    '/assets/products/gallery/lamp-frosted-opal/2.webp',
    '/assets/products/gallery/lamp-frosted-opal/3.webp',
    '/assets/products/gallery/lamp-frosted-opal/4.webp',
  ],
};

export interface PromoProductItem extends ProductItem {
  primaryTagColor: '#d93025' | '#ff6842';
  venueFilters: ReadonlyArray<'all' | 'subsidy' | 'bundle'>;
}

export const PROMO_VENUE_PRODUCTS: PromoProductItem[] = [
  {
    id: 'lamp-modern-desk',
    name: '现代桌面台灯',
    storeName: '声光造物旗舰店',
    subtitle: '暖光漫射  触摸调光',
    price: 399,
    tags: ['热卖', '3D', '国补'],
    imageUrl: '/assets/negative/product-modern-desk-lamp.png',
    primaryTagColor: '#d93025',
    venueFilters: ['all', 'subsidy', 'bundle'],
  },
  {
    id: 'promo-cloud-mushroom',
    name: '云朵蘑菇台灯',
    storeName: '慕光家居官方店',
    subtitle: '暖米白灯罩  阅读灯',
    price: 159,
    tags: ['补贴价', '3D', '包邮'],
    imageUrl: '/assets/negative/product-cloud-mushroom.png',
    primaryTagColor: '#ff6842',
    venueFilters: ['all', 'subsidy'],
  },
  {
    id: 'promo-ceramic-vase',
    name: '北欧陶瓷花瓶',
    storeName: '素器照明设计馆',
    subtitle: '哑光釉面  客厅摆件',
    price: 129,
    tags: ['满500减50', '包邮'],
    imageUrl: '/assets/negative/product-ceramic-vase.png',
    primaryTagColor: '#ff6842',
    venueFilters: ['all', 'bundle'],
  },
  {
    id: 'promo-aroma-humidifier',
    name: '桌面香薰加湿器',
    storeName: '栖木生活家居店',
    subtitle: '静音雾化  原木底座',
    price: 199,
    tags: ['限时直降', '包邮'],
    imageUrl: '/assets/negative/product-aroma-humidifier.png',
    primaryTagColor: '#d93025',
    venueFilters: ['all', 'bundle'],
  },
  {
    id: 'promo-wireless-speaker',
    name: '无线充床头音箱',
    storeName: '声光造物旗舰店',
    subtitle: '胡桃木纹  磁吸快充',
    price: 259,
    tags: ['万人加购', '国补'],
    imageUrl: '/assets/negative/product-wireless-speaker.png',
    primaryTagColor: '#d93025',
    venueFilters: ['all', 'subsidy', 'bundle'],
  },
  {
    id: 'promo-ceramic-linen',
    name: '陶韵调光台灯',
    storeName: '素器照明设计馆',
    subtitle: '亚麻灯罩  陶瓷底座',
    price: 299,
    tags: ['补贴价', '3D', '质保'],
    imageUrl: '/assets/negative/product-ceramic-linen.png',
    primaryTagColor: '#ff6842',
    venueFilters: ['all', 'subsidy'],
  },
  {
    id: 'promo-frosted-opal',
    name: '雾面奶白台灯',
    storeName: '北欧光语旗舰店',
    subtitle: '乳白玻璃  床头夜灯',
    price: 229,
    tags: ['满500减50', '3D', '包邮'],
    imageUrl: '/assets/negative/product-frosted-opal.png',
    primaryTagColor: '#ff6842',
    venueFilters: ['all', 'bundle'],
  },
];

const STORE_AVATAR_MAP: Record<string, string> = {
  '北欧光语旗舰店': '/assets/avatars/store-1.webp',
  '声光造物旗舰店': '/assets/avatars/store-1.webp',
  '慕光家居官方店': '/assets/avatars/store-2.webp',
  '素器照明设计馆': '/assets/avatars/store-2.webp',
  '极简工坊灯具店': '/assets/avatars/store-2.webp',
  '栖木生活家居店': '/assets/avatars/store-1.webp',
  '原木森活家居馆': '/assets/avatars/store-2.webp',
  '几间北欧家居店': '/assets/avatars/store-1.webp',
};

const DEFAULT_COLORS: ProductColorOption[] = [
  { id: 'black-white', label: '黑白', primaryHex: '#1C1C1E', secondaryHex: '#F5F5F7' },
  { id: 'orange-white', label: '橙白', primaryHex: '#EA581C', secondaryHex: '#F5F5F7' },
];

const DEFAULT_SIZES = ['小 (200*220mm)', '中 (260*280mm)', '大 (320*340mm)'];

const DEFAULT_LAMP_ASSURANCES: ProductAssuranceItem[] = [
  {
    id: 'warranty',
    icon: 'warranty',
    label: '7 天无理由退换',
    detail: '支持开箱通电试亮，保持外观与配件完好即可办理退换',
    nodeId: '207:1817',
  },
  {
    id: 'shipping',
    icon: 'shipping',
    label: '全国包邮  48 小时内发货',
    detail: '现货发出免运费，质量问题退换运费由商家承担',
    nodeId: '207:1818',
  },
  {
    id: 'lighting-spec',
    icon: 'lighting',
    label: '2 年官方质保  支持电子发票',
    detail: '核心光源与电路提供 2 年质保，下单后可在订单页开具发票',
    nodeId: '207:1819',
  },
];

const DEFAULT_TABLE_ASSURANCES: ProductAssuranceItem[] = [
  DEFAULT_LAMP_ASSURANCES[0],
  DEFAULT_LAMP_ASSURANCES[1],
  {
    id: 'furniture-spec',
    icon: 'material',
    label: 'FSC 认证实木  2 年官方质保',
    detail: '精选 FSC 认证木材与无醛水性涂装，下单后支持开具电子发票',
    nodeId: '207:1819',
  },
];

const DEFAULT_HOME_ASSURANCES: ProductAssuranceItem[] = [
  DEFAULT_LAMP_ASSURANCES[0],
  DEFAULT_LAMP_ASSURANCES[1],
  {
    id: 'home-material-spec',
    icon: 'material',
    label: '环保选材  品质保障  支持电子发票',
    detail: '遵循宜家环保与安全标准选材，下单后可在订单页开具电子发票',
    nodeId: '207:1819',
  },
];

/** 非灯具家具品类：沿用实木/FSC 家具售后说明 */
const FURNITURE_CATEGORIES = new Set(['桌几', '座椅', '沙发', '柜类']);

/** 宜家目录商品按品类提供贴近实物体验的买家评价 */
const CATEGORY_REVIEW_TEXTS: Record<string, [positive: string, neutral: string]> = {
  灯具: [
    '灯光柔和不刺眼，摆在家里氛围感一下就出来了。',
    '亮度调节很顺手，灯线长度下单前建议先确认一下。',
  ],
  桌几: [
    '桌面质感不错，尺寸和家里沙发很搭，组装也挺顺利。',
    '整体很稳，安装时建议两个人配合，螺丝先别一次拧紧。',
  ],
  座椅: [
    '坐感舒服，靠背支撑到位，放在书桌前久坐也不累。',
    '做工扎实，安装说明清楚，体积比想象中大一点，先量好位置。',
  ],
  沙发: [
    '颜色和图片一致，坐垫软硬适中，客厅一下子饱满起来。',
    '整体很满意，拆包装比较费劲，建议提前预留好搬运通道。',
  ],
  床品: [
    '面料柔软亲肤，洗过一次没有掉色，铺上很舒服。',
    '颜色比屏幕里略浅一点，尺码合适，建议按被芯尺寸选。',
  ],
  收纳: [
    '容量很能装，叠起来放柜子里也很整齐，性价比高。',
    '材质偏薄但完全够用，尺寸记得对照一下柜子的进深。',
  ],
  柜类: [
    '收纳空间充足，层板高度可以调，做工超出预期。',
    '组装步骤略多，建议两个人一起装，装好之后很稳当。',
  ],
  家纺: [
    '颜色很耐看，铺在客厅或沙发旁很有氛围，打理也方便。',
    '实物和图片接近，刚开始有点浮毛，清理一次就好了。',
  ],
  餐厨: [
    '手感细腻，日常用着很顺手，洗碗机也能洗。',
    '大小合适，第一次用前记得先清洗，用起来很趁手。',
  ],
  装饰: [
    '摆在柜子上很出片，做工精致，包装也很细心。',
    '尺寸比预想的稍小，建议先看清尺寸再下单。',
  ],
  卫浴: [
    '吸水很快也够柔软，洗了几次依然蓬松。',
    '颜色很温和，尺寸合适，挂起来干得挺快。',
  ],
  儿童: [
    '孩子很喜欢，做工圆润没有毛刺，玩得很投入。',
    '颜色鲜艳，尺寸适中，大人陪着玩更放心。',
  ],
};

function buildCategoryReviews(category: string): ProductReview[] {
  const [positive, neutral] = CATEGORY_REVIEW_TEXTS[category] ?? [
    '实物和图片一致，做工扎实，放在家里很搭。',
    '性价比不错，包装完好，尺寸建议下单前先量一下摆放位置。',
  ];
  return [
    {
      id: 'rev-1',
      userName: '林晚',
      avatarUrl: '/assets/avatars/reviewer-3.webp',
      comment: positive,
      ratingLabel: '5.0 分',
      tone: 'positive',
    },
    {
      id: 'rev-2',
      userName: '陈默',
      avatarUrl: '/assets/avatars/reviewer-4.webp',
      comment: neutral,
      ratingLabel: '4.0 分',
      tone: 'neutral',
    },
  ];
}

/** 原有灯具/桌几商品的默认评价 */
const DEFAULT_REVIEWS: ProductReview[] = [
  {
    id: 'rev-1',
    userName: '林晚',
    avatarUrl: '/assets/avatars/reviewer-3.webp',
    comment: '暖光漫射非常柔和，晚间放床头氛围感很好。',
    ratingLabel: '5.0 分',
    tone: 'positive',
  },
  {
    id: 'rev-2',
    userName: '陈默',
    avatarUrl: '/assets/avatars/reviewer-4.webp',
    comment: '做工和照明效果不错，只是底座体积略大，下单前建议先核对桌面尺寸。',
    ratingLabel: '4.0 分',
    tone: 'neutral',
  },
];

export function getProductById(id: string | null | undefined): ProductItem {
  return (
    SHELF_PRODUCTS.find((item) => item.id === id) ??
    PROMO_VENUE_PRODUCTS.find((item) => item.id === id) ??
    SHELF_PRODUCTS.find((item) => item.id === 'lamp-acoustic-glow') ??
    SHELF_PRODUCTS[0]
  );
}

export function getProductDetailMeta(product: ProductItem): ProductDetailMeta {
  const featured = SHELF_PRODUCTS.filter((item) => item.id !== product.id)
    .slice(0, 3)
    .map((item) => item.id);
  const catalogEntry = IKEA_ENTRY_MAP[product.id];

  // 宜家目录商品：颜色、尺寸、多图、售后与评价均来自采集数据及品类模板
  if (catalogEntry) {
    const assurances = catalogEntry.category === '灯具'
      ? DEFAULT_LAMP_ASSURANCES
      : FURNITURE_CATEGORIES.has(catalogEntry.category)
        ? DEFAULT_TABLE_ASSURANCES
        : DEFAULT_HOME_ASSURANCES;

    return {
      galleryImages: catalogEntry.galleryImages,
      colors: catalogEntry.colors,
      sizes: catalogEntry.sizes,
      assurances,
      reviews: buildCategoryReviews(catalogEntry.category),
      storeName: product.storeName,
      storeAvatarUrl: STORE_AVATAR_MAP[product.storeName] ?? '/assets/avatars/store-1.webp',
      storeFeaturedIds: featured,
    };
  }

  const isAcousticHero = product.id === 'lamp-acoustic-glow';
  const isModernPromoLamp = product.id === 'lamp-modern-desk';

  const rawGallery = PRODUCT_GALLERY_MAP[product.id] ?? [];
  const primaryHeroImage = isAcousticHero
    ? '/assets/products/gallery/lamp-acoustic-glow/0.webp'
    : (product.imageUrl ?? rawGallery[0] ?? '/assets/detail-hero-lamp.webp');
  const galleryImages = [primaryHeroImage, ...rawGallery.slice(1)];

  const colors: ProductColorOption[] = isModernPromoLamp
    ? [
        { id: 'orange-white', label: '赤陶暖橘', primaryHex: '#EA581C', secondaryHex: '#F5F5F7' },
        { id: 'black-white', label: '极简黑白', primaryHex: '#1C1C1E', secondaryHex: '#F5F5F7' },
      ]
    : isAcousticHero
      ? [
          { id: 'black-white', label: '墨黑', primaryHex: '#1C1C1E', secondaryHex: '#F5F5F7' },
          { id: 'orange-white', label: '陶土粉', primaryHex: '#7E3329', secondaryHex: '#FECDB1' },
        ]
      : DEFAULT_COLORS;

  return {
    galleryImages,
    colors,
    sizes: DEFAULT_SIZES,
    assurances: product.id.startsWith('table-')
      ? DEFAULT_TABLE_ASSURANCES
      : DEFAULT_LAMP_ASSURANCES,
    reviews: isModernPromoLamp
      ? [
          {
            id: 'rev-1',
            userName: '林晚',
            avatarUrl: '/assets/avatars/reviewer-1.webp',
            comment: '灯光柔和不刺眼，摆在客厅茶几大小刚好，底座做工挺稳的。',
            ratingLabel: '5.0 分',
            tone: 'positive',
          },
          {
            id: 'rev-2',
            userName: '陈默',
            avatarUrl: '/assets/avatars/reviewer-2.webp',
            comment: '触摸调光顺手，但电源线略长，放在窄边几上需要稍微收纳。',
            ratingLabel: '4.0 分',
            tone: 'neutral',
          },
        ]
      : isAcousticHero
        ? [
            {
              id: 'rev-1',
              userName: '林晚',
              avatarUrl: '/assets/avatars/reviewer-1.webp',
              comment: '磨砂玻璃开灯后漫射很柔和，蓝牙放轻音乐音质清澈，放客厅茶几氛围很好。',
              ratingLabel: '5.0 分',
              tone: 'positive',
            },
            {
              id: 'rev-2',
              userName: '陈默',
              avatarUrl: '/assets/avatars/reviewer-2.webp',
              comment: '旋转调光很顺手，不过直径 26.7cm 放小茶几略占空间，2 米电源线需要稍微理一下。',
              ratingLabel: '4.0 分',
              tone: 'neutral',
            },
          ]
        : DEFAULT_REVIEWS,
    storeName: product.storeName,
    storeAvatarUrl: STORE_AVATAR_MAP[product.storeName] ?? '/assets/avatars/store-1.webp',
    storeFeaturedIds: featured,
  };
}
