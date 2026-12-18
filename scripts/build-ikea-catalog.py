#!/usr/bin/env python3
"""从宜家中国官网 (ikea.cn) 抓取商品数据，生成 XR 购物演示用的商品目录。

流程：
1. 按 12 个品类关键词检索商品列表（IKEA 站内搜索接口）
2. 逐款抓取商品详情页内嵌数据（尺寸 / 包装 / 材质 / 保养 / 设计师）
3. 下载商品主图与场景图，压缩为 webp 存到 public/assets/products/ikea/
4. 输出 src/data/ikeaCatalog.ts

可重复运行：商品页 HTML 与图片缓存于 /tmp/ikea_cache，已存在的输出文件会跳过下载。
"""
import json, os, re, sys, time, hashlib, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor, as_completed
from io import BytesIO
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "public", "assets", "products", "ikea")
OUT_TS = os.path.join(ROOT, "src", "data", "ikeaCatalog.ts")
CACHE = "/tmp/ikea_cache"
os.makedirs(CACHE, exist_ok=True)
os.makedirs(IMG_DIR, exist_ok=True)

UA = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
                  "(KHTML, like Gecko) Chrome/126.0 Safari/537.36"
}

# ---------------------------------------------------------------------------
# 品类配置：category 为展示品类，queries 为 (搜索词, 选取数量, 类型名正则)
# ---------------------------------------------------------------------------
CATEGORIES = [
    ("灯具", [
        ("台灯", 5, r"(台灯|落地灯)$"),
        ("落地灯", 5, r"落地灯$"),
    ]),
    ("桌几", [
        ("茶几", 4, r"茶几$"),
        ("边桌", 3, r"边桌$"),
        ("餐桌", 3, r"(餐桌|折叠式餐桌|伸缩型餐桌)$"),
    ]),
    ("座椅", [
        ("餐椅", 5, r"(折叠椅|椅子|餐椅|软垫式餐椅)$"),
        ("办公椅", 5, r"(办公椅|带扶手办公椅|书桌椅)$"),
    ]),
    ("沙发", [
        ("沙发", 4, r"(三人沙发|双人沙发)$"),
        ("扶手椅", 2, r"扶手椅$"),
        ("单人沙发", 1, r"(单人沙发|单人沙发床|单人沙发/扶手椅)$"),
        ("休闲椅", 3, r"休闲椅$"),
    ]),
    ("床品", [
        ("床品套件", 4, r"床上用品\d+件套$"),
        ("被套", 3, r"(被套和枕套|被套和2个枕套)$"),
        ("床单", 2, r"^床单$"),
        ("枕头", 1, r"^枕头$"),
    ]),
    ("收纳", [
        ("收纳盒", 3, r"^盒子$"),
        ("储物篮", 4, r"(储物篮|篮筐)$"),
        ("置物架", 3, r"(置物架|搁板架|搁架单元|可转动置物盘)$"),
    ]),
    ("柜类", [
        ("书架", 6, r"(书架|书柜)$"),
        ("斗柜", 4, r"(三斗抽屉柜|五斗抽屉柜|六斗抽屉柜|斗抽屉柜)$"),
    ]),
    ("家纺", [
        ("地毯", 4, r"^地毯$"),
        ("抱枕", 3, r"^靠垫$"),
        ("毛毯", 3, r"(毯子|休闲毯)$"),
    ]),
    ("餐厨", [
        ("餐具", 4, r"(餐具\d+件|金属餐具\d+件套)$"),
        ("煎锅", 3, r"^煎锅$"),
        ("马克杯", 3, r"(大杯|杯|附盖杯子)$"),
    ]),
    ("装饰", [
        ("花瓶", 4, r"^花瓶$"),
        ("相框", 3, r"(画框|相框|拼贴相框)$"),
        ("烛台", 3, r"(蜡烛台|蜡烛盘|香薰柱形烛|香味小圆蜡烛)$"),
    ]),
    ("卫浴", [
        ("毛巾", 3, r"^毛巾$"),
        ("浴巾", 3, r"^浴巾$"),
        ("浴室地垫", 3, r"^浴室地垫$"),
        ("牙刷杯", 1, r"^杯$"),
    ]),
    ("儿童", [
        ("毛绒玩具", 4, r"^毛绒玩具$"),
        ("儿童帐篷", 2, r"(儿童帐蓬|游戏帐篷)$"),
        ("玩具", 4, r"(玩具厨房|儿童厨房玩具|木制时钟玩具|拖拉玩具|音乐玩具)$"),
    ]),
]

STORES_BY_CATEGORY = {
    "灯具": ["北欧光语旗舰店", "慕光家居官方店", "素器照明设计馆", "极简工坊灯具店", "声光造物旗舰店"],
}
OTHER_STORES = ["栖木生活家居店", "原木森活家居馆", "几间北欧家居店", "慕光家居官方店"]

SHORT_TYPE_RULES = [
    ("台灯", "台灯"), ("落地灯", "落地灯"),
    ("茶几", "茶几"), ("边桌", "边桌"), ("餐桌", "餐桌"),
    ("办公椅", "办公椅"), ("书桌椅", "办公椅"),
    ("折叠椅", "餐椅"), ("餐椅", "餐椅"), ("椅子", "餐椅"),
    ("三人沙发", "三人沙发"), ("双人沙发", "双人沙发"),
    ("单人沙发床", "沙发床"), ("单人沙发", "单人沙发"),
    ("扶手椅", "扶手椅"), ("休闲椅", "休闲椅"),
    ("床笠", "床笠"), ("床上用品", "床品套件"), ("被套", "被套"), ("枕头", "枕头"),
    ("盒子", "收纳盒"), ("储物篮", "收纳篮"), ("篮筐", "收纳篮"),
    ("置物架", "置物架"), ("搁板架", "置物架"), ("搁架单元", "置物架"), ("置物盘", "置物架"),
    ("书架", "书架"), ("书柜", "书架"), ("抽屉柜", "斗柜"),
    ("地毯", "地毯"), ("靠垫", "靠垫"), ("毯子", "毯子"), ("休闲毯", "休闲毯"),
    ("餐具", "餐具"), ("煎锅", "煎锅"), ("杯", "马克杯"),
    ("花瓶", "花瓶"), ("画框", "相框"), ("相框", "相框"),
    ("蜡烛台", "烛台"), ("蜡烛盘", "烛台"), ("柱形烛", "香薰蜡烛"), ("小圆蜡烛", "香薰蜡烛"),
    ("浴巾", "浴巾"), ("毛巾", "毛巾"), ("浴室地垫", "浴室地垫"), ("杯", "漱口杯"), ("收纳盒", "收纳盒"),
    ("毛绒玩具", "毛绒玩具"), ("帐蓬", "儿童帐篷"), ("帐篷", "儿童帐篷"),
    ("玩具厨房", "玩具厨房"), ("厨房玩具", "玩具厨房"), ("时钟玩具", "时钟玩具"),
    ("拖拉玩具", "拖拉玩具"), ("音乐玩具", "音乐玩具"), ("玩具", "玩具"),
]
SHORT_TYPE_RULES.sort(key=lambda kv: -len(kv[0]))


def short_type(type_name: str, category: str = "") -> str:
    if category == "卫浴" and type_name == "杯":
        return "漱口杯"
    for kw, label in SHORT_TYPE_RULES:
        if kw in type_name:
            return label
    return type_name


def chinese_name(full_name: str) -> str:
    m = re.search(r"[\u4e00-\u9fff].*$", full_name)
    if not m:
        return full_name.strip()
    return re.sub(r"\s+", "", m.group(0)).strip()


DISPLAY_TYPE_ALIASES = {
    "毛绒玩具": "玩偶",
    "时钟玩具": "时钟",
    "音乐玩具": "音乐",
    "拖拉玩具": "拖拉",
    "休闲毯": "毛毯",
}


# 商品展示名称：按商品货号（pid）逐一命名，避免直接使用宜家产品名称
CUSTOM_NAMES = {
    "00576243": "烟灰调光台灯",  # 奥穆勒台灯 · 灯具
    "10464278": "黄铜球形台灯",  # 索尔克林台灯 · 灯具
    "10520929": "暖米蘑菇台灯",  # 布洛威台灯 · 灯具
    "10568214": "烟熏玻璃台灯",  # 贺葛文台灯 · 灯具
    "30323895": "复古煤油台灯",  # 塔娜比台灯 · 灯具
    "00309202": "白色布艺立灯",  # 维迪亚落地灯 · 灯具
    "00513203": "波浪罩落地灯",  # 罗格特瑞落地灯 · 灯具
    "10357914": "云石黄铜立灯",  # 艾弗道尔落地灯 · 灯具
    "10524437": "奶黄布艺立灯",  # 芙里赫落地灯 · 灯具
    "20405052": "白蜡木落地灯",  # 罗塔什落地灯 · 灯具
    "10590408": "金色玻璃茶几",  # 托斯耶茶几 · 桌几
    "10609120": "云白宽面茶几",  # 艾玛瑞德茶几 · 桌几
    "90635846": "白蜡木纹茶几",  # 奥奇斯茶几 · 桌几
    "90500003": "暖褐玻璃茶几",  # 宜达奈茶几 · 桌几
    "10578977": "奶黄轻巧边桌",  # 塔耐伯边桌 · 桌几
    "00641385": "铬架玻璃边桌",  # 奥拉贝克边桌 · 桌几
    "00643997": "原木多用边桌",  # 乌瑟瑞德边桌 · 桌几
    "60449266": "暖米竹制餐桌",  # 沃斯罗餐桌 · 桌几
    "50622756": "橡木岩板餐桌",  # 特鲁登餐桌 · 桌几
    "40419265": "相思木纹餐桌",  # 斯古塔餐桌 · 桌几
    "80217798": "曜黑折叠餐椅",  # 冈德尔餐椅 · 座椅
    "90637242": "白座木架餐椅",  # 格伦斯塔餐椅 · 座椅
    "80400754": "米白桦木餐椅",  # 瑞宁餐椅 · 座椅
    "20607007": "纺锤靠背餐椅",  # 霍格维德餐椅 · 座椅
    "40359997": "一体成型餐椅",  # 奥德格餐椅 · 座椅
    "20419983": "真皮工学办公椅",  # 阿勒夫耶办公椅 · 座椅
    "00588793": "透气网布办公椅",  # 马库斯办公椅 · 座椅
    "30662258": "黑色皮质办公椅",  # 法尔菲布拉办公椅 · 座椅
    "50492203": "米黄布艺办公椅",  # 福通办公椅 · 座椅
    "80494540": "黑色扶手办公椅",  # 耶勒乌弗亚列特 · 座椅
    "00618511": "森绿三人沙发",  # 古瓦拉三人沙发 · 沙发
    "90618516": "米灰三人沙发",  # 萨尔米朗三人沙发 · 沙发
    "50625222": "高靠背三人沙发",  # 思拉托三人沙发 · 沙发
    "40595937": "烟灰三人沙发",  # 鲁斯达三人沙发 · 沙发
    "10535544": "明黄个性扶手椅",  # 赫洛克拉扶手椅 · 沙发
    "00598216": "原木经典扶手椅",  # 伊斯曼托扶手椅 · 沙发
    "40586099": "木框折叠沙发床",  # 多斯伯格沙发床 · 沙发
    "90575833": "镂空户外休闲椅",  # 思克松休闲椅 · 沙发
    "00423561": "云白简约休闲椅",  # 富罗瑟休闲椅 · 沙发
    "20588848": "烟灰软垫休闲椅",  # 佳沃尔休闲椅 · 沙发
    "20602255": "拉绒棉四件套",  # 拉普若床品套件 · 床品
    "00651534": "花卉棉四件套",  # 斯洛弗莱床品套件 · 床品
    "10657960": "绯红印花六件套",  # 弗克辉床品套件 · 床品
    "30560636": "原色简约四件套",  # 布瓦拉床品套件 · 床品
    "00637821": "森绿被套套装",  # 班比奥巴被套 · 床品
    "10636939": "童趣图案被套",  # 皮亚塞被套 · 床品
    "10637910": "暖米被套套装",  # 加恩特莱被套 · 床品
    "30610151": "雾蓝密织床单",  # 代芙拉床单 · 床品
    "80537144": "烟灰纯棉床单",  # 荣维克冒床单 · 床品
    "60544881": "云感饱满枕头",  # 桑莱斯冒枕头 · 床品
    "10180939": "简约白收纳盒",  # 萨姆拉收纳盒 · 收纳
    "10568563": "亮面白色收纳盒",  # 库吉斯收纳盒 · 收纳
    "00546468": "哑光白收纳盒",  # 乌普道拉收纳盒 · 收纳
    "90625809": "黑色铁艺收纳篮",  # 斯拉特兰收纳篮 · 收纳
    "20642614": "手工编织收纳篮",  # 瑞雪恩收纳篮 · 收纳
    "60532604": "棉绳编织收纳篮",  # 夏比格收纳篮 · 收纳
    "80621128": "撞色编织收纳篮",  # 尤特纳尔收纳篮 · 收纳
    "20561014": "水槽沥水置物架",  # 斯古莱斯特置物架 · 收纳
    "10574917": "黑色浴室置物架",  # 弗洛斯杰置物架 · 收纳
    "40572808": "旋转调味置物盘",  # 克里卡克置物架 · 收纳
    "90522038": "云白极简书架",  # 毕利书架 · 柜类
    "10351686": "带门白色书架",  # 百灵书架 · 柜类
    "10483880": "纤巧白色书架",  # 巴格布书架 · 柜类
    "20178592": "深棕开放书架",  # 莱瓦书架 · 柜类
    "80413501": "实木松木书架",  # 汉尼斯书架 · 柜类
    "30597649": "米白复古书架",  # 法依考书架 · 柜类
    "00581522": "奶油白三斗柜",  # 豪嘉斗柜 · 柜类
    "20562834": "奶油白五斗柜",  # 利尔伯格斗柜 · 柜类
    "30293723": "钢制白色斗柜",  # 劳特斗柜 · 柜类
    "30561669": "复古白三斗柜",  # 奇贝里特斗柜 · 柜类
    "80420243": "云朵绒毛地毯",  # 托夫伦地毯 · 家纺
    "90642804": "黑白牛皮纹地毯",  # 马西塔夏地毯 · 家纺
    "00532126": "仿羊皮毛地毯",  # 斯温丁格地毯 · 家纺
    "10622942": "彩绘羊毛地毯",  # 康斯图达地毯 · 家纺
    "00339732": "复古花纹靠垫",  # 洛达夫靠垫 · 家纺
    "00624588": "米色印花靠垫",  # 莫西纳普靠垫 · 家纺
    "00625267": "圆形云朵靠垫",  # 瑟伦布斯靠垫 · 家纺
    "00627191": "冰蓝针织盖毯",  # 雅图嘉毯子 · 家纺
    "10582111": "暖黄休闲盖毯",  # 桑布洛德休闲毯 · 家纺
    "60598647": "雾蓝抓绒盖毯",  # 达格考帕休闲毯 · 家纺
    "40277355": "纯白瓷餐具套装",  # 瓦德拉餐具 · 餐厨
    "80572439": "烟灰釉面餐具",  # 法利克洛餐具 · 餐厨
    "00592436": "胡桃木纹餐具",  # 斯德哥尔摩餐具 · 餐厨
    "10632111": "深胡桃木餐具",  # 奥莉塔斯特餐具 · 餐厨
    "20602514": "灰蓝铸铝煎锅",  # 克利菲斯煎锅 · 餐厨
    "60614529": "组合不粘煎锅",  # 怀托诗煎锅 · 餐厨
    "20581154": "轻便不粘煎锅",  # 塔格哈伊煎锅 · 餐厨
    "00582767": "森绿北欧马克杯",  # 莫斯玛马克杯 · 餐厨
    "00597523": "咖啡豆玻璃杯",  # 斯克斯托马克杯 · 餐厨
    "20350648": "哑光石瓷马克杯",  # 代诺拉马克杯 · 餐厨
    "60327948": "高挑玻璃花瓶",  # 比莱纳花瓶 · 装饰
    "00537671": "奶白艺术花瓶",  # 拉弗比约花瓶 · 装饰
    "00611048": "森绿简约花瓶",  # 贝雪斯拜花瓶 · 装饰
    "00637604": "雾蓝釉面花瓶",  # 斯缇仁花瓶 · 装饰
    "20256622": "八格拼贴相框",  # 韦斯伯相框 · 装饰
    "80459122": "纯白极简相框",  # 桑娜赫相框 · 装饰
    "10594331": "灰绿花纹相框",  # 普隆梦莱相框 · 装饰
    "00610044": "奶黄玻璃烛台",  # 文斯蒂拉烛台 · 装饰
    "10608502": "手作吹制烛台",  # 拉弗比约烛台 · 装饰
    "10636374": "简约木质烛台",  # 斯努卡烛台 · 装饰
    "00576040": "蓝白条纹毛巾",  # 斯隆霍冒毛巾 · 卫浴
    "00614495": "华夫格纹毛巾",  # 古迪纳毛巾 · 卫浴
    "00658205": "灰绿拼色毛巾",  # 安霍顿毛巾 · 卫浴
    "00614481": "华夫格纹浴巾",  # 古迪纳浴巾 · 卫浴
    "20628910": "柔粉亲肤浴巾",  # 布洛克林浴巾 · 卫浴
    "10586345": "烟灰吸水浴巾",  # 鲁德维亚浴巾 · 卫浴
    "80509787": "烟灰绒毛地垫",  # 芬特森浴室地垫 · 卫浴
    "00606018": "暖米加厚地垫",  # 巴克莫拉浴室地垫 · 卫浴
    "00611963": "森绿花朵地垫",  # 瓦登斯库浴室地垫 · 卫浴
    "50628975": "暖橙儿童漱口杯",  # 胡姆勒霍漱口杯 · 卫浴
    "00540664": "蓝色鲨鱼玩偶",  # 布罗艾毛绒玩具 · 儿童
    "00597066": "米黄软萌玩偶",  # 德瓦里霍毛绒玩具 · 儿童
    "00606103": "棕色猩猩玩偶",  # 尤恩格斯库格玩偶 · 儿童
    "10578538": "纯白泰迪熊玩偶",  # 思纳迪毛绒玩具 · 儿童
    "00641470": "森绿儿童帐篷",  # 戴里莫儿童帐篷 · 儿童
    "20581366": "马戏团儿童帐篷",  # 勒克斯塔儿童帐篷 · 儿童
    "80564463": "苹果虫音乐玩具",  # 桑德比音乐玩具 · 儿童
    "40319973": "木质玩具厨房",  # 杜克迪玩具厨房 · 儿童
    "70513879": "小刺猬拖拉玩具",  # 乌斯塔拖拉玩具 · 儿童
    "60506681": "木质教学时钟",  # 翁德霍拉时钟玩具 · 儿童
}

def display_name(full_name: str, type_name: str, category: str = ""):
    """生成商品卡片标题：中文系列名 + 简短类型，整体不超过 8 个字；无中文名则返回 None。"""
    if not re.search(r"[\u4e00-\u9fff]", full_name):
        return None
    cn = chinese_name(full_name)
    cn = re.sub(r"\d+", "", cn).strip() or cn
    st = short_type(type_name, category)
    combined = f"{cn}{st}" if st and st not in cn else cn
    if len(combined) <= 8:
        return combined
    alias = DISPLAY_TYPE_ALIASES.get(st)
    if alias:
        short_combined = f"{cn}{alias}"
        if len(short_combined) <= 8:
            return short_combined
    return cn[:8]


# ---------------------------------------------------------------------------
# 缓存 + HTTP
# ---------------------------------------------------------------------------
def http_get(url: str, timeout: int = 30, retries: int = 3) -> bytes:
    last = None
    for i in range(retries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except Exception as e:  # noqa
            last = e
            time.sleep(1.0 * (i + 1))
    raise last


def search(term: str, size: int = 24):
    path = os.path.join(CACHE, f"search_{hashlib.md5(term.encode()).hexdigest()[:8]}_{term}.json")
    if os.path.exists(path):
        return json.load(open(path))
    url = "https://sik.search.blue.cdtapps.com/cn/zh/search-result-page?" + urllib.parse.urlencode(
        {"q": term, "size": size, "types": "PRODUCT"}
    )
    data = json.loads(http_get(url))
    items = data["searchResultPage"]["products"]["main"]["items"]
    json.dump(items, open(path, "w"), ensure_ascii=False)
    time.sleep(0.25)
    return items


SPECIAL = {"ShallowReactive", "Reactive", "Ref", "ShallowRef", "EmptyRef", "Set", "Map", "Date",
           "BigInt", "RegExp", "Object", "NuxtError", "ShallowSet", "ShallowMap"}


def resolve(arr, x, depth=0, seen=None):
    if seen is None:
        seen = set()
    if isinstance(x, int):
        if x < 0:
            return None
        if x in seen or depth > 60:
            return None
        v = arr[x]
        if isinstance(v, (str, int, float, bool)) or v is None:
            return v
        seen = seen | {x}
        if isinstance(v, list):
            if v and isinstance(v[0], str) and v[0] in SPECIAL:
                return resolve(arr, v[1], depth + 1, seen) if len(v) > 1 else None
            return [resolve(arr, i, depth + 1, seen) for i in v]
        if isinstance(v, dict):
            return {k: resolve(arr, i, depth + 1, seen) for k, i in v.items()}
        return v
    if isinstance(x, (str, int, float, bool)) or x is None:
        return x
    return None


def fetch_pip(product: dict) -> dict:
    pid = product["id"]
    path = os.path.join(CACHE, f"pip_{pid}.json")
    if os.path.exists(path):
        return json.load(open(path))
    html = http_get(product["pipUrl"]).decode("utf-8", "ignore")
    m = re.search(r'<script[^>]*id="__NUXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
    if not m:
        raise ValueError(f"no nuxt data for {pid}")
    arr = json.loads(m.group(1))
    node = None
    for i, v in enumerate(arr):
        if isinstance(v, dict) and "productId" in v and "customerMaterialList" in v:
            cand = resolve(arr, i)
            if isinstance(cand, dict) and cand.get("productId") == pid:
                node = cand
                break
    if node is None:
        raise ValueError(f"product node not found for {pid}")
    json.dump(node, open(path, "w"), ensure_ascii=False)
    return node


def normalize_price(v):
    if v is None:
        return None
    r = round(float(v))
    return r if abs(float(v) - r) < 0.005 else round(float(v), 2)


def border_bg_color(im: Image.Image):
    """取四角 12x12 像素的中位数，估算影棚背景色。"""
    w, h = im.size
    px = im.load()
    pts = []
    for cx in (2, w - 14):
        for cy in (2, h - 14):
            for x in range(cx, cx + 12):
                for y in range(cy, cy + 12):
                    pts.append(px[x, y])
    rs = sorted(p[0] for p in pts)
    gs = sorted(p[1] for p in pts)
    bs = sorted(p[2] for p in pts)
    mid = len(pts) // 2
    return rs[mid], gs[mid], bs[mid]


def whiten_background(im: Image.Image) -> Image.Image:
    """把偏灰/偏暖的浅色中性背景拉伸到纯白，使卡片 mix-blend-multiply 后与底色无缝融合。"""
    bg = border_bg_color(im)
    if min(bg) >= 232 and max(bg) - min(bg) <= 10 and max(bg) < 255:
        out = []
        for band, b in zip(im.split(), bg):
            if b <= 0:
                return im
            scale = 255.0 / b
            out.append(band.point(lambda v, s=scale: min(255, int(v * s + 0.5))))
        return Image.merge("RGB", out)
    return im


def download_image(url: str, dest: str, max_w: int, max_h: int, whiten: bool = False):
    if os.path.exists(dest) and os.path.getsize(dest) > 500:
        return True
    try:
        raw = http_get(url, timeout=40)
        im = Image.open(BytesIO(raw))
        if im.mode in ("RGBA", "LA", "P"):
            bg = Image.new("RGB", im.size, (255, 255, 255))
            im2 = im.convert("RGBA")
            bg.paste(im2, mask=im2.split()[-1])
            im = bg
        else:
            im = im.convert("RGB")
        if whiten:
            im = whiten_background(im)
        im.thumbnail((max_w, max_h), Image.LANCZOS)
        im.save(dest, "WEBP", quality=82, method=4)
        return True
    except Exception as e:  # noqa
        print("  [img fail]", url, e)
        return False


def scrub_series_text(text: str, full_name: str) -> str:
    """去掉文案里的宜家系列名（瑞典文/中文音译）与“系列”搭配。"""
    if not text:
        return text
    cn_tokens = re.findall(r"[\u4e00-\u9fff]{2,}", full_name)
    latin_tokens = re.findall(r"[A-Za-zÀ-ÿ]{2,}", full_name)
    for t in cn_tokens:
        # 连同紧邻的前置瑞典文一起移除，例如 "SOLKLINT 索尔克林 系列" -> ""
        text = re.sub(r"(?:[A-Za-zÀ-ÿ0-9+\-]+\s+)*" + re.escape(t) + r"\s*系列", "", text)
    for t in cn_tokens + latin_tokens:
        text = re.sub(re.escape(t), "", text, flags=re.I)
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"(?<=[\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])", "", text)
    text = text.strip(" ，,")
    text = re.sub(r"^(的|为)\s*", "", text)
    return text.strip()


def scrub_other_series(text: str) -> str:
    """去掉文案里提到的其他宜家系列名（如“可搭配 SAMLA 萨姆拉 盖子”）。"""
    if not text:
        return text
    latin_cn = r"[A-ZÀ-Þ][A-Za-zÀ-ÿ0-9+\-]*(?:\s+[A-ZÀ-Þ][A-Za-zÀ-ÿ0-9+\-]*)*\s+[\u4e00-\u9fff]{2,8}"
    text = re.sub(latin_cn + r"\s*系列", "同系列", text)
    text = re.sub(latin_cn, "", text)
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"(?<=[\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])", "", text)
    text = re.sub(r"(?<=[\u4e00-\u9fff])\s+(?=[0-9A-Za-z])", "", text)
    text = re.sub(r"(?<=[0-9A-Za-z])\s+(?=[\u4e00-\u9fff])", "", text)
    return text.strip()


def clean_brand_text(text: str, brand_replacement: str = "本店") -> str:
    if not text:
        return text
    text = text.replace("宜家", brand_replacement)
    text = re.sub(r"IKEA", "", text, flags=re.I)
    text = re.sub(r"\s{2,}", " ", text)
    return text.strip()


# ---------------------------------------------------------------------------
# 主流程
# ---------------------------------------------------------------------------
def select_products():
    chosen = []          # list of (category, product)
    used_ids = set()
    used_names = set()
    for category, queries in CATEGORIES:
        cat_items = []
        for term, count, pattern in queries:
            items = search(term, size=24)
            regex = re.compile(pattern)
            got = 0
            for it in items:
                cat_path = ">".join(c.get("name", "") for c in (it["product"].get("categoryPath") or []))
                p = it["product"]
                pid = p.get("id", "")
                if not (isinstance(pid, str) and pid.isdigit() and len(pid) == 8):
                    continue
                if pid in used_ids:
                    continue
                if not p.get("onlineSellable"):
                    continue
                price = (p.get("salesPrice") or {}).get("numeral")
                if not price or price <= 0 or not p.get("mainImageUrl"):
                    continue
                type_name = p.get("typeName") or ""
                if not regex.search(type_name):
                    continue
                if category != "儿童" and ("婴儿" in cat_path or "儿童" in cat_path):
                    continue
                dname = display_name(p.get("name", ""), type_name, category)
                if not dname or dname in used_names:
                    continue
                used_ids.add(pid)
                used_names.add(dname)
                cat_items.append({"category": category, "product": p, "displayName": dname})
                got += 1
                if got >= count:
                    break
            if got < count:
                print(f"  [warn] {category}/{term} 仅选到 {got}/{count}")
        print(f"{category}: {len(cat_items)} 款 -> " + "、".join(x["displayName"] for x in cat_items))
        chosen.extend(cat_items)
    return chosen


def build_entry(idx: int, item: dict) -> dict:
    p = item["product"]
    pid = p["id"]
    category = item["category"]
    pip = fetch_pip(p)

    price = normalize_price((p.get("salesPrice") or {}).get("numeral"))
    full_name = p.get("name", "")
    type_name = p.get("typeName") or ""
    cn = chinese_name(full_name)
    if pid not in CUSTOM_NAMES:
        raise KeyError(f"缺少自定义商品名称: {pid}")
    dname = CUSTOM_NAMES[pid]

    # ---- 颜色 ----
    colors = []
    for c in (p.get("colors") or [])[:4]:
        hexv = (c.get("hex") or "").strip().lstrip("#")
        if len(hexv) == 3:
            hexv = "".join(ch * 2 for ch in hexv)
        if len(hexv) != 6:
            continue
        colors.append({
            "id": f"c{len(colors)}",
            "label": c.get("name") or "标准色",
            "primaryHex": f"#{hexv.upper()}",
            "secondaryHex": "#F5F5F7",
        })
    if not colors:
        colors = [{"id": "c0", "label": "原木色", "primaryHex": "#D8C3A5", "secondaryHex": "#F5F5F7"}]

    # ---- 尺寸 ----
    measure = (p.get("itemMeasureReferenceText") or pip.get("measureText") or "").strip()
    sizes = [measure] if measure else [f"{short_type(type_name, category)} 标准款"]

    # ---- 图片 ----
    main_url = None
    alt_url = None
    other_urls = []
    for im in (pip.get("images") or []):
        if not isinstance(im, dict):
            continue
        tn = im.get("typeName")
        url = im.get("fullUrl") or im.get("url")
        if not url:
            continue
        if tn == "MAIN_PRODUCT_IMAGE" and not main_url:
            main_url = url
        elif tn == "CONTEXT_PRODUCT_IMAGE" and not alt_url:
            alt_url = url
        elif tn != "MAIN_PRODUCT_IMAGE":
            other_urls.append(url)
    if not alt_url and other_urls:
        alt_url = other_urls[0]
    if not main_url:
        main_url = p.get("mainImageUrl")
    main_local = f"/assets/products/ikea/{pid}-1.webp"
    alt_local = f"/assets/products/ikea/{pid}-2.webp"
    ok1 = download_image(main_url, os.path.join(IMG_DIR, f"{pid}-1.webp"), 640, 640, whiten=True)
    if not ok1:
        raise RuntimeError(f"main image failed: {pid}")
    has_alt = bool(alt_url) and download_image(alt_url, os.path.join(IMG_DIR, f"{pid}-2.webp"), 750, 750)

    # ---- 简介 ----
    summary = re.sub(r"\s+", " ", (pip.get("benefitSummary") or "").strip())
    if not summary:
        summary = (pip.get("designText") or "").strip() or type_name
    summary = scrub_other_series(scrub_series_text(summary, full_name))
    summary = clean_brand_text(summary, "北欧")
    first_sentence = re.split(r"[。；;！!]", summary)[0].strip(" ，,")
    first_sentence = re.sub(r"^[A-Za-zÀ-ÿ0-9+&/\-\s]+(?=[\u4e00-\u9fff])", "", first_sentence).strip()
    first_sentence = re.sub(r"^是", "", first_sentence).strip()
    if not first_sentence:
        first_sentence = type_name
    if len(first_sentence) < 5:
        first_sentence = f"{first_sentence}系{short_type(type_name, category)}"
    if len(first_sentence) > 22:
        first_sentence = first_sentence[:22] + "…"
    subtitle = first_sentence or type_name

    # ---- 标签 ----
    h = int(hashlib.md5(pid.encode()).hexdigest(), 16)
    rating = 96 + h % 5
    orders = ["120+", "200+", "300+", "500+", "800+", "1k+", "2k+"][(h >> 8) % 7]
    tags = [category, "3D", "包邮", f"{rating}%好评", f"近期下单{orders}"]

    # ---- 店铺 ----
    if category == "灯具":
        stores = STORES_BY_CATEGORY["灯具"]
        store = stores[idx % len(stores)]
    else:
        store = OTHER_STORES[idx % len(OTHER_STORES)]

    # ---- 规格 ----
    dims = []
    for row in (pip.get("dimension") or []):
        if not isinstance(row, dict):
            continue
        label = re.sub(r"[\s:：]+$", "", (row.get("first") or "").strip())
        value = (row.get("second") or "").strip()
        if label and value:
            dims.append({"label": label, "value": value})
    if not dims:
        dims = [{"label": "规格", "value": measure or type_name}]

    pack = []
    pdl = pip.get("packageDimensionList") or []
    if pdl and isinstance(pdl[0], dict) and pdl[0].get("attributes"):
        for attr in pdl[0]["attributes"]:
            label = (attr.get("name") or "").strip()
            value = (attr.get("value") or "").strip()
            if label and value:
                pack.append({"label": label, "value": value})
    if not pack:
        pd = pip.get("packageDimension") or {}
        mapping = [("packageNumber", "包装数量"), ("width", "宽度"), ("height", "高度"),
                   ("length", "长度"), ("weight", "净重")]
        for key, label in mapping:
            v = (pd.get(key) or "").strip()
            if v:
                pack.append({"label": label, "value": v})
    if not pack:
        pack = [{"label": "包装数量", "value": "1"}, {"label": "包装方式", "value": "原厂纸箱包装"}]

    mats = []
    for grp in (pip.get("customerMaterialList") or []):
        if not isinstance(grp, dict):
            continue
        for row in (grp.get("partMaterialList") or []):
            label = re.sub(r"[\s:：]+$", "", (row.get("first") or "").strip())
            value = (row.get("second") or "").strip()
            if value:
                mats.append({"label": label or "主要材质", "value": value})
    if not mats:
        mats = [{"label": "主要材质", "value": "详见商品说明"}]

    good = [g.strip() for g in (pip.get("goodToKnows") or []) if isinstance(g, str) and g.strip()]
    env_note = scrub_other_series(scrub_series_text(" ".join(good), full_name))
    env_note = env_note.replace("可搭配的其他产品", "可搭配同系列的其他产品")
    env_note = env_note.replace("搭配和同系列", "搭配同系列")
    env_note = clean_brand_text(env_note, "本店")
    if len(env_note) > 160:
        env_note = env_note[:160].rstrip("，。 ") + "…"
    if not env_note:
        env_note = "符合环保与安全标准，详细信息请参考商品说明。"

    care = []
    for env in (pip.get("customerEnvironments") or []):
        if not isinstance(env, dict):
            continue
        for t in (env.get("texts") or []):
            t = (t or "").strip()
            if t and t not in care:
                care.append(t)
    for t in (pip.get("careInstructions") or []):
        t = (t or "").strip()
        if t and t not in care:
            care.append(t)
    if not care:
        care = ["用湿布擦拭干净。"] if category in ("灯具", "桌几", "座椅", "沙发", "柜类", "收纳", "装饰") else ["按洗护标签说明清洗。"]
    care = care[:4]

    care_notes = {
        "灯具": "清洁灯具前请先切断电源，避免水洗灯罩与电路部件。",
        "桌几": "请定期检查连接件是否紧固，移动时请抬起而非拖拽。",
        "座椅": "请定期检查连接件是否紧固，避免长时间暴晒。",
        "沙发": "布艺可拆洗部分请按标签清洗，避免尖锐物品刮擦。",
        "柜类": "请将家具固定在墙面上以防倾倒，保持干燥通风。",
        "收纳": "可叠放收纳，清洁后用干布擦干并保持通风。",
        "床品": "建议 40℃ 以下机洗，深浅色分开洗涤，悬挂晾干。",
        "家纺": "建议按洗护标签清洗，地毯可定期吸尘并避免暴晒。",
        "餐厨": "首次使用前请清洗，避免使用钢丝球等硬质清洁工具。",
        "装饰": "请避免阳光直射与潮湿环境，清洁时用软布轻拭。",
        "卫浴": "建议 40℃ 以下机洗，悬挂通风晾干，避免长时间潮湿。",
        "儿童": "请由成人陪同使用，定期检查是否有松动或破损部件。",
    }

    designer = (pip.get("designerName") or "").strip() or "北欧设计团队"
    if designer.upper().startswith("IKEA"):
        designer = "北欧设计团队"
    article = (pip.get("productFormatId") or "").strip() or pid
    specs = {
        "seriesCode": f"生活美学 · {category}系列",
        "articleCode": article,
        "designer": designer,
        "dimensions": dims,
        "packaging": pack,
        "materials": mats,
        "environmentNote": env_note,
        "careInstructions": care,
        "careNote": care_notes.get(category, "请按照商品说明进行使用与保养。"),
        "longDetailImages": [],
    }

    gallery = [main_local] + ([alt_local] if has_alt else [])
    return {
        "id": f"ikea-{pid}",
        "name": dname,
        "category": category,
        "typeName": type_name,
        "storeName": store,
        "subtitle": subtitle,
        "price": price,
        "tags": tags,
        "imageUrl": main_local,
        "galleryImages": gallery,
        "colors": colors,
        "sizes": sizes,
        "specs": specs,
    }


TS_HEADER = """// 本文件由 scripts/build-ikea-catalog.py 自动生成，数据采集自宜家中国官网 (https://www.ikea.cn)。
// 包含 {count} 款宜家商品，覆盖 {cats} 个品类；图片资源位于 public/assets/products/ikea/。
// 如需增删商品，请修改脚本中的 CATEGORIES 配置后重新运行脚本。

export interface IkeaCatalogSpec {{
  seriesCode: string;
  articleCode: string;
  designer: string;
  dimensions: {{ label: string; value: string }}[];
  packaging: {{ label: string; value: string }}[];
  materials: {{ label: string; value: string }}[];
  environmentNote: string;
  careInstructions: string[];
  careNote: string;
  longDetailImages: string[];
}}

export interface IkeaCatalogColor {{
  id: string;
  label: string;
  primaryHex: string;
  secondaryHex: string;
}}

export interface IkeaCatalogEntry {{
  id: string;
  name: string;
  category: string;
  typeName: string;
  storeName: string;
  subtitle: string;
  price: number;
  tags: string[];
  imageUrl: string;
  galleryImages: string[];
  colors: IkeaCatalogColor[];
  sizes: string[];
  specs: IkeaCatalogSpec;
}}

export const IKEA_CATALOG: IkeaCatalogEntry[] = """


def main():
    select_only = "--select-only" in sys.argv
    chosen = select_products()
    print(f"\n共选中 {len(chosen)} 款商品，覆盖 {len(CATEGORIES)} 个品类")
    if select_only:
        return

    entries = [None] * len(chosen)
    errors = []
    with ThreadPoolExecutor(max_workers=5) as ex:
        futs = {ex.submit(build_entry, i, item): i for i, item in enumerate(chosen)}
        done = 0
        for fut in as_completed(futs):
            i = futs[fut]
            try:
                entries[i] = fut.result()
            except Exception as e:  # noqa
                errors.append((chosen[i]["product"]["id"], str(e)))
            done += 1
            if done % 10 == 0:
                print(f"  进度 {done}/{len(chosen)}")

    if errors:
        print("失败条目：", errors)
    entries = [e for e in entries if e]

    # 逐个写入 TS，保持顺序稳定；字段用 JSON 序列化缩进
    body = json.dumps(entries, ensure_ascii=False, indent=2)
    cats = len(CATEGORIES)
    with open(OUT_TS, "w", encoding="utf-8") as f:
        f.write(TS_HEADER.format(count=len(entries), cats=cats))
        f.write(body)
        f.write(";\n")
    print(f"已写入 {OUT_TS}，共 {len(entries)} 条")


if __name__ == "__main__":
    main()
