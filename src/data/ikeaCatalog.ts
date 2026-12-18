// 本文件由 scripts/build-ikea-catalog.py 自动生成，数据采集自宜家中国官网 (https://www.ikea.cn)。
// 包含 120 款宜家商品，覆盖 12 个品类；图片资源位于 public/assets/products/ikea/。
// 如需增删商品，请修改脚本中的 CATEGORIES 配置后重新运行脚本。

export interface IkeaCatalogSpec {
  seriesCode: string;
  articleCode: string;
  designer: string;
  dimensions: { label: string; value: string }[];
  packaging: { label: string; value: string }[];
  materials: { label: string; value: string }[];
  environmentNote: string;
  careInstructions: string[];
  careNote: string;
  longDetailImages: string[];
}

export interface IkeaCatalogColor {
  id: string;
  label: string;
  primaryHex: string;
  secondaryHex: string;
}

export interface IkeaCatalogEntry {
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
}

export const IKEA_CATALOG: IkeaCatalogEntry[] = [
  {
    "id": "ikea-00576243",
    "name": "烟灰调光台灯",
    "category": "灯具",
    "typeName": "台灯",
    "storeName": "北欧光语旗舰店",
    "subtitle": "一款以传统煤油灯为灵感的时尚灯具",
    "price": 99.99,
    "tags": [
      "灯具",
      "3D",
      "包邮",
      "100%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/00576243-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00576243-1.webp",
      "/assets/products/ikea/00576243-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "24 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 灯具系列",
      "articleCode": "005.762.43",
      "designer": "Lisa Hilland",
      "dimensions": [
        {
          "label": "底座直径",
          "value": "15 厘米"
        },
        {
          "label": "线长",
          "value": "2.0 米"
        },
        {
          "label": "直径",
          "value": "14 厘米"
        },
        {
          "label": "高度",
          "value": "24 厘米"
        },
        {
          "label": "最大瓦数",
          "value": "8.6 瓦特"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "15 厘米"
        },
        {
          "label": "长度",
          "value": "17 厘米"
        },
        {
          "label": "净重",
          "value": "0.71 公斤"
        },
        {
          "label": "容量",
          "value": "3.9 公升"
        },
        {
          "label": "重量",
          "value": "0.85 公斤"
        },
        {
          "label": "宽度",
          "value": "15 厘米"
        }
      ],
      "materials": [
        {
          "label": "底座",
          "value": "钢, 粉末涂层"
        },
        {
          "label": "灯罩",
          "value": "玻璃"
        }
      ],
      "environmentNote": "灯泡单独出售。本店建议使用LED灯泡（E14 200流明，可调节亮度，透明玻璃）。 只能与可调光灯泡搭配使用。 可能需要进行特殊的废物处理。 请联系当地政府了解更多信息。",
      "careInstructions": [
        "用干布块擦净。"
      ],
      "careNote": "清洁灯具前请先切断电源，避免水洗灯罩与电路部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10464278",
    "name": "黄铜球形台灯",
    "category": "灯具",
    "typeName": "台灯",
    "storeName": "慕光家居官方店",
    "subtitle": "灯具看上去如同闪亮黄铜和灰色透明玻璃中的精致…",
    "price": 99.99,
    "tags": [
      "灯具",
      "3D",
      "包邮",
      "99%好评",
      "近期下单120+"
    ],
    "imageUrl": "/assets/products/ikea/10464278-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10464278-1.webp",
      "/assets/products/ikea/10464278-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "黄色",
        "primaryHex": "#FFDB00",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c2",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "28 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 灯具系列",
      "articleCode": "104.642.78",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "最大瓦数",
          "value": "13 瓦特"
        },
        {
          "label": "灯罩宽度",
          "value": "16 厘米"
        },
        {
          "label": "底座直径",
          "value": "14 厘米"
        },
        {
          "label": "线长",
          "value": "200 厘米"
        },
        {
          "label": "总高度",
          "value": "28 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "18 厘米"
        },
        {
          "label": "长度",
          "value": "30 厘米"
        },
        {
          "label": "净重",
          "value": "1.15 公斤"
        },
        {
          "label": "容量",
          "value": "9.8 公升"
        },
        {
          "label": "重量",
          "value": "1.40 公斤"
        },
        {
          "label": "宽度",
          "value": "18 厘米"
        }
      ],
      "materials": [
        {
          "label": "底座",
          "value": "聚碳酸酯塑料"
        },
        {
          "label": "装饰",
          "value": "钢, 镀镍, 丙烯酸涂层, 漆"
        },
        {
          "label": "灯罩",
          "value": "玻璃, 丙烯酸漆"
        }
      ],
      "environmentNote": "灯泡须另购。本店建议使用透明LED球形灯泡E27。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "清洁灯具前请先切断电源，避免水洗灯罩与电路部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10520929",
    "name": "暖米蘑菇台灯",
    "category": "灯具",
    "typeName": "台灯",
    "storeName": "素器照明设计馆",
    "subtitle": "想要一款现代风格的台灯，能够营造柔和光线，而…",
    "price": 59.99,
    "tags": [
      "灯具",
      "3D",
      "包邮",
      "100%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/10520929-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10520929-1.webp",
      "/assets/products/ikea/10520929-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "36 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 灯具系列",
      "articleCode": "105.209.29",
      "designer": "Carl Öjerstam",
      "dimensions": [
        {
          "label": "底座直径",
          "value": "16 厘米"
        },
        {
          "label": "直径",
          "value": "19 厘米"
        },
        {
          "label": "高度",
          "value": "36 厘米"
        },
        {
          "label": "最大瓦数",
          "value": "4.5 瓦特"
        },
        {
          "label": "灯座高度",
          "value": "1 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "13 厘米"
        },
        {
          "label": "长度",
          "value": "21 厘米"
        },
        {
          "label": "净重",
          "value": "0.49 公斤"
        },
        {
          "label": "容量",
          "value": "5.2 公升"
        },
        {
          "label": "重量",
          "value": "0.65 公斤"
        },
        {
          "label": "宽度",
          "value": "20 厘米"
        }
      ],
      "materials": [
        {
          "label": "扩散器/ 灯罩/ 反射器/ 基件/ 杯",
          "value": "聚丙烯塑料（至少50%回收材料）"
        },
        {
          "label": "架杆",
          "value": "铝, 漆"
        }
      ],
      "environmentNote": "灯泡须另购。本店建议使用LED灯泡E14，球形，乳白色。 可能需要进行特殊的废物处理。 请联系当地政府了解更多信息。 如果您想用家里的普通灯具和灯罩营造出均匀柔和的漫射光效果，请使用乳白色灯泡。",
      "careInstructions": [
        "用干布块擦净。"
      ],
      "careNote": "清洁灯具前请先切断电源，避免水洗灯罩与电路部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10568214",
    "name": "烟熏玻璃台灯",
    "category": "灯具",
    "typeName": "台灯",
    "storeName": "极简工坊灯具店",
    "subtitle": "这款台灯采用烟灰色吹制玻璃灯罩，白色内灯罩可…",
    "price": 199,
    "tags": [
      "灯具",
      "3D",
      "包邮",
      "97%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/10568214-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10568214-1.webp",
      "/assets/products/ikea/10568214-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "台灯 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 灯具系列",
      "articleCode": "105.682.14",
      "designer": "Aaron Probyn",
      "dimensions": [
        {
          "label": "线长",
          "value": "1.8 米"
        },
        {
          "label": "直径",
          "value": "22 厘米"
        },
        {
          "label": "高度",
          "value": "25 厘米"
        },
        {
          "label": "最大瓦数",
          "value": "8.6 瓦特"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "20 厘米"
        },
        {
          "label": "长度",
          "value": "23 厘米"
        },
        {
          "label": "净重",
          "value": "1.32 公斤"
        },
        {
          "label": "容量",
          "value": "9.9 公升"
        },
        {
          "label": "重量",
          "value": "1.51 公斤"
        },
        {
          "label": "宽度",
          "value": "23 厘米"
        }
      ],
      "materials": [
        {
          "label": "灯罩",
          "value": "玻璃"
        },
        {
          "label": "扩散器",
          "value": "聚丙烯塑料（至少50%回收材料）"
        },
        {
          "label": "底座",
          "value": "钢, 表面刷有一层金属镍。, 丙烯酸涂层"
        }
      ],
      "environmentNote": "灯泡须另购。本店建议使用LED灯泡E14，球形，乳白色。 可能需要进行特殊的废物处理。 请联系当地政府了解更多信息。",
      "careInstructions": [
        "用干布块擦净。"
      ],
      "careNote": "清洁灯具前请先切断电源，避免水洗灯罩与电路部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-30323895",
    "name": "复古煤油台灯",
    "category": "灯具",
    "typeName": "台灯",
    "storeName": "声光造物旗舰店",
    "subtitle": "灵感源自传统煤油灯及柔和温暖的情调照明设备",
    "price": 149,
    "tags": [
      "灯具",
      "3D",
      "包邮",
      "96%好评",
      "近期下单300+"
    ],
    "imageUrl": "/assets/products/ikea/30323895-1.webp",
    "galleryImages": [
      "/assets/products/ikea/30323895-1.webp",
      "/assets/products/ikea/30323895-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "25 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 灯具系列",
      "articleCode": "303.238.95",
      "designer": "Stina Lanneskog",
      "dimensions": [
        {
          "label": "最大瓦数",
          "value": "6.0 瓦特"
        },
        {
          "label": "灯罩宽度",
          "value": "10 厘米"
        },
        {
          "label": "高度",
          "value": "25 厘米"
        },
        {
          "label": "底座直径",
          "value": "15 厘米"
        },
        {
          "label": "线长",
          "value": "1.8 米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "12 厘米"
        },
        {
          "label": "长度",
          "value": "28 厘米"
        },
        {
          "label": "净重",
          "value": "0.68 公斤"
        },
        {
          "label": "容量",
          "value": "5.6 公升"
        },
        {
          "label": "重量",
          "value": "0.91 公斤"
        },
        {
          "label": "宽度",
          "value": "17 厘米"
        }
      ],
      "materials": [
        {
          "label": "底座",
          "value": "钢, 粉末涂层"
        },
        {
          "label": "灯罩座",
          "value": "不锈钢, 镀镍, 丙烯酸涂层"
        },
        {
          "label": "旋钮",
          "value": "钢, 镀镍, 丙烯酸涂层"
        },
        {
          "label": "灯罩",
          "value": "玻璃"
        }
      ],
      "environmentNote": "灯泡需另购。本店推荐使用LED灯泡E14，可调光，带枝形棕色透明玻璃。 只能与可调光灯泡搭配使用。 可能需要进行特殊的废物处理。 请联系当地政府了解更多信息。",
      "careInstructions": [
        "用防尘罩避免灯具受尘。"
      ],
      "careNote": "清洁灯具前请先切断电源，避免水洗灯罩与电路部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00309202",
    "name": "白色布艺立灯",
    "category": "灯具",
    "typeName": "落地灯",
    "storeName": "北欧光语旗舰店",
    "subtitle": "一盏美观的落地灯，配有管状的白色布艺灯罩，为…",
    "price": 399,
    "tags": [
      "灯具",
      "3D",
      "包邮",
      "100%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/00309202-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00309202-1.webp",
      "/assets/products/ikea/00309202-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "138 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 灯具系列",
      "articleCode": "003.092.02",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "最大瓦数",
          "value": "7 瓦特"
        },
        {
          "label": "高度",
          "value": "138 厘米"
        },
        {
          "label": "灯罩直径",
          "value": "19 厘米"
        },
        {
          "label": "线长",
          "value": "198 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "10 厘米"
        },
        {
          "label": "长度",
          "value": "47 厘米"
        },
        {
          "label": "净重",
          "value": "3.30 公斤"
        },
        {
          "label": "容量",
          "value": "13.2 公升"
        },
        {
          "label": "重量",
          "value": "3.57 公斤"
        },
        {
          "label": "宽度",
          "value": "28 厘米"
        }
      ],
      "materials": [
        {
          "label": "底座/ 框架",
          "value": "ABS塑料, 漆"
        },
        {
          "label": "管子",
          "value": "钢, 镀锌"
        },
        {
          "label": "灯罩",
          "value": "100%聚酯纤维, 聚苯乙烯塑料"
        },
        {
          "label": "夹子",
          "value": "聚酰胺塑料"
        },
        {
          "label": "座压",
          "value": "聚丙烯塑料, 沙子"
        }
      ],
      "environmentNote": "灯泡须另购。本店建议使用LED球形灯泡E14，乳白色（6件）。 如果您想用家里的普通灯具和灯罩营造出均匀柔和的漫射光效果，请使用乳白色灯泡。 如您已拥有灯罩，或灯罩有镂空图案设计或其他的敞口通风设计，想让图案打到墙上和天花板上，请使用透明灯泡。",
      "careInstructions": [
        "用除尘器除尘。"
      ],
      "careNote": "清洁灯具前请先切断电源，避免水洗灯罩与电路部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00513203",
    "name": "波浪罩落地灯",
    "category": "灯具",
    "typeName": "落地灯",
    "storeName": "慕光家居官方店",
    "subtitle": "这款用再生聚酯纤维制成的波浪形灯罩如同艺术雕…",
    "price": 249,
    "tags": [
      "灯具",
      "3D",
      "包邮",
      "98%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/00513203-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00513203-1.webp",
      "/assets/products/ikea/00513203-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "138 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 灯具系列",
      "articleCode": "005.132.03",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "线长",
          "value": "2.0 米"
        },
        {
          "label": "高度",
          "value": "138 厘米"
        },
        {
          "label": "最大瓦数",
          "value": "15.6 瓦特"
        },
        {
          "label": "灯罩直径",
          "value": "24 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "9 厘米"
        },
        {
          "label": "长度",
          "value": "77 厘米"
        },
        {
          "label": "净重",
          "value": "3.59 公斤"
        },
        {
          "label": "容量",
          "value": "35.9 公升"
        },
        {
          "label": "重量",
          "value": "4.37 公斤"
        },
        {
          "label": "宽度",
          "value": "51 厘米"
        }
      ],
      "materials": [
        {
          "label": "灯罩",
          "value": "100 %聚酯纤维（100%再生材料）"
        },
        {
          "label": "扩散器",
          "value": "聚苯乙烯塑料"
        },
        {
          "label": "架杆",
          "value": "钢, 镀锌"
        },
        {
          "label": "底座",
          "value": "聚乙烯塑料, 混凝土"
        }
      ],
      "environmentNote": "灯泡须另购。本店建议使用LED枝形装饰灯泡E14，乳白色（3件）。 可能需要进行特殊的废物处理。 请联系当地政府了解更多信息。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "清洁灯具前请先切断电源，避免水洗灯罩与电路部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10357914",
    "name": "云石黄铜立灯",
    "category": "灯具",
    "typeName": "落地灯",
    "storeName": "素器照明设计馆",
    "subtitle": "采用玻璃和黄铜等优质材料，配以经典斯堪的纳维…",
    "price": 1999,
    "tags": [
      "灯具",
      "3D",
      "包邮",
      "100%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/10357914-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10357914-1.webp",
      "/assets/products/ikea/10357914-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "落地灯 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 灯具系列",
      "articleCode": "103.579.14",
      "designer": "Aaron Probyn",
      "dimensions": [
        {
          "label": "最大瓦数",
          "value": "13 瓦特"
        },
        {
          "label": "高度",
          "value": "145 厘米"
        },
        {
          "label": "底座直径",
          "value": "34 厘米"
        },
        {
          "label": "灯罩直径",
          "value": "41 厘米"
        },
        {
          "label": "线长",
          "value": "2.0 米"
        },
        {
          "label": "功率",
          "value": "13 瓦特"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "40 厘米"
        },
        {
          "label": "长度",
          "value": "49 厘米"
        },
        {
          "label": "净重",
          "value": "20.95 公斤"
        },
        {
          "label": "容量",
          "value": "92.4 公升"
        },
        {
          "label": "重量",
          "value": "25.77 公斤"
        },
        {
          "label": "宽度",
          "value": "48 厘米"
        }
      ],
      "materials": [
        {
          "label": "底座",
          "value": "大理石"
        },
        {
          "label": "管子",
          "value": "实心橡木, 清漆"
        },
        {
          "label": "垫圈",
          "value": "黄铜, 透明醇酸树脂漆"
        },
        {
          "label": "灯罩内侧/ 灯罩",
          "value": "玻璃"
        },
        {
          "label": "书封",
          "value": "黄铜, 丙烯酸清漆"
        }
      ],
      "environmentNote": "灯泡须另购。本店建议使用LED球形灯泡E27，乳白色。 大理石是一种天然材料，带天然的渐变纹理，让每一盏台灯都与众不同。 灯罩和落地灯底座有两种不同的包装。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "清洁灯具前请先切断电源，避免水洗灯罩与电路部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10524437",
    "name": "奶黄布艺立灯",
    "category": "灯具",
    "typeName": "落地灯",
    "storeName": "极简工坊灯具店",
    "subtitle": "这些经典耐看的台灯来自，可提供良好舒适的整体…",
    "price": 249,
    "tags": [
      "灯具",
      "3D",
      "包邮",
      "96%好评",
      "近期下单300+"
    ],
    "imageUrl": "/assets/products/ikea/10524437-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10524437-1.webp",
      "/assets/products/ikea/10524437-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "黄色",
        "primaryHex": "#FFDB00",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "落地灯 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 灯具系列",
      "articleCode": "105.244.37",
      "designer": "Ebba Strandmark",
      "dimensions": [
        {
          "label": "底座直径",
          "value": "24 厘米"
        },
        {
          "label": "线长",
          "value": "2.16 米"
        },
        {
          "label": "高度",
          "value": "143 厘米"
        },
        {
          "label": "最大瓦数",
          "value": "16 瓦特"
        },
        {
          "label": "灯罩直径",
          "value": "36 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "15 厘米"
        },
        {
          "label": "长度",
          "value": "71 厘米"
        },
        {
          "label": "净重",
          "value": "2.56 公斤"
        },
        {
          "label": "容量",
          "value": "36.4 公升"
        },
        {
          "label": "重量",
          "value": "3.24 公斤"
        },
        {
          "label": "宽度",
          "value": "34 厘米"
        }
      ],
      "materials": [
        {
          "label": "灯罩",
          "value": "100 %聚酯纤维"
        },
        {
          "label": "扩散器",
          "value": "聚丙烯塑料"
        },
        {
          "label": "底座/ 上灯管",
          "value": "钢, 镀镍, 丙烯酸涂层"
        },
        {
          "label": "架杆",
          "value": "钢, 粉末涂层"
        }
      ],
      "environmentNote": "灯泡须另购。本店建议使用LED球形灯泡E27，乳白色。",
      "careInstructions": [
        "用干布块擦净。"
      ],
      "careNote": "清洁灯具前请先切断电源，避免水洗灯罩与电路部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20405052",
    "name": "白蜡木落地灯",
    "category": "灯具",
    "typeName": "落地灯",
    "storeName": "声光造物旗舰店",
    "subtitle": "这款台灯采用由再生PET瓶制成的灯罩，搭配坚…",
    "price": 499,
    "tags": [
      "灯具",
      "3D",
      "包邮",
      "99%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/20405052-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20405052-1.webp",
      "/assets/products/ikea/20405052-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "落地灯 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 灯具系列",
      "articleCode": "204.050.52",
      "designer": "A Wallin Irinarchos/L Widén",
      "dimensions": [
        {
          "label": "最大瓦数",
          "value": "13 瓦特"
        },
        {
          "label": "灯罩宽度",
          "value": "37 厘米"
        },
        {
          "label": "最小高度",
          "value": "119 厘米"
        },
        {
          "label": "最大高度",
          "value": "151 厘米"
        },
        {
          "label": "底座直径",
          "value": "62 厘米"
        },
        {
          "label": "线长",
          "value": "350.0 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "8 厘米"
        },
        {
          "label": "长度",
          "value": "86 厘米"
        },
        {
          "label": "净重",
          "value": "3.03 公斤"
        },
        {
          "label": "容量",
          "value": "25.8 公升"
        },
        {
          "label": "重量",
          "value": "3.58 公斤"
        },
        {
          "label": "宽度",
          "value": "37 厘米"
        }
      ],
      "materials": [
        {
          "label": "管子/ 支腿",
          "value": "实心白蜡木, 丙烯酸清漆"
        },
        {
          "label": "灯罩",
          "value": "100% 聚酯纤维（至少90%再生材料）, 聚丙烯塑料（至少50%回收材料）"
        }
      ],
      "environmentNote": "灯泡须另购。本店建议使用LED球形灯泡E27，乳白色。 如果您想用家里的普通灯具和灯罩营造出均匀柔和的漫射光效果，请使用乳白色灯泡。",
      "careInstructions": [
        "用防尘罩避免灯具受尘。"
      ],
      "careNote": "清洁灯具前请先切断电源，避免水洗灯罩与电路部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10590408",
    "name": "金色玻璃茶几",
    "category": "桌几",
    "typeName": "茶几",
    "storeName": "几间北欧家居店",
    "subtitle": "咖啡桌采用金色金属框架、玻璃桌面和精致细节，…",
    "price": 599,
    "tags": [
      "桌几",
      "3D",
      "包邮",
      "99%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/10590408-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10590408-1.webp",
      "/assets/products/ikea/10590408-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "黄色",
        "primaryHex": "#FFDB00",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "88 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 桌几系列",
      "articleCode": "105.904.08",
      "designer": "Francis Cayouette",
      "dimensions": [
        {
          "label": "直径",
          "value": "88 厘米"
        },
        {
          "label": "家具下方自由高度",
          "value": "12 厘米"
        },
        {
          "label": "高度",
          "value": "45 厘米"
        },
        {
          "label": "最大可承重",
          "value": "15 公斤"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "7 厘米"
        },
        {
          "label": "长度",
          "value": "91 厘米"
        },
        {
          "label": "净重",
          "value": "13.20 公斤"
        },
        {
          "label": "容量",
          "value": "59.9 公升"
        },
        {
          "label": "重量",
          "value": "15.09 公斤"
        },
        {
          "label": "宽度",
          "value": "89 厘米"
        }
      ],
      "materials": [
        {
          "label": "玻璃板",
          "value": "钢化玻璃"
        },
        {
          "label": "顶架/ 支腿",
          "value": "钢, 镀镍"
        },
        {
          "label": "横杆",
          "value": "钢, 钢, 镀镍"
        }
      ],
      "environmentNote": "玻璃制品应小心轻放！边缘损坏或表面刮划会造成玻璃突然破碎。但是，即使玻璃破碎，也只会变成小碎块，不会变成锋利的碎片。 桌面最大载重：15公斤。",
      "careInstructions": [
        "用湿布擦净",
        "再用干净的抹布擦干。",
        "请定期检查所有组装配件是否紧固，如有必要，重新进行加固。"
      ],
      "careNote": "请定期检查连接件是否紧固，移动时请抬起而非拖拽。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10609120",
    "name": "云白宽面茶几",
    "category": "桌几",
    "typeName": "茶几",
    "storeName": "慕光家居官方店",
    "subtitle": "咖啡桌空间宽敞，既适合与朋友欢聚，也适合与家…",
    "price": 399,
    "tags": [
      "桌几",
      "3D",
      "包邮",
      "98%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/10609120-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10609120-1.webp",
      "/assets/products/ikea/10609120-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "98x59 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 桌几系列",
      "articleCode": "106.091.20",
      "designer": "Ebba Strandmark",
      "dimensions": [
        {
          "label": "高度",
          "value": "45 厘米"
        },
        {
          "label": "长度",
          "value": "98 厘米"
        },
        {
          "label": "最大可承重",
          "value": "15 公斤"
        },
        {
          "label": "宽度",
          "value": "59 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "4 厘米"
        },
        {
          "label": "长度",
          "value": "107 厘米"
        },
        {
          "label": "净重",
          "value": "10.73 公斤"
        },
        {
          "label": "容量",
          "value": "27.6 公升"
        },
        {
          "label": "重量",
          "value": "12.03 公斤"
        },
        {
          "label": "宽度",
          "value": "60 厘米"
        }
      ],
      "materials": [
        {
          "label": "桌面/ 桌腿",
          "value": "刨花板, 纸制贴膜, 塑料封边, 塑料封边"
        },
        {
          "label": "档",
          "value": "刨花板, 纸制贴膜"
        }
      ],
      "environmentNote": "桌面最大载重：15公斤。",
      "careInstructions": [
        "用湿布擦净",
        "再用干净的抹布擦干。",
        "请定期检查所有组装配件是否紧固，如有必要，重新进行加固。"
      ],
      "careNote": "请定期检查连接件是否紧固，移动时请抬起而非拖拽。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-90635846",
    "name": "白蜡木纹茶几",
    "category": "桌几",
    "typeName": "茶几",
    "storeName": "栖木生活家居店",
    "subtitle": "带有精美纹理的白蜡木可为房间营造温馨自然的氛…",
    "price": 1299,
    "tags": [
      "桌几",
      "3D",
      "包邮",
      "97%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/90635846-1.webp",
    "galleryImages": [
      "/assets/products/ikea/90635846-1.webp",
      "/assets/products/ikea/90635846-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "褐色",
        "primaryHex": "#814820",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "110x68 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 桌几系列",
      "articleCode": "906.358.46",
      "designer": "Jordi López Aguiló",
      "dimensions": [
        {
          "label": "高度",
          "value": "35 厘米"
        },
        {
          "label": "长度",
          "value": "110 厘米"
        },
        {
          "label": "最大可承重",
          "value": "20 公斤"
        },
        {
          "label": "宽度",
          "value": "68 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "8 厘米"
        },
        {
          "label": "长度",
          "value": "132 厘米"
        },
        {
          "label": "净重",
          "value": "12.79 公斤"
        },
        {
          "label": "容量",
          "value": "74.9 公升"
        },
        {
          "label": "重量",
          "value": "15.50 公斤"
        },
        {
          "label": "宽度",
          "value": "73 厘米"
        }
      ],
      "materials": [
        {
          "label": "桌面",
          "value": "纤维板, 白蜡木贴面, 亮光漆, 丙烯酸清漆, 纸制贴膜, 清漆, 亮光漆"
        },
        {
          "label": "支腿",
          "value": "实心白蜡木, 亮光漆, 丙烯酸清漆"
        }
      ],
      "environmentNote": "桌面最大可承重：20公斤。",
      "careInstructions": [
        "用湿布擦净",
        "再用干净的抹布擦干。",
        "请定期检查所有组装配件是否紧固，如有必要，重新进行加固。"
      ],
      "careNote": "请定期检查连接件是否紧固，移动时请抬起而非拖拽。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-90500003",
    "name": "暖褐玻璃茶几",
    "category": "桌几",
    "typeName": "茶几",
    "storeName": "原木森活家居馆",
    "subtitle": "兼具经典设计与现代功能",
    "price": 1999,
    "tags": [
      "桌几",
      "3D",
      "包邮",
      "99%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/90500003-1.webp",
    "galleryImages": [
      "/assets/products/ikea/90500003-1.webp",
      "/assets/products/ikea/90500003-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "褐色",
        "primaryHex": "#814820",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "80x80 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 桌几系列",
      "articleCode": "905.000.03",
      "designer": "Francis Cayouette",
      "dimensions": [
        {
          "label": "家具下方自由高度",
          "value": "12 厘米"
        },
        {
          "label": "高度",
          "value": "49 厘米"
        },
        {
          "label": "长度",
          "value": "80 厘米"
        },
        {
          "label": "最大可承重",
          "value": "20 公斤"
        },
        {
          "label": "每块搁板最大可承重",
          "value": "5 公斤"
        },
        {
          "label": "宽度",
          "value": "80 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "6 厘米"
        },
        {
          "label": "长度",
          "value": "84 厘米"
        },
        {
          "label": "净重",
          "value": "20.33 公斤"
        },
        {
          "label": "容量",
          "value": "41.0 公升"
        },
        {
          "label": "重量",
          "value": "21.93 公斤"
        },
        {
          "label": "宽度",
          "value": "84 厘米"
        }
      ],
      "materials": [
        {
          "label": "顶板",
          "value": "钢化玻璃"
        },
        {
          "label": "顶架",
          "value": "纤维板, 山毛榉木贴面, 亮光漆, 丙烯酸清漆"
        },
        {
          "label": "上档/ 底杆/ 支腿/ 顶部侧边连接杆",
          "value": "实木, 亮光漆, 丙烯酸清漆"
        },
        {
          "label": "搁板",
          "value": "刨花板, 纸制贴膜, 丙烯酸清漆, 山毛榉木贴面, 亮光漆"
        },
        {
          "label": "隔板",
          "value": "刨花板, 山毛榉木贴面, 亮光漆, 丙烯酸清漆, 纸制贴膜"
        },
        {
          "label": "底板",
          "value": "刨花板, 纸制贴膜, 山毛榉木贴面, 亮光漆, 丙烯酸清漆"
        },
        {
          "label": "侧板",
          "value": "刨花板, 山毛榉木贴面, 亮光漆, 丙烯酸清漆, 纸封边"
        },
        {
          "label": "抽屉前挡板",
          "value": "刨花板, 山毛榉木贴面, 亮光漆, 丙烯酸清漆"
        },
        {
          "label": "抽屉侧板/ 抽屉后挡板",
          "value": "实心松木"
        },
        {
          "label": "抽屉底板",
          "value": "纤维板, 纸制贴膜"
        }
      ],
      "environmentNote": "桌面最大可承重：20公斤。",
      "careInstructions": [
        "用湿布擦净",
        "再用干净的抹布擦干。",
        "请定期检查所有组装配件是否紧固，如有必要，重新进行加固。"
      ],
      "careNote": "请定期检查连接件是否紧固，移动时请抬起而非拖拽。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10578977",
    "name": "奶黄轻巧边桌",
    "category": "桌几",
    "typeName": "边桌",
    "storeName": "几间北欧家居店",
    "subtitle": "设计简约，重量轻盈，经久耐用",
    "price": 149,
    "tags": [
      "桌几",
      "3D",
      "包邮",
      "98%好评",
      "近期下单120+"
    ],
    "imageUrl": "/assets/products/ikea/10578977-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10578977-1.webp",
      "/assets/products/ikea/10578977-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "46 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 桌几系列",
      "articleCode": "105.789.77",
      "designer": "Ebba Strandmark",
      "dimensions": [
        {
          "label": "直径",
          "value": "46 厘米"
        },
        {
          "label": "高度",
          "value": "60.5 厘米"
        },
        {
          "label": "最大可承重",
          "value": "10 公斤"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "6 厘米"
        },
        {
          "label": "长度",
          "value": "56 厘米"
        },
        {
          "label": "净重",
          "value": "2.98 公斤"
        },
        {
          "label": "容量",
          "value": "14.9 公升"
        },
        {
          "label": "重量",
          "value": "3.57 公斤"
        },
        {
          "label": "宽度",
          "value": "47 厘米"
        }
      ],
      "materials": [
        {
          "label": "桌面/ 支腿",
          "value": "钢, 聚酯粉末涂层"
        },
        {
          "label": "脚",
          "value": "聚酰胺塑料"
        }
      ],
      "environmentNote": "桌面最大载重：10公斤。 桌子已经过测试，适合户外使用，同时满足如下标准的安全性、耐用性和稳定性要求：EN581。",
      "careInstructions": [
        "清洁：使用温和的皂液。用干净的干抹布擦干。"
      ],
      "careNote": "请定期检查连接件是否紧固，移动时请抬起而非拖拽。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00641385",
    "name": "铬架玻璃边桌",
    "category": "桌几",
    "typeName": "边桌",
    "storeName": "慕光家居官方店",
    "subtitle": "这款茶几线条柔和，采用镀铬饰面搭配大理石纹理…",
    "price": 599,
    "tags": [
      "桌几",
      "3D",
      "包邮",
      "100%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/00641385-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00641385-1.webp",
      "/assets/products/ikea/00641385-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "34 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 桌几系列",
      "articleCode": "006.413.85",
      "designer": "Henrik Preutz",
      "dimensions": [
        {
          "label": "直径",
          "value": "34 厘米"
        },
        {
          "label": "高度",
          "value": "61 厘米"
        },
        {
          "label": "最大可承重",
          "value": "15 公斤"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "5 厘米"
        },
        {
          "label": "长度",
          "value": "71 厘米"
        },
        {
          "label": "净重",
          "value": "6.44 公斤"
        },
        {
          "label": "容量",
          "value": "13.8 公升"
        },
        {
          "label": "重量",
          "value": "7.20 公斤"
        },
        {
          "label": "宽度",
          "value": "37 厘米"
        }
      ],
      "materials": [
        {
          "label": "顶架/ 底部框架/ 架杆/ 螺母/ 螺钉/ 支架",
          "value": "钢, 镀铬"
        },
        {
          "label": "顶板/ 底板",
          "value": "玻璃复合材料（不少于80%回收玻璃）"
        }
      ],
      "environmentNote": "每张桌面都是由一块具有连续纹理的大型石板切割而成，呈现出不同的大理石纹理。 这使得每一张桌子都别具特色，因而其实际外观可能与图片略有差异。",
      "careInstructions": [
        "用湿布擦净",
        "再用干净的抹布擦干。",
        "请定期检查所有组装配件是否紧固，如有必要，重新进行加固。"
      ],
      "careNote": "请定期检查连接件是否紧固，移动时请抬起而非拖拽。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00643997",
    "name": "原木多用边桌",
    "category": "桌几",
    "typeName": "边桌",
    "storeName": "栖木生活家居店",
    "subtitle": "一张身兼两职的桌子",
    "price": 199,
    "tags": [
      "桌几",
      "3D",
      "包邮",
      "98%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/00643997-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00643997-1.webp",
      "/assets/products/ikea/00643997-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "53x50 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 桌几系列",
      "articleCode": "006.439.97",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "含把手高度",
          "value": "63 厘米"
        },
        {
          "label": "长度",
          "value": "53 厘米"
        },
        {
          "label": "宽度",
          "value": "50 厘米"
        },
        {
          "label": "高度",
          "value": "63 厘米"
        },
        {
          "label": "家具下方自由高度",
          "value": "59 厘米"
        },
        {
          "label": "最大可承重",
          "value": "15 公斤"
        },
        {
          "label": "每块搁板最大可承重",
          "value": "2 公斤"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "4 厘米"
        },
        {
          "label": "长度",
          "value": "67 厘米"
        },
        {
          "label": "净重",
          "value": "4.89 公斤"
        },
        {
          "label": "容量",
          "value": "11.9 公升"
        },
        {
          "label": "重量",
          "value": "5.44 公斤"
        },
        {
          "label": "宽度",
          "value": "42 厘米"
        }
      ],
      "materials": [
        {
          "label": "框架/ 兜",
          "value": "钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "顶部",
          "value": "刨花板, 纸制贴膜, 纸制贴膜, 塑料封边"
        },
        {
          "label": "布/ 面料",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        }
      ],
      "environmentNote": "桌面最大载重：15公斤。",
      "careInstructions": [
        "机洗温度不宜超过30°C，选择柔和洗涤模式。",
        "勿漂白",
        "勿滚筒烘干",
        "勿熨烫"
      ],
      "careNote": "请定期检查连接件是否紧固，移动时请抬起而非拖拽。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-60449266",
    "name": "暖米竹制餐桌",
    "category": "桌几",
    "typeName": "餐桌",
    "storeName": "原木森活家居馆",
    "subtitle": "采用天然竹子制成，质量轻巧，百搭耐用，营造出…",
    "price": 1999,
    "tags": [
      "桌几",
      "3D",
      "包邮",
      "96%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/60449266-1.webp",
    "galleryImages": [
      "/assets/products/ikea/60449266-1.webp",
      "/assets/products/ikea/60449266-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "180x90 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 桌几系列",
      "articleCode": "604.492.66",
      "designer": "Francis Cayouette",
      "dimensions": [
        {
          "label": "长度",
          "value": "180 厘米"
        },
        {
          "label": "宽度",
          "value": "90 厘米"
        },
        {
          "label": "高度",
          "value": "75 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "8 厘米"
        },
        {
          "label": "长度",
          "value": "182 厘米"
        },
        {
          "label": "净重",
          "value": "32.14 公斤"
        },
        {
          "label": "容量",
          "value": "128.0 公升"
        },
        {
          "label": "重量",
          "value": "35.90 公斤"
        },
        {
          "label": "宽度",
          "value": "94 厘米"
        }
      ],
      "materials": [
        {
          "label": "桌面",
          "value": "刨花板, 竹贴面, 涂丙烯酸清漆"
        },
        {
          "label": "底架/ 支腿",
          "value": "竹, 粘着剂, 涂丙烯酸清漆"
        }
      ],
      "environmentNote": "竹子是一种天然纤维，可能会随着时间流逝而变色。 可坐4至6人。 仅限在室内使用。 这款桌子专为家用设计，满足如下标准的耐用性和稳定性要求：EN 12521和EN 1730。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请定期检查连接件是否紧固，移动时请抬起而非拖拽。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-50622756",
    "name": "橡木岩板餐桌",
    "category": "桌几",
    "typeName": "餐桌",
    "storeName": "几间北欧家居店",
    "subtitle": "这款现代风格的餐桌功能实用、易于清洁，具有很…",
    "price": 1499,
    "tags": [
      "桌几",
      "3D",
      "包邮",
      "98%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/50622756-1.webp",
    "galleryImages": [
      "/assets/products/ikea/50622756-1.webp",
      "/assets/products/ikea/50622756-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "140x80 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 桌几系列",
      "articleCode": "506.227.56",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "高度",
          "value": "74 厘米"
        },
        {
          "label": "长度",
          "value": "140 厘米"
        },
        {
          "label": "宽度",
          "value": "80 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "7 厘米"
        },
        {
          "label": "长度",
          "value": "156 厘米"
        },
        {
          "label": "净重",
          "value": "30.88 公斤"
        },
        {
          "label": "容量",
          "value": "103.5 公升"
        },
        {
          "label": "重量",
          "value": "36.25 公斤"
        },
        {
          "label": "宽度",
          "value": "95 厘米"
        }
      ],
      "materials": [
        {
          "label": "桌面",
          "value": "高压陶瓷板"
        },
        {
          "label": "支撑杆",
          "value": "纤维板"
        },
        {
          "label": "挂杆",
          "value": "实心松木, 粘着剂, 实心橡木, 涂丙烯酸清漆"
        },
        {
          "label": "桌腿",
          "value": "实心橡木, 涂丙烯酸清漆"
        }
      ],
      "environmentNote": "这款桌子专为家用设计，满足如下标准的耐用性和稳定性要求：EN 12521和EN 1730。",
      "careInstructions": [
        "用湿布擦拭干净。"
      ],
      "careNote": "请定期检查连接件是否紧固，移动时请抬起而非拖拽。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-40419265",
    "name": "相思木纹餐桌",
    "category": "桌几",
    "typeName": "餐桌",
    "storeName": "慕光家居官方店",
    "subtitle": "可提升家居格调，且经久耐用",
    "price": 4499,
    "tags": [
      "桌几",
      "3D",
      "包邮",
      "96%好评",
      "近期下单120+"
    ],
    "imageUrl": "/assets/products/ikea/40419265-1.webp",
    "galleryImages": [
      "/assets/products/ikea/40419265-1.webp",
      "/assets/products/ikea/40419265-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "褐色",
        "primaryHex": "#814820",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "黑色",
        "primaryHex": "#000000",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "235x100 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 桌几系列",
      "articleCode": "404.192.65",
      "designer": "Marcus Arvonen",
      "dimensions": [
        {
          "label": "长度",
          "value": "235 厘米"
        },
        {
          "label": "宽度",
          "value": "100 厘米"
        },
        {
          "label": "高度",
          "value": "74 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "5 厘米"
        },
        {
          "label": "长度",
          "value": "239 厘米"
        },
        {
          "label": "净重",
          "value": "27.61 公斤"
        },
        {
          "label": "容量",
          "value": "60.7 公升"
        },
        {
          "label": "重量",
          "value": "29.55 公斤"
        },
        {
          "label": "宽度",
          "value": "53 厘米"
        }
      ],
      "materials": [
        {
          "label": "桌面",
          "value": "实心相思木, 丙烯酸清漆, 清漆"
        },
        {
          "label": "桌腿/ 杆条",
          "value": "实心相思木, 丙烯酸漆"
        },
        {
          "label": "托架",
          "value": "钢, 镀锌"
        }
      ],
      "environmentNote": "仅限在室内使用。 可坐6至8人。 为防止刮擦表面，可搭配（需另购）。 相思木具有独特纹理和丰富的褐色调，并会随时间推移，愈显深邃色泽。 桌子已经过测试，适合一般的非家用场合，并符合如下标准的安全性、耐用性和稳定性要求：EN 15372和ANSI/BIFMA X:5.5。",
      "careInstructions": [
        "用湿布擦净",
        "再用干净的抹布擦干。",
        "轻度污迹可用海绵块沾水擦洗，或使用中性肥皂。",
        "为实现最佳品质效果，请根据实际需要，重新拧紧螺丝。"
      ],
      "careNote": "请定期检查连接件是否紧固，移动时请抬起而非拖拽。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-80217798",
    "name": "曜黑折叠餐椅",
    "category": "座椅",
    "typeName": "折叠椅",
    "storeName": "栖木生活家居店",
    "subtitle": "一把椅子蕴含多少亮点？这一款，就值得你多看几…",
    "price": 69.99,
    "tags": [
      "座椅",
      "3D",
      "包邮",
      "96%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/80217798-1.webp",
    "galleryImages": [
      "/assets/products/ikea/80217798-1.webp",
      "/assets/products/ikea/80217798-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "黑色",
        "primaryHex": "#000000",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "餐椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 座椅系列",
      "articleCode": "802.177.98",
      "designer": "K Hagberg/M Hagberg",
      "dimensions": [
        {
          "label": "经检测，符合",
          "value": "100 公斤"
        },
        {
          "label": "宽度",
          "value": "41 厘米"
        },
        {
          "label": "深度",
          "value": "45 厘米"
        },
        {
          "label": "高度",
          "value": "78 厘米"
        },
        {
          "label": "座宽",
          "value": "37 厘米"
        },
        {
          "label": "座深",
          "value": "34 厘米"
        },
        {
          "label": "座高",
          "value": "45 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "7 厘米"
        },
        {
          "label": "长度",
          "value": "90 厘米"
        },
        {
          "label": "净重",
          "value": "2.14 公斤"
        },
        {
          "label": "容量",
          "value": "26.5 公升"
        },
        {
          "label": "重量",
          "value": "2.17 公斤"
        },
        {
          "label": "宽度",
          "value": "42 厘米"
        }
      ],
      "materials": [
        {
          "label": "框架",
          "value": "镀锌钢"
        },
        {
          "label": "座和靠背",
          "value": "聚丙烯塑料"
        }
      ],
      "environmentNote": "这款座椅家具已经过测试，适合居家使用，同时满足如下标准的安全性和耐用性要求：EN 12520和EN 1022。 此座椅家具经过测试，符合相关的强度和耐用性标准。 这些测试根据体重不超过100公斤的人员对该产品的典型使用情况进行模拟评估。 仅限在室内使用。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请定期检查连接件是否紧固，避免长时间暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-90637242",
    "name": "白座木架餐椅",
    "category": "座椅",
    "typeName": "椅子",
    "storeName": "原木森活家居馆",
    "subtitle": "白色模压椅座置于浅棕色木质底架之上",
    "price": 399,
    "tags": [
      "座椅",
      "3D",
      "包邮",
      "96%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/90637242-1.webp",
    "galleryImages": [
      "/assets/products/ikea/90637242-1.webp",
      "/assets/products/ikea/90637242-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "褐色",
        "primaryHex": "#814820",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "餐椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 座椅系列",
      "articleCode": "906.372.42",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "宽度",
          "value": "54 厘米"
        },
        {
          "label": "深度",
          "value": "48 厘米"
        },
        {
          "label": "高度",
          "value": "79 厘米"
        },
        {
          "label": "座宽",
          "value": "48 厘米"
        },
        {
          "label": "座深",
          "value": "42 厘米"
        },
        {
          "label": "座高",
          "value": "45 厘米"
        },
        {
          "label": "经检测，符合",
          "value": "110 公斤"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "41 厘米"
        },
        {
          "label": "长度",
          "value": "56 厘米"
        },
        {
          "label": "净重",
          "value": "3.73 公斤"
        },
        {
          "label": "容量",
          "value": "108.9 公升"
        },
        {
          "label": "重量",
          "value": "3.89 公斤"
        },
        {
          "label": "宽度",
          "value": "48 厘米"
        }
      ],
      "materials": [
        {
          "label": "座托",
          "value": "聚丙烯塑料"
        },
        {
          "label": "支腿",
          "value": "实心桉木, 丙烯酸着色漆"
        }
      ],
      "environmentNote": "这款座椅家具已经过测试，适合居家使用，同时满足如下标准的安全性和耐用性要求：EN 12520和EN 1022。 这款座椅类家具经过测试，符合相关强度和耐用性方面的标准。这些测试是根据体重不超过110公斤的人员对该产品的典型使用情况进行评估的。 室内室外皆可使用。 保护你的户外家具在不用时免受雨水、阳光、污垢、灰尘、花粉…",
      "careInstructions": [
        "用湿布擦净",
        "再用干净的抹布擦干。",
        "延长木质户外家具使用寿命的最佳方式是定期清洁家具，避免在毫无保护的情况下将其放置于户外。",
        "清洁：使用温和的皂液。用干净的干抹布擦干。"
      ],
      "careNote": "请定期检查连接件是否紧固，避免长时间暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-80400754",
    "name": "米白桦木餐椅",
    "category": "座椅",
    "typeName": "椅子",
    "storeName": "几间北欧家居店",
    "subtitle": "木材上清晰可见的纹理为椅子坚固的结构增添了柔…",
    "price": 699,
    "tags": [
      "座椅",
      "3D",
      "包邮",
      "98%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/80400754-1.webp",
    "galleryImages": [
      "/assets/products/ikea/80400754-1.webp",
      "/assets/products/ikea/80400754-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "餐椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 座椅系列",
      "articleCode": "804.007.54",
      "designer": "Maja Ganszyniec",
      "dimensions": [
        {
          "label": "经检测，符合",
          "value": "110 公斤"
        },
        {
          "label": "宽度",
          "value": "46 厘米"
        },
        {
          "label": "深度",
          "value": "49 厘米"
        },
        {
          "label": "高度",
          "value": "79 厘米"
        },
        {
          "label": "座宽",
          "value": "41 厘米"
        },
        {
          "label": "座深",
          "value": "41 厘米"
        },
        {
          "label": "座高",
          "value": "45 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "10 厘米"
        },
        {
          "label": "长度",
          "value": "80 厘米"
        },
        {
          "label": "净重",
          "value": "5.50 公斤"
        },
        {
          "label": "容量",
          "value": "41.3 公升"
        },
        {
          "label": "重量",
          "value": "6.36 公斤"
        },
        {
          "label": "宽度",
          "value": "54 厘米"
        }
      ],
      "materials": [
        {
          "label": "侧面框架/ 支撑杆",
          "value": "实心桦木, 着色清漆"
        },
        {
          "label": "座/ 靠背",
          "value": "胶合木料贴面, 桦木贴面, 着色清漆"
        }
      ],
      "environmentNote": "如果所在社区允许，此产品可进行回收利用或用于能源回收。 这款座椅已通过测试，适合公共用途，同时满足如下标准中对于安全性、耐用性和稳定性要求：EN 16139-Level 1和ANSI/BIFMA x5.4。 这款座椅类家具经过测试，符合相关强度和耐用性方面的标准。这些测试是根据体重不超过110公斤的人员对该产品的典型使…",
      "careInstructions": [
        "请用中性皂液擦拭",
        "再用干净的抹布擦干。",
        "为提高稳定性，请在组装两周后以及有必要时重新紧固螺丝。"
      ],
      "careNote": "请定期检查连接件是否紧固，避免长时间暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20607007",
    "name": "纺锤靠背餐椅",
    "category": "座椅",
    "typeName": "椅子",
    "storeName": "慕光家居官方店",
    "subtitle": "这款纺锤形椅子在北欧设计传统的基础上进行创新…",
    "price": 499,
    "tags": [
      "座椅",
      "3D",
      "包邮",
      "100%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/20607007-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20607007-1.webp",
      "/assets/products/ikea/20607007-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "餐椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 座椅系列",
      "articleCode": "206.070.07",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "深度",
          "value": "51 厘米"
        },
        {
          "label": "高度",
          "value": "86 厘米"
        },
        {
          "label": "座深",
          "value": "36 厘米"
        },
        {
          "label": "座高",
          "value": "45 厘米"
        },
        {
          "label": "座宽",
          "value": "40 厘米"
        },
        {
          "label": "经检测，符合",
          "value": "110 公斤"
        },
        {
          "label": "宽度",
          "value": "40 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "48 厘米"
        },
        {
          "label": "长度",
          "value": "52 厘米"
        },
        {
          "label": "净重",
          "value": "4.01 公斤"
        },
        {
          "label": "容量",
          "value": "116.2 公升"
        },
        {
          "label": "重量",
          "value": "5.05 公斤"
        },
        {
          "label": "宽度",
          "value": "48 厘米"
        }
      ],
      "materials": [
        {
          "label": "靠背/ 轴",
          "value": "实心桦木, 粘着剂, 丙烯酸清漆"
        },
        {
          "label": "座",
          "value": "胶合木料贴面, 胶合板, 桦木贴面, 丙烯酸清漆"
        },
        {
          "label": "腿框",
          "value": "实心桦木, 桦木胶合板, 粘着剂, 丙烯酸清漆"
        }
      ],
      "environmentNote": "仅限在室内使用。 这款座椅已通过测试，适合公共用途，同时满足如下标准的安全性、耐用性和稳定性要求：EN 16139-Level 1。",
      "careInstructions": [
        "请用中性皂液擦拭",
        "再用干净的抹布擦干。",
        "为提高稳定性，请在组装两周后以及有必要时重新紧固螺丝。"
      ],
      "careNote": "请定期检查连接件是否紧固，避免长时间暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-40359997",
    "name": "一体成型餐椅",
    "category": "座椅",
    "typeName": "椅子",
    "storeName": "栖木生活家居店",
    "subtitle": "这款椅子的模压外壳能带给你舒适、柔韧的体验",
    "price": 599,
    "tags": [
      "座椅",
      "3D",
      "包邮",
      "98%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/40359997-1.webp",
    "galleryImages": [
      "/assets/products/ikea/40359997-1.webp",
      "/assets/products/ikea/40359997-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "餐椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 座椅系列",
      "articleCode": "403.599.97",
      "designer": "J Löfgren/J Pettersson",
      "dimensions": [
        {
          "label": "经检测，符合",
          "value": "110 公斤"
        },
        {
          "label": "宽度",
          "value": "45 厘米"
        },
        {
          "label": "深度",
          "value": "51 厘米"
        },
        {
          "label": "高度",
          "value": "81 厘米"
        },
        {
          "label": "座宽",
          "value": "45 厘米"
        },
        {
          "label": "座深",
          "value": "41 厘米"
        },
        {
          "label": "座高",
          "value": "43 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "49 厘米"
        },
        {
          "label": "长度",
          "value": "55 厘米"
        },
        {
          "label": "净重",
          "value": "5.18 公斤"
        },
        {
          "label": "容量",
          "value": "132.0 公升"
        },
        {
          "label": "重量",
          "value": "6.56 公斤"
        },
        {
          "label": "宽度",
          "value": "50 厘米"
        }
      ],
      "materials": [
        {
          "label": "座托/ 腿框",
          "value": "木材塑料合成物"
        },
        {
          "label": "把手",
          "value": "聚丙烯塑料"
        },
        {
          "label": "脚",
          "value": "热塑性弹性体"
        }
      ],
      "environmentNote": "这款座椅家具已经过测试，适合居家使用，同时满足如下标准的安全性和耐用性要求：EN 12520和EN 1022。 这款座椅类家具经过测试，符合相关强度和耐用性方面的标准。这些测试是根据体重不超过110公斤的人员对该产品的典型使用情况进行评估的。 仅限在室内使用。",
      "careInstructions": [
        "请用中性皂液擦拭",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请定期检查连接件是否紧固，避免长时间暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20419983",
    "name": "真皮工学办公椅",
    "category": "座椅",
    "typeName": "办公椅",
    "storeName": "原木森活家居馆",
    "subtitle": "这款符合人体工程学的办公椅具有多项功能，可提…",
    "price": 1499,
    "tags": [
      "座椅",
      "3D",
      "包邮",
      "100%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/20419983-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20419983-1.webp",
      "/assets/products/ikea/20419983-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "褐色",
        "primaryHex": "#814820",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "办公椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 座椅系列",
      "articleCode": "204.199.83",
      "designer": "Francis Cayouette",
      "dimensions": [
        {
          "label": "经检测，符合",
          "value": "110 公斤"
        },
        {
          "label": "宽度",
          "value": "64 厘米"
        },
        {
          "label": "深度",
          "value": "64 厘米"
        },
        {
          "label": "最大高度",
          "value": "95 厘米"
        },
        {
          "label": "座宽",
          "value": "51 厘米"
        },
        {
          "label": "座深",
          "value": "42 厘米"
        },
        {
          "label": "最大座高",
          "value": "56 厘米"
        },
        {
          "label": "最小座高",
          "value": "45 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "36 厘米"
        },
        {
          "label": "长度",
          "value": "59 厘米"
        },
        {
          "label": "净重",
          "value": "18.23 公斤"
        },
        {
          "label": "容量",
          "value": "105.8 公升"
        },
        {
          "label": "重量",
          "value": "20.80 公斤"
        },
        {
          "label": "宽度",
          "value": "50 厘米"
        }
      ],
      "materials": [
        {
          "label": "背面框架/ 调节杆",
          "value": "钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "靠垫/ 充芯/ 扶手垫",
          "value": "聚氨酯海绵"
        },
        {
          "label": "皮料",
          "value": "整块染色头层牛皮，皮面经压花，着色等多种处理"
        },
        {
          "label": "盖片",
          "value": "聚丙烯塑料"
        },
        {
          "label": "弹簧",
          "value": "钢"
        }
      ],
      "environmentNote": "可调节座高。 可调节座深。 可调节腰撑。 自动倾斜紧度。 同步倾斜装置。 腰撑。 该椅子已经通过办公场合使用测试，符合以下标准规定的耐用性和稳定性要求：EN 1335。",
      "careInstructions": [
        "请用中性皂液擦拭",
        "再用干净的抹布擦干。",
        "可用抹布或吸尘器的软毛刷清洁。",
        "避免阳光直射，以防干裂。"
      ],
      "careNote": "请定期检查连接件是否紧固，避免长时间暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00588793",
    "name": "透气网布办公椅",
    "category": "座椅",
    "typeName": "办公椅",
    "storeName": "几间北欧家居店",
    "subtitle": "这款符合人体工程学的办公椅具有手动调节倾斜张…",
    "price": 1299,
    "tags": [
      "座椅",
      "3D",
      "包邮",
      "98%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/00588793-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00588793-1.webp",
      "/assets/products/ikea/00588793-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "大"
    ],
    "specs": {
      "seriesCode": "生活美学 · 座椅系列",
      "articleCode": "005.887.93",
      "designer": "Henrik Preutz",
      "dimensions": [
        {
          "label": "经检测，符合",
          "value": "110 公斤"
        },
        {
          "label": "宽度",
          "value": "70 厘米"
        },
        {
          "label": "深度",
          "value": "70 厘米"
        },
        {
          "label": "最小高度",
          "value": "129 厘米"
        },
        {
          "label": "最大高度",
          "value": "140 厘米"
        },
        {
          "label": "座宽",
          "value": "57 厘米"
        },
        {
          "label": "座深",
          "value": "49 厘米"
        },
        {
          "label": "最小座高",
          "value": "47 厘米"
        },
        {
          "label": "最大座高",
          "value": "58 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "23 厘米"
        },
        {
          "label": "长度",
          "value": "99 厘米"
        },
        {
          "label": "净重",
          "value": "20.13 公斤"
        },
        {
          "label": "容量",
          "value": "148.0 公升"
        },
        {
          "label": "重量",
          "value": "23.40 公斤"
        },
        {
          "label": "宽度",
          "value": "65 厘米"
        }
      ],
      "materials": [
        {
          "label": "后背面料",
          "value": "100 %聚酯纤维"
        },
        {
          "label": "面料",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        },
        {
          "label": "靠背框架/ 扶手框架",
          "value": "钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "扶手垫",
          "value": "聚丙烯塑料, 合成橡胶"
        },
        {
          "label": "海绵材料",
          "value": "聚氨酯海绵35公斤/立方米"
        },
        {
          "label": "座框架",
          "value": "胶合木料贴面"
        },
        {
          "label": "星形底架",
          "value": "铝"
        }
      ],
      "environmentNote": "这款椅子已经过开发和测试，符合以下标准规定的耐用性和稳定性要求：EN 1335和ANSI/BIFMA X5.1。 该椅子已经通过办公场合使用测试，符合以下标准规定的耐用性和稳定性要求：EN 1335。 可搭配卡伦地板护垫使用。 可调节座高。 手动倾斜紧度。 倾斜装置。 同步倾斜装置。 倾斜锁定。 腰撑。",
      "careInstructions": [
        "轻微的污渍可使用纺织品清洁剂或使用蘸上水或中性皂液的海绵清洗。",
        "请用中性皂液擦拭",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请定期检查连接件是否紧固，避免长时间暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-30662258",
    "name": "黑色皮质办公椅",
    "category": "座椅",
    "typeName": "办公椅",
    "storeName": "慕光家居官方店",
    "subtitle": "坐感舒适，易于移动",
    "price": 899,
    "tags": [
      "座椅",
      "3D",
      "包邮",
      "99%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/30662258-1.webp",
    "galleryImages": [
      "/assets/products/ikea/30662258-1.webp",
      "/assets/products/ikea/30662258-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "黑色",
        "primaryHex": "#000000",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "办公椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 座椅系列",
      "articleCode": "306.622.58",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "深度",
          "value": "70 厘米"
        },
        {
          "label": "最大高度",
          "value": "114 厘米"
        },
        {
          "label": "最大座高",
          "value": "61 厘米"
        },
        {
          "label": "最小座高",
          "value": "48 厘米"
        },
        {
          "label": "座深",
          "value": "46 厘米"
        },
        {
          "label": "座宽",
          "value": "50 厘米"
        },
        {
          "label": "经检测，符合",
          "value": "110 公斤"
        },
        {
          "label": "宽度",
          "value": "70 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "27 厘米"
        },
        {
          "label": "长度",
          "value": "64 厘米"
        },
        {
          "label": "净重",
          "value": "15.69 公斤"
        },
        {
          "label": "容量",
          "value": "91.6 公升"
        },
        {
          "label": "重量",
          "value": "18.10 公斤"
        },
        {
          "label": "宽度",
          "value": "54 厘米"
        }
      ],
      "materials": [
        {
          "label": "人造革部分",
          "value": "100%聚氨酯, 75%聚酯纤维, 25%棉"
        },
        {
          "label": "皮料",
          "value": "整块染色头层牛皮，皮面经压花，着色等多种处理"
        },
        {
          "label": "背面框架/ 轮毂",
          "value": "钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "靠背填料",
          "value": "聚氨酯海绵20公斤/立方米, 聚氨酯海绵25公斤/立方米"
        },
        {
          "label": "填料",
          "value": "100%聚酯纤维（至少70%再生材料）"
        },
        {
          "label": "椅框",
          "value": "胶合木料贴面"
        },
        {
          "label": "座填料",
          "value": "聚氨酯海绵20公斤/立方米, 聚氨酯海绵35公斤/立方米, 高弹聚氨酯海绵 35公斤/立方米"
        },
        {
          "label": "连接器/ 端盖",
          "value": "强化聚酰胺塑料"
        }
      ],
      "environmentNote": "该椅子已经通过办公场合使用测试，符合以下标准规定的耐用性和稳定性要求：EN 1335。 可调节座高。 可调节座深。 倾斜锁定。 同步倾斜装置。 自动倾斜紧度。 倾斜装置。",
      "careInstructions": [
        "可用抹布或吸尘器的软毛刷清洁。",
        "避免阳光直射，以防干裂。",
        "请用中性皂液擦拭",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请定期检查连接件是否紧固，避免长时间暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-50492203",
    "name": "米黄布艺办公椅",
    "category": "座椅",
    "typeName": "办公椅",
    "storeName": "栖木生活家居店",
    "subtitle": "这款符合人体工程学的办公椅可提供舒适坐感，助…",
    "price": 399,
    "tags": [
      "座椅",
      "3D",
      "包邮",
      "99%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/50492203-1.webp",
    "galleryImages": [
      "/assets/products/ikea/50492203-1.webp",
      "/assets/products/ikea/50492203-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "办公椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 座椅系列",
      "articleCode": "504.922.03",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "经检测，符合",
          "value": "110 公斤"
        },
        {
          "label": "深度",
          "value": "71 厘米"
        },
        {
          "label": "最大高度",
          "value": "114 厘米"
        },
        {
          "label": "最大座高",
          "value": "58 厘米"
        },
        {
          "label": "最小座高",
          "value": "45 厘米"
        },
        {
          "label": "座深",
          "value": "49 厘米"
        },
        {
          "label": "座宽",
          "value": "46 厘米"
        },
        {
          "label": "宽度",
          "value": "71 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "16 厘米"
        },
        {
          "label": "长度",
          "value": "76 厘米"
        },
        {
          "label": "净重",
          "value": "12.36 公斤"
        },
        {
          "label": "容量",
          "value": "58.6 公升"
        },
        {
          "label": "重量",
          "value": "14.21 公斤"
        },
        {
          "label": "宽度",
          "value": "49 厘米"
        }
      ],
      "materials": [
        {
          "label": "靠背框架/ 固定板/ 支腿/ 靠背框架/ 固定板/ 支腿",
          "value": "钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "网/ 网",
          "value": "100 %聚酯纤维"
        },
        {
          "label": "椅框/ 椅框",
          "value": "胶合木料贴面"
        },
        {
          "label": "舒适填料/ 舒适填料",
          "value": "聚氨酯海绵"
        },
        {
          "label": "面料",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        }
      ],
      "environmentNote": "该椅子已经通过办公场合使用测试，符合以下标准规定的耐用性和稳定性要求：EN 1335。 可搭配卡伦地板护垫使用。 可调节座高。 自动倾斜紧度。 倾斜装置。 同步倾斜装置。 倾斜锁定。 腰撑。 可拆卸清洗的垫套。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选标准洗涤程序。",
        "勿漂白",
        "勿滚筒烘干",
        "可熨烫，温度不超过150°C。"
      ],
      "careNote": "请定期检查连接件是否紧固，避免长时间暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-80494540",
    "name": "黑色扶手办公椅",
    "category": "座椅",
    "typeName": "带扶手办公椅",
    "storeName": "原木森活家居馆",
    "subtitle": "这款符合人体工程学的办公椅具有多项功能，可提…",
    "price": 1499,
    "tags": [
      "座椅",
      "3D",
      "包邮",
      "97%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/80494540-1.webp",
    "galleryImages": [
      "/assets/products/ikea/80494540-1.webp",
      "/assets/products/ikea/80494540-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "黑色",
        "primaryHex": "#000000",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "办公椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 座椅系列",
      "articleCode": "804.945.40",
      "designer": "Eva Lilja Löwenhielm",
      "dimensions": [
        {
          "label": "经检测，符合",
          "value": "110 公斤"
        },
        {
          "label": "宽度",
          "value": "68 厘米"
        },
        {
          "label": "深度",
          "value": "68 厘米"
        },
        {
          "label": "最大高度",
          "value": "140 厘米"
        },
        {
          "label": "座宽",
          "value": "52 厘米"
        },
        {
          "label": "座深",
          "value": "46 厘米"
        },
        {
          "label": "最大座高",
          "value": "56 厘米"
        },
        {
          "label": "最小座高",
          "value": "45 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "23 厘米"
        },
        {
          "label": "长度",
          "value": "97 厘米"
        },
        {
          "label": "净重",
          "value": "17.36 公斤"
        },
        {
          "label": "容量",
          "value": "128.8 公升"
        },
        {
          "label": "重量",
          "value": "20.70 公斤"
        },
        {
          "label": "宽度",
          "value": "59 厘米"
        }
      ],
      "materials": [
        {
          "label": "扶手垫",
          "value": "合成橡胶"
        },
        {
          "label": "扶手固定件/ 扶手内侧/ 内框架/ 扶手框架/ 按钮/ 安装板",
          "value": "强化聚酰胺塑料"
        },
        {
          "label": "弹簧",
          "value": "钢"
        },
        {
          "label": "后背面料",
          "value": "100 %聚酯纤维"
        },
        {
          "label": "皮料",
          "value": "整块染色头层牛皮，皮面经压花，着色等多种处理"
        },
        {
          "label": "靠背框架/ 背条",
          "value": "钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "座框架",
          "value": "胶合木料贴面"
        },
        {
          "label": "座填料",
          "value": "高弹聚氨脂海绵60公斤/立方米。"
        },
        {
          "label": "头枕",
          "value": "聚氨酯海绵35公斤/立方米, 强化聚酰胺塑料"
        },
        {
          "label": "星形底架",
          "value": "铝, 环氧/聚酯粉末涂层"
        },
        {
          "label": "面料",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        }
      ],
      "environmentNote": "可搭配卡伦地板护垫使用。 可调节座高。 可调节座深。 可调节腰撑。 倾斜装置。 自动倾斜紧度。 同步倾斜装置。 倾斜锁定。 2D可调式扶手。 该椅子已经通过办公场合使用测试，符合以下标准规定的耐用性和稳定性要求：EN 1335。",
      "careInstructions": [
        "吸尘清洁。",
        "用软布蘸水擦拭干净。"
      ],
      "careNote": "请定期检查连接件是否紧固，避免长时间暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00618511",
    "name": "森绿三人沙发",
    "category": "沙发",
    "typeName": "三人沙发",
    "storeName": "几间北欧家居店",
    "subtitle": "沙发是一款适合现代家居的传统沙发，采用圆润造…",
    "price": 1499,
    "tags": [
      "沙发",
      "3D",
      "包邮",
      "97%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/00618511-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00618511-1.webp",
      "/assets/products/ikea/00618511-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "绿色",
        "primaryHex": "#3B7D22",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "三人沙发 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 沙发系列",
      "articleCode": "006.185.11",
      "designer": "S Fager/E Hallström",
      "dimensions": [
        {
          "label": "扶手高度",
          "value": "41 厘米"
        },
        {
          "label": "扶手宽度",
          "value": "79 厘米"
        },
        {
          "label": "深度",
          "value": "83 厘米"
        },
        {
          "label": "家具下方自由高度",
          "value": "15 厘米"
        },
        {
          "label": "靠背高度",
          "value": "70 厘米"
        },
        {
          "label": "含靠垫高度",
          "value": "78 厘米"
        },
        {
          "label": "座深",
          "value": "48 厘米"
        },
        {
          "label": "座高",
          "value": "42 厘米"
        },
        {
          "label": "座宽",
          "value": "160 厘米"
        },
        {
          "label": "宽度",
          "value": "182 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "38 厘米"
        },
        {
          "label": "长度",
          "value": "173 厘米"
        },
        {
          "label": "净重",
          "value": "40.05 公斤"
        },
        {
          "label": "容量",
          "value": "439.8 公升"
        },
        {
          "label": "重量",
          "value": "45.00 公斤"
        },
        {
          "label": "宽度",
          "value": "67 厘米"
        }
      ],
      "materials": [
        {
          "label": "夹子/ 支腿",
          "value": "聚丙烯塑料"
        },
        {
          "label": "面料/ 后背面料",
          "value": "100 %聚酯纤维（100%再生材料）"
        },
        {
          "label": "框架",
          "value": "复合木板, 胶合板, 刨花板, 纤维板, 实木, 聚氨酯海绵30公斤/立方米"
        },
        {
          "label": "横杆",
          "value": "钢"
        },
        {
          "label": "靠背垫",
          "value": "30% 切块聚氨酯海绵/70%聚酯纤维"
        },
        {
          "label": "后背面料",
          "value": "100%聚丙烯纤维"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "不能水洗",
        "勿漂白",
        "勿滚筒烘干",
        "勿熨烫"
      ],
      "careNote": "布艺可拆洗部分请按标签清洗，避免尖锐物品刮擦。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-90618516",
    "name": "米灰三人沙发",
    "category": "沙发",
    "typeName": "三人沙发",
    "storeName": "慕光家居官方店",
    "subtitle": "这款沙发线条流畅、造型纤细，细节考究，兼具舒…",
    "price": 1499,
    "tags": [
      "沙发",
      "3D",
      "包邮",
      "97%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/90618516-1.webp",
    "galleryImages": [
      "/assets/products/ikea/90618516-1.webp",
      "/assets/products/ikea/90618516-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "三人沙发 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 沙发系列",
      "articleCode": "906.185.16",
      "designer": "S Fager/E Hallström",
      "dimensions": [
        {
          "label": "扶手高度",
          "value": "47 厘米"
        },
        {
          "label": "扶手宽度",
          "value": "12 厘米"
        },
        {
          "label": "深度",
          "value": "79 厘米"
        },
        {
          "label": "家具下方自由高度",
          "value": "14 厘米"
        },
        {
          "label": "靠背高度",
          "value": "66 厘米"
        },
        {
          "label": "含靠垫高度",
          "value": "77 厘米"
        },
        {
          "label": "座深",
          "value": "52 厘米"
        },
        {
          "label": "座高",
          "value": "43 厘米"
        },
        {
          "label": "座宽",
          "value": "158 厘米"
        },
        {
          "label": "宽度",
          "value": "187 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "31 厘米"
        },
        {
          "label": "长度",
          "value": "170 厘米"
        },
        {
          "label": "净重",
          "value": "37.55 公斤"
        },
        {
          "label": "容量",
          "value": "347.8 公升"
        },
        {
          "label": "重量",
          "value": "44.98 公斤"
        },
        {
          "label": "宽度",
          "value": "66 厘米"
        }
      ],
      "materials": [
        {
          "label": "夹子",
          "value": "聚丙烯塑料"
        },
        {
          "label": "绳",
          "value": "100%聚酯纤维"
        },
        {
          "label": "面料",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        },
        {
          "label": "框架",
          "value": "复合木板, 胶合板, 刨花板, 纤维板, 实木, 聚氨酯海绵30公斤/立方米"
        },
        {
          "label": "横杆",
          "value": "钢"
        },
        {
          "label": "靠背垫",
          "value": "聚氨酯海绵24公斤/立方米"
        },
        {
          "label": "后背面料",
          "value": "100%聚丙烯纤维"
        },
        {
          "label": "支腿",
          "value": "聚酰胺塑料"
        },
        {
          "label": "后背面料",
          "value": "100 %聚酯纤维（100%再生材料）"
        }
      ],
      "environmentNote": "这款座椅类家具经过测试，符合相关强度和耐用性方面的标准。这些测试是根据体重不超过110公斤的人员对该产品的典型使用情况进行评估的。 这款框架罩的抗磨擦性能已经过50,000次测试。能够经受住15,000次以上测试的家具即适合家中日常使用。能够经受住30,000次以上测试，则意味着产品具有优良的抗摩擦性能。 这款框架罩的…",
      "careInstructions": [
        "不能水洗",
        "勿漂白",
        "勿滚筒烘干",
        "勿熨烫"
      ],
      "careNote": "布艺可拆洗部分请按标签清洗，避免尖锐物品刮擦。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-50625222",
    "name": "高靠背三人沙发",
    "category": "沙发",
    "typeName": "三人沙发",
    "storeName": "栖木生活家居店",
    "subtitle": "这款高靠背沙发的固定式沙发套以耐用、透气的科…",
    "price": 3999,
    "tags": [
      "沙发",
      "3D",
      "包邮",
      "98%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/50625222-1.webp",
    "galleryImages": [
      "/assets/products/ikea/50625222-1.webp",
      "/assets/products/ikea/50625222-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "三人沙发 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 沙发系列",
      "articleCode": "506.252.22",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "扶手高度",
          "value": "63 厘米"
        },
        {
          "label": "扶手宽度",
          "value": "18 厘米"
        },
        {
          "label": "深度",
          "value": "95 厘米"
        },
        {
          "label": "家具下方自由高度",
          "value": "12 厘米"
        },
        {
          "label": "高度",
          "value": "75 厘米"
        },
        {
          "label": "靠背高度",
          "value": "40 厘米"
        },
        {
          "label": "含靠垫高度",
          "value": "60 厘米"
        },
        {
          "label": "座深",
          "value": "54 厘米"
        },
        {
          "label": "座高",
          "value": "40 厘米"
        },
        {
          "label": "座宽",
          "value": "210 厘米"
        },
        {
          "label": "宽度",
          "value": "246 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "36 厘米"
        },
        {
          "label": "长度",
          "value": "215 厘米"
        },
        {
          "label": "净重",
          "value": "28.40 公斤"
        },
        {
          "label": "容量",
          "value": "596.0 公升"
        },
        {
          "label": "重量",
          "value": "33.50 公斤"
        },
        {
          "label": "宽度",
          "value": "77 厘米"
        }
      ],
      "materials": [
        {
          "label": "框架",
          "value": "100%聚丙烯纤维, 100%聚酯纤维（至少70%再生材料）, 刨花板, 实木, 聚氨酯海绵20公斤/立方米, 胶合板, 复合木板, 纸板（100%回收材料）, 纤维板"
        },
        {
          "label": "腰枕/ 座垫",
          "value": "100%聚酯纤维（至少70%再生材料）, 100%聚丙烯纤维, 高弹聚氨酯海绵30公斤/立方米"
        },
        {
          "label": "靠背垫",
          "value": "100%聚酯纤维（至少70%再生材料）, 100%聚丙烯纤维, 聚氨酯海绵23公斤/立方米"
        },
        {
          "label": "松垫",
          "value": "100%聚酯——中空纤维（100%再生材料）, 100%聚丙烯纤维"
        },
        {
          "label": "扶手框架",
          "value": "100%聚酯纤维（至少70%再生材料）, 聚氨酯海绵20公斤/立方米, 聚氨酯海绵25公斤/立方米"
        },
        {
          "label": "尼龙粘带",
          "value": "100%尼龙"
        },
        {
          "label": "线",
          "value": "100 %聚酯纤维"
        },
        {
          "label": "塑料件",
          "value": "聚丙烯塑料"
        },
        {
          "label": "金属质部分",
          "value": "钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "腿",
          "value": "实木, 清漆"
        },
        {
          "label": "面料",
          "value": "100% 聚酯纤维（至少90%再生材料）, 100 % 聚氨酯"
        }
      ],
      "environmentNote": "这款框架罩的耐光性为5级（防褪色性能），等级范围为1至8级。根据行业标准，家居用品的耐光性应达到4级或更高。 这款框架罩的抗磨擦性能已经过50,000次测试。能够经受住15,000次以上测试的家具即适合家中日常使用。能够经受住30,000次以上测试，则意味着产品具有优良的抗摩擦性能。",
      "careInstructions": [
        "不能水洗",
        "勿漂白",
        "勿滚筒烘干",
        "勿熨烫"
      ],
      "careNote": "布艺可拆洗部分请按标签清洗，避免尖锐物品刮擦。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-40595937",
    "name": "烟灰三人沙发",
    "category": "沙发",
    "typeName": "三人沙发",
    "storeName": "原木森活家居馆",
    "subtitle": "购置沙发应该是件轻松的事情",
    "price": 999,
    "tags": [
      "沙发",
      "3D",
      "包邮",
      "100%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/40595937-1.webp",
    "galleryImages": [
      "/assets/products/ikea/40595937-1.webp",
      "/assets/products/ikea/40595937-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "三人沙发 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 沙发系列",
      "articleCode": "405.959.37",
      "designer": "Jonas Hultqvist",
      "dimensions": [
        {
          "label": "扶手高度",
          "value": "57 厘米"
        },
        {
          "label": "扶手宽度",
          "value": "3.5 厘米"
        },
        {
          "label": "深度",
          "value": "78 厘米"
        },
        {
          "label": "家具下方自由高度",
          "value": "23 厘米"
        },
        {
          "label": "靠背高度",
          "value": "68 厘米"
        },
        {
          "label": "座高",
          "value": "41 厘米"
        },
        {
          "label": "座宽",
          "value": "164 厘米"
        },
        {
          "label": "宽度",
          "value": "171 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "19 厘米"
        },
        {
          "label": "长度",
          "value": "174 厘米"
        },
        {
          "label": "净重",
          "value": "24.14 公斤"
        },
        {
          "label": "容量",
          "value": "208.3 公升"
        },
        {
          "label": "重量",
          "value": "27.22 公斤"
        },
        {
          "label": "宽度",
          "value": "65 厘米"
        }
      ],
      "materials": [
        {
          "label": "面料",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        },
        {
          "label": "背面框架",
          "value": "钢, 钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "椅框",
          "value": "胶合板, 复合木板, 钢, 钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "扶手",
          "value": "钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "座",
          "value": "聚氨酯海绵25公斤/立方米, 毡衬, 钢"
        },
        {
          "label": "靠垫",
          "value": "100%聚酯——中空纤维（100%再生材料）, 30% 切块聚氨酯海绵/70%聚酯纤维, 聚氨酯海绵"
        },
        {
          "label": "支腿",
          "value": "聚丙烯塑料"
        },
        {
          "label": "金属件",
          "value": "钢, 镀锌"
        }
      ],
      "environmentNote": "这款框架罩的抗磨擦性能已经过40,000次测试。能够经受住15,000及次以上测试的家具即适合家中日常使用。能够经受住30,000次以上测试，则意味着产品具有优良的抗摩擦性能。 这款框架罩的耐光性为5至6级（防褪色性能），等级范围为1至8级。根据行业标准，家居用品的耐光性应达到4级或更高。 这款座椅类家具经过测试，符合…",
      "careInstructions": [
        "吸尘清洁。",
        "用湿布擦净"
      ],
      "careNote": "布艺可拆洗部分请按标签清洗，避免尖锐物品刮擦。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10535544",
    "name": "明黄个性扶手椅",
    "category": "沙发",
    "typeName": "扶手椅",
    "storeName": "几间北欧家居店",
    "subtitle": "这款产品风格醒目，个性十足，呈现出惹人喜爱的…",
    "price": 699,
    "tags": [
      "沙发",
      "3D",
      "包邮",
      "100%好评",
      "近期下单300+"
    ],
    "imageUrl": "/assets/products/ikea/10535544-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10535544-1.webp",
      "/assets/products/ikea/10535544-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "黄色",
        "primaryHex": "#FFDB00",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "扶手椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 沙发系列",
      "articleCode": "105.355.44",
      "designer": "Ola Wihlborg",
      "dimensions": [
        {
          "label": "宽度",
          "value": "71 厘米"
        },
        {
          "label": "深度",
          "value": "66 厘米"
        },
        {
          "label": "高度",
          "value": "73 厘米"
        },
        {
          "label": "家具下方自由高度",
          "value": "19 厘米"
        },
        {
          "label": "扶手高度",
          "value": "71 厘米"
        },
        {
          "label": "座宽",
          "value": "49 厘米"
        },
        {
          "label": "座深",
          "value": "45 厘米"
        },
        {
          "label": "座高",
          "value": "44 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "40 厘米"
        },
        {
          "label": "长度",
          "value": "57 厘米"
        },
        {
          "label": "净重",
          "value": "12.14 公斤"
        },
        {
          "label": "容量",
          "value": "128.8 公升"
        },
        {
          "label": "重量",
          "value": "14.00 公斤"
        },
        {
          "label": "宽度",
          "value": "57 厘米"
        }
      ],
      "materials": [
        {
          "label": "面料",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        },
        {
          "label": "靠背/ 扶手",
          "value": "胶合木料贴面, 聚氨酯海绵25公斤/立方米, 聚氨酯海绵30公斤/立方米"
        },
        {
          "label": "座",
          "value": "胶合板, 实木, 纤维板, 高弹聚氨酯海绵 35公斤/立方米, 聚氨酯海绵30公斤/立方米, 毡衬"
        },
        {
          "label": "腿",
          "value": "钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "脚",
          "value": "聚丙烯塑料"
        },
        {
          "label": "托架",
          "value": "钢, 镀锌"
        }
      ],
      "environmentNote": "这款座椅类家具经过测试，符合相关强度和耐用性方面的标准。这些测试是根据体重不超过110公斤的人员对该产品的典型使用情况进行评估的。 这款框架罩的耐光性为6级（防褪色性能），等级范围为1至8级。根据行业标准，家居用品的耐光性应达到4级或更高。 经测试，外罩的抗磨损能力可承受50,000次循环测试。 能够经受住15,000…",
      "careInstructions": [
        "吸尘清洁。",
        "用湿布擦净"
      ],
      "careNote": "布艺可拆洗部分请按标签清洗，避免尖锐物品刮擦。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00598216",
    "name": "原木经典扶手椅",
    "category": "沙发",
    "typeName": "扶手椅",
    "storeName": "慕光家居官方店",
    "subtitle": "优雅隽永的传统家具",
    "price": 499,
    "tags": [
      "沙发",
      "3D",
      "包邮",
      "99%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/00598216-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00598216-1.webp",
      "/assets/products/ikea/00598216-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "扶手椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 沙发系列",
      "articleCode": "005.982.16",
      "designer": "Francis Cayouette",
      "dimensions": [
        {
          "label": "深度",
          "value": "66 厘米"
        },
        {
          "label": "高度",
          "value": "71 厘米"
        },
        {
          "label": "座深",
          "value": "46 厘米"
        },
        {
          "label": "座高",
          "value": "43 厘米"
        },
        {
          "label": "座宽",
          "value": "59 厘米"
        },
        {
          "label": "宽度",
          "value": "72 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "19 厘米"
        },
        {
          "label": "长度",
          "value": "75 厘米"
        },
        {
          "label": "净重",
          "value": "10.11 公斤"
        },
        {
          "label": "容量",
          "value": "98.4 公升"
        },
        {
          "label": "重量",
          "value": "11.70 公斤"
        },
        {
          "label": "宽度",
          "value": "68 厘米"
        }
      ],
      "materials": [
        {
          "label": "面料",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        },
        {
          "label": "靠背框架/ 托架/ 扶手/ 椅框/ 座位交叉杆",
          "value": "钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "靠背",
          "value": "胶合木料贴面"
        },
        {
          "label": "座",
          "value": "刨花板"
        }
      ],
      "environmentNote": "这款框架罩的耐光性为5至6级（防褪色性能），等级范围为1至8级。根据行业标准，家居用品的耐光性应达到4级或更高。 此垫套的耐磨性能经过测试，可承受55,000次循环。可承受15,000次循环以上即可用于家具，供家庭日常使用。可承受30,000次循环以上，即代表耐磨性能出色。 这款座椅类家具经过测试，符合相关强度和耐用性…",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选标准洗涤程序。",
        "单独清洗。",
        "勿漂白",
        "勿滚筒烘干"
      ],
      "careNote": "布艺可拆洗部分请按标签清洗，避免尖锐物品刮擦。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-40586099",
    "name": "木框折叠沙发床",
    "category": "沙发",
    "typeName": "单人沙发床",
    "storeName": "栖木生活家居店",
    "subtitle": "采用清晰可见的木质框架，别具特色，同时有助于…",
    "price": 1999,
    "tags": [
      "沙发",
      "3D",
      "包邮",
      "100%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/40586099-1.webp",
    "galleryImages": [
      "/assets/products/ikea/40586099-1.webp",
      "/assets/products/ikea/40586099-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "沙发床 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 沙发系列",
      "articleCode": "405.860.99",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "床长",
          "value": "195 厘米"
        },
        {
          "label": "床宽",
          "value": "70 厘米"
        },
        {
          "label": "深度",
          "value": "95 厘米"
        },
        {
          "label": "高度",
          "value": "82 厘米"
        },
        {
          "label": "垫子厚度",
          "value": "10 厘米"
        },
        {
          "label": "座深",
          "value": "66 厘米"
        },
        {
          "label": "座高",
          "value": "38 厘米"
        },
        {
          "label": "宽度",
          "value": "84 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "45 厘米"
        },
        {
          "label": "长度",
          "value": "99 厘米"
        },
        {
          "label": "净重",
          "value": "30.02 公斤"
        },
        {
          "label": "容量",
          "value": "383.1 公升"
        },
        {
          "label": "重量",
          "value": "35.12 公斤"
        },
        {
          "label": "宽度",
          "value": "86 厘米"
        }
      ],
      "materials": [
        {
          "label": "面料",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        },
        {
          "label": "夹子",
          "value": "聚丙烯塑料"
        },
        {
          "label": "框架",
          "value": "实木, 胶合板, 复合木板, 聚氨酯海绵30公斤/立方米, 实心松木, 丙烯酸清漆"
        },
        {
          "label": "扶手框架",
          "value": "实心松木, 粘着剂, 丙烯酸清漆"
        },
        {
          "label": "靠背垫",
          "value": "100%聚酯——中空纤维（100%再生材料）, 70% 切块聚氨酯海绵/30%聚酯纤维, 聚氨酯海绵20-40公斤/立方米"
        }
      ],
      "environmentNote": "这款框架罩的抗磨擦性能已经过50,000次测试。能够经受住15,000次以上测试的家具即适合家中日常使用。能够经受住30,000次以上测试，则意味着产品具有优良的抗摩擦性能。 这款框架罩的耐光性为6级（防褪色性能），等级范围为1至8级。根据行业标准，家居用品的耐光性应达到4级或更高。 这款座椅类家具经过测试，符合相关强…",
      "careInstructions": [
        "吸尘清洁。",
        "用湿布擦净",
        "不能水洗",
        "勿漂白"
      ],
      "careNote": "布艺可拆洗部分请按标签清洗，避免尖锐物品刮擦。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-90575833",
    "name": "镂空户外休闲椅",
    "category": "沙发",
    "typeName": "休闲椅",
    "storeName": "原木森活家居馆",
    "subtitle": "坐在阳台或露台上，向后倚靠，放松身心",
    "price": 399,
    "tags": [
      "沙发",
      "3D",
      "包邮",
      "99%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/90575833-1.webp",
    "galleryImages": [
      "/assets/products/ikea/90575833-1.webp",
      "/assets/products/ikea/90575833-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "休闲椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 沙发系列",
      "articleCode": "905.758.33",
      "designer": "Henrik Preutz",
      "dimensions": [
        {
          "label": "深度",
          "value": "88 厘米"
        },
        {
          "label": "高度",
          "value": "71 厘米"
        },
        {
          "label": "座深",
          "value": "51 厘米"
        },
        {
          "label": "总重量",
          "value": "12 公斤"
        },
        {
          "label": "宽度",
          "value": "62 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "13 厘米"
        },
        {
          "label": "长度",
          "value": "98 厘米"
        },
        {
          "label": "净重",
          "value": "11.21 公斤"
        },
        {
          "label": "容量",
          "value": "95.7 公升"
        },
        {
          "label": "重量",
          "value": "12.30 公斤"
        },
        {
          "label": "宽度",
          "value": "76 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "钢, 粉末涂层"
        }
      ],
      "environmentNote": "此座椅家具已通过测试，适合户外居家用途，同时满足如下标准的安全性、耐用性和稳定性要求：EN 581。 这款座椅类家具经过测试，符合相关强度和耐用性方面的标准。这些测试是根据体重不超过110公斤的人员对该产品的典型使用情况进行评估的。 仅建议于户外使用。",
      "careInstructions": [
        "延长户外家具使用寿命的最佳方式是定期清洁家具，避免在毫无保护的情况下将其放置于户外。",
        "清洁：使用温和的皂液。用干净的干抹布擦干。",
        "维护：无需维护。",
        "存放：如有可能，请放在室内凉爽干燥的地方。若将家具放于室外，请为其盖上防水保护套。下雨或降雪后，请擦除表平面多余的雨水或积雪。保持通风，避免凝结。"
      ],
      "careNote": "布艺可拆洗部分请按标签清洗，避免尖锐物品刮擦。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00423561",
    "name": "云白简约休闲椅",
    "category": "沙发",
    "typeName": "休闲椅",
    "storeName": "几间北欧家居店",
    "subtitle": "这款休闲椅线条简约，充满斯堪的纳维亚风情，轻…",
    "price": 599,
    "tags": [
      "沙发",
      "3D",
      "包邮",
      "96%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/00423561-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00423561-1.webp",
      "/assets/products/ikea/00423561-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "休闲椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 沙发系列",
      "articleCode": "004.235.61",
      "designer": "S Fager/H Preutz",
      "dimensions": [
        {
          "label": "宽度",
          "value": "59 厘米"
        },
        {
          "label": "深度",
          "value": "57 厘米"
        },
        {
          "label": "高度",
          "value": "74 厘米"
        },
        {
          "label": "座宽",
          "value": "59 厘米"
        },
        {
          "label": "座深",
          "value": "46 厘米"
        },
        {
          "label": "座高",
          "value": "38 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "13 厘米"
        },
        {
          "label": "长度",
          "value": "62 厘米"
        },
        {
          "label": "净重",
          "value": "5.76 公斤"
        },
        {
          "label": "容量",
          "value": "43.6 公升"
        },
        {
          "label": "重量",
          "value": "6.65 公斤"
        },
        {
          "label": "宽度",
          "value": "55 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "胶合木料贴面, 橡木贴面, 涂丙烯酸清漆"
        }
      ],
      "environmentNote": "该产品已经通过家用和公共场合使用测试，符合以下标准规定的耐用性和稳定性要求：EN 1022和EN 16139。 这款座椅类家具经过测试，符合相关强度和耐用性方面的标准。这些测试是根据体重不超过110公斤的人员对该产品的典型使用情况进行评估的。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "布艺可拆洗部分请按标签清洗，避免尖锐物品刮擦。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20588848",
    "name": "烟灰软垫休闲椅",
    "category": "沙发",
    "typeName": "休闲椅",
    "storeName": "慕光家居官方店",
    "subtitle": "这款结实耐用的休闲椅配有软垫座椅和靠背，且角…",
    "price": 199,
    "tags": [
      "沙发",
      "3D",
      "包邮",
      "97%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/20588848-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20588848-1.webp",
      "/assets/products/ikea/20588848-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "休闲椅 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 沙发系列",
      "articleCode": "205.888.48",
      "designer": "Zhelin Lian",
      "dimensions": [
        {
          "label": "深度",
          "value": "68 厘米"
        },
        {
          "label": "高度",
          "value": "70 厘米"
        },
        {
          "label": "座深",
          "value": "42 厘米"
        },
        {
          "label": "座高",
          "value": "41 厘米"
        },
        {
          "label": "座宽",
          "value": "54 厘米"
        },
        {
          "label": "宽度",
          "value": "54 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "13 厘米"
        },
        {
          "label": "长度",
          "value": "57 厘米"
        },
        {
          "label": "净重",
          "value": "6.02 公斤"
        },
        {
          "label": "容量",
          "value": "33.9 公升"
        },
        {
          "label": "重量",
          "value": "7.01 公斤"
        },
        {
          "label": "宽度",
          "value": "46 厘米"
        }
      ],
      "materials": [
        {
          "label": "框架",
          "value": "钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "座",
          "value": "100%聚丙烯纤维, 胶合板, 聚氨酯海绵35公斤/立方米"
        },
        {
          "label": "靠背",
          "value": "100%聚丙烯纤维, 聚氨酯海绵25公斤/立方米, 胶合木料贴面"
        },
        {
          "label": "拉链",
          "value": "100%聚酯纤维"
        },
        {
          "label": "面料",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        }
      ],
      "environmentNote": "这款座椅类家具经过测试，符合相关强度和耐用性方面的标准。这些测试是根据体重不超过110公斤的人员对该产品的典型使用情况进行评估的。 这款框架罩的耐光性为6级（防褪色性能），等级范围为1至8级。根据行业标准，家居用品的耐光性应达到4级或更高。 这款框架罩的抗磨擦性能已经过50,000次测试。能够经受住15,000次以上测…",
      "careInstructions": [
        "不能水洗",
        "勿漂白",
        "勿滚筒烘干",
        "勿熨烫"
      ],
      "careNote": "布艺可拆洗部分请按标签清洗，避免尖锐物品刮擦。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20602255",
    "name": "拉绒棉四件套",
    "category": "床品",
    "typeName": "床上用品4件套",
    "storeName": "栖木生活家居店",
    "subtitle": "这款床上用品采用棉制面料，其拉绒表面触感十分…",
    "price": 499,
    "tags": [
      "床品",
      "3D",
      "包邮",
      "99%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/20602255-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20602255-1.webp",
      "/assets/products/ikea/20602255-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "绿色",
        "primaryHex": "#3B7D22",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "200x230 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 床品系列",
      "articleCode": "206.022.55",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "枕套数量",
          "value": "2 件"
        },
        {
          "label": "枕套长",
          "value": "50 厘米"
        },
        {
          "label": "枕套宽",
          "value": "80 厘米"
        },
        {
          "label": "纱支密度",
          "value": "196 平方英寸"
        },
        {
          "label": "被套长度",
          "value": "230 厘米"
        },
        {
          "label": "被套宽度",
          "value": "200 厘米"
        },
        {
          "label": "床单宽度",
          "value": "240 厘米"
        },
        {
          "label": "床单长度",
          "value": "260 厘米"
        },
        {
          "label": "纱支密度",
          "value": "77 /cm²"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "14 厘米"
        },
        {
          "label": "长度",
          "value": "28 厘米"
        },
        {
          "label": "净重",
          "value": "3.31 公斤"
        },
        {
          "label": "容量",
          "value": "9.6 公升"
        },
        {
          "label": "重量",
          "value": "3.36 公斤"
        },
        {
          "label": "宽度",
          "value": "25 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100%棉"
        }
      ],
      "environmentNote": "包括：1个被套(200x230cm)、1张床单(240x260cm)和2个枕套(50x80cm)。 196纱支。 纱支密度表示每平方英寸布料的纱线数目。数值越大，布料编织越紧密。 信封型封口枕套。",
      "careInstructions": [
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒常温烘干，温度不超过80°C。",
        "可熨烫，温度不超过200°C。"
      ],
      "careNote": "建议 40℃ 以下机洗，深浅色分开洗涤，悬挂晾干。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00651534",
    "name": "花卉棉四件套",
    "category": "床品",
    "typeName": "床上用品4件套",
    "storeName": "原木森活家居馆",
    "subtitle": "这款床上用品采用柔和的大地色系花卉图案，灵感…",
    "price": 499,
    "tags": [
      "床品",
      "3D",
      "包邮",
      "100%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/00651534-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00651534-1.webp",
      "/assets/products/ikea/00651534-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "绿色",
        "primaryHex": "#3B7D22",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "黄色",
        "primaryHex": "#FFDB00",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "200x230 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 床品系列",
      "articleCode": "006.515.34",
      "designer": "Hanna Wendelbo",
      "dimensions": [
        {
          "label": "纱支密度",
          "value": "77 /cm²"
        },
        {
          "label": "被套长度",
          "value": "230 厘米"
        },
        {
          "label": "被套宽度",
          "value": "200 厘米"
        },
        {
          "label": "枕套数量",
          "value": "2 件"
        },
        {
          "label": "枕套长",
          "value": "50 厘米"
        },
        {
          "label": "枕套宽",
          "value": "80 厘米"
        },
        {
          "label": "床单宽度",
          "value": "240 厘米"
        },
        {
          "label": "床单长度",
          "value": "260 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "14 厘米"
        },
        {
          "label": "长度",
          "value": "28 厘米"
        },
        {
          "label": "净重",
          "value": "3.04 公斤"
        },
        {
          "label": "容量",
          "value": "9.6 公升"
        },
        {
          "label": "重量",
          "value": "3.13 公斤"
        },
        {
          "label": "宽度",
          "value": "25 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100%棉"
        }
      ],
      "environmentNote": "196纱支。 纱支密度表示每平方英寸布料的纱线数目。数值越大，布料编织越紧密。 包括：1个被套(200x230cm)、1张床单(240x260cm)和2个枕套(50x80cm)。",
      "careInstructions": [
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "单独清洗。",
        "勿漂白",
        "滚筒常温烘干，温度不超过80°C。"
      ],
      "careNote": "建议 40℃ 以下机洗，深浅色分开洗涤，悬挂晾干。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10657960",
    "name": "绯红印花六件套",
    "category": "床品",
    "typeName": "床上用品6件套",
    "storeName": "几间北欧家居店",
    "subtitle": "以鲜艳红底衬托盛放的花卉图案，颂扬爱情、喜悦…",
    "price": 999,
    "tags": [
      "床品",
      "3D",
      "包邮",
      "98%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/10657960-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10657960-1.webp",
      "/assets/products/ikea/10657960-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "红色",
        "primaryHex": "#F00F00",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "240x220/50x80 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 床品系列",
      "articleCode": "106.579.60",
      "designer": "Malin Gyllensvaan",
      "dimensions": [
        {
          "label": "垫套长",
          "value": "50 厘米"
        },
        {
          "label": "垫套宽",
          "value": "50 厘米"
        },
        {
          "label": "枕套长",
          "value": "50 厘米"
        },
        {
          "label": "枕套数量",
          "value": "2 件"
        },
        {
          "label": "枕套宽",
          "value": "80 厘米"
        },
        {
          "label": "被套长",
          "value": "220 厘米"
        },
        {
          "label": "被套宽",
          "value": "240 厘米"
        },
        {
          "label": "床单长度",
          "value": "260 厘米"
        },
        {
          "label": "床单宽度",
          "value": "240 厘米"
        },
        {
          "label": "纱支密度",
          "value": "122 /cm²"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "12 厘米"
        },
        {
          "label": "长度",
          "value": "28 厘米"
        },
        {
          "label": "净重",
          "value": "2.42 公斤"
        },
        {
          "label": "容量",
          "value": "6.9 公升"
        },
        {
          "label": "重量",
          "value": "2.69 公斤"
        },
        {
          "label": "宽度",
          "value": "21 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "60%棉, 40%莱赛尔"
        }
      ],
      "environmentNote": "310纱支纱支密度：122针/平方厘米或310针/平方英寸。 包含：1个被套(240x220cm)、1张床单(240x260cm)、2个枕套(50x80cm)和2个垫套(50x50cm)。",
      "careInstructions": [
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "单独清洗。",
        "勿漂白",
        "滚筒常温烘干，温度不超过80°C。"
      ],
      "careNote": "建议 40℃ 以下机洗，深浅色分开洗涤，悬挂晾干。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-30560636",
    "name": "原色简约四件套",
    "category": "床品",
    "typeName": "床上用品4件套",
    "storeName": "慕光家居官方店",
    "subtitle": "这款床上用品含2个枕套、1张床单和1张被套，…",
    "price": 99.99,
    "tags": [
      "床品",
      "3D",
      "包邮",
      "97%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/30560636-1.webp",
    "galleryImages": [
      "/assets/products/ikea/30560636-1.webp",
      "/assets/products/ikea/30560636-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "200x230 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 床品系列",
      "articleCode": "305.606.36",
      "designer": "Luna Gil",
      "dimensions": [
        {
          "label": "被套长度",
          "value": "230 厘米"
        },
        {
          "label": "被套宽度",
          "value": "200 厘米"
        },
        {
          "label": "枕套数量",
          "value": "2 件"
        },
        {
          "label": "枕套长",
          "value": "50 厘米"
        },
        {
          "label": "枕套宽",
          "value": "80 厘米"
        },
        {
          "label": "床单宽度",
          "value": "240 厘米"
        },
        {
          "label": "床单长度",
          "value": "260 厘米"
        },
        {
          "label": "纱支密度",
          "value": "62 /cm²"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "9 厘米"
        },
        {
          "label": "长度",
          "value": "28 厘米"
        },
        {
          "label": "净重",
          "value": "1.45 公斤"
        },
        {
          "label": "容量",
          "value": "4.3 公升"
        },
        {
          "label": "重量",
          "value": "1.50 公斤"
        },
        {
          "label": "宽度",
          "value": "19 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100 %聚酯纤维（100%再生材料）"
        }
      ],
      "environmentNote": "158纱支密度。",
      "careInstructions": [
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒常温烘干，温度不超过80°C。",
        "可熨烫，温度不超过200°C。"
      ],
      "careNote": "建议 40℃ 以下机洗，深浅色分开洗涤，悬挂晾干。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00637821",
    "name": "森绿被套套装",
    "category": "床品",
    "typeName": "被套和枕套",
    "storeName": "栖木生活家居店",
    "subtitle": "寒意来袭也不用担心",
    "price": 149,
    "tags": [
      "床品",
      "3D",
      "包邮",
      "100%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/00637821-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00637821-1.webp",
      "/assets/products/ikea/00637821-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "绿色",
        "primaryHex": "#3B7D22",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "150x200/50x80 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 床品系列",
      "articleCode": "006.378.21",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "枕套数量",
          "value": "1 件"
        },
        {
          "label": "枕套长",
          "value": "50 厘米"
        },
        {
          "label": "枕套宽",
          "value": "80 厘米"
        },
        {
          "label": "被套长度",
          "value": "200 厘米"
        },
        {
          "label": "被套宽度",
          "value": "150 厘米"
        },
        {
          "label": "纱支密度",
          "value": "42 /cm²"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "10 厘米"
        },
        {
          "label": "长度",
          "value": "28 厘米"
        },
        {
          "label": "净重",
          "value": "1.21 公斤"
        },
        {
          "label": "容量",
          "value": "4.9 公升"
        },
        {
          "label": "重量",
          "value": "1.27 公斤"
        },
        {
          "label": "宽度",
          "value": "19 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100%棉"
        }
      ],
      "environmentNote": "信封型封口枕套。",
      "careInstructions": [
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒常温烘干，温度不超过80°C。",
        "可熨烫，温度不超过200°C。"
      ],
      "careNote": "建议 40℃ 以下机洗，深浅色分开洗涤，悬挂晾干。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10636939",
    "name": "童趣图案被套",
    "category": "床品",
    "typeName": "被套和枕套",
    "storeName": "原木森活家居馆",
    "subtitle": "仔细寻找人物、小鸡和沉睡的狐狸——每次都会发…",
    "price": 129,
    "tags": [
      "床品",
      "3D",
      "包邮",
      "96%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/10636939-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10636939-1.webp",
      "/assets/products/ikea/10636939-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "蓝色",
        "primaryHex": "#0058A3",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "150x200/50x80 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 床品系列",
      "articleCode": "106.369.39",
      "designer": "Lina Schnaufer",
      "dimensions": [
        {
          "label": "枕套数量",
          "value": "1 件"
        },
        {
          "label": "枕套长",
          "value": "50 厘米"
        },
        {
          "label": "枕套宽",
          "value": "80 厘米"
        },
        {
          "label": "被套长度",
          "value": "200 厘米"
        },
        {
          "label": "被套宽度",
          "value": "150 厘米"
        },
        {
          "label": "纱支密度",
          "value": "60 /cm²"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "5 厘米"
        },
        {
          "label": "长度",
          "value": "28 厘米"
        },
        {
          "label": "净重",
          "value": "0.89 公斤"
        },
        {
          "label": "容量",
          "value": "2.3 公升"
        },
        {
          "label": "重量",
          "value": "0.94 公斤"
        },
        {
          "label": "宽度",
          "value": "19 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "50%棉, 50%莱赛尔"
        }
      ],
      "environmentNote": "被套底部带塑料按扣开合。 信封型封口枕套。 纱支密度：60针/平方厘米或152针/平方英寸。 纱支密度表示每平方厘米或平方英寸布料的纱线数目。 数值越大，布料编织越紧密。",
      "careInstructions": [
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒常温烘干，温度不超过80°C。",
        "可熨烫，温度不超过200°C。"
      ],
      "careNote": "建议 40℃ 以下机洗，深浅色分开洗涤，悬挂晾干。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10637910",
    "name": "暖米被套套装",
    "category": "床品",
    "typeName": "被套和枕套",
    "storeName": "几间北欧家居店",
    "subtitle": "舒适入眠，温暖呵护",
    "price": 199,
    "tags": [
      "床品",
      "3D",
      "包邮",
      "98%好评",
      "近期下单300+"
    ],
    "imageUrl": "/assets/products/ikea/10637910-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10637910-1.webp",
      "/assets/products/ikea/10637910-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "150x200/50x80 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 床品系列",
      "articleCode": "106.379.10",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "枕套数量",
          "value": "1 件"
        },
        {
          "label": "枕套长",
          "value": "50 厘米"
        },
        {
          "label": "枕套宽",
          "value": "80 厘米"
        },
        {
          "label": "被套长度",
          "value": "200 厘米"
        },
        {
          "label": "被套宽度",
          "value": "150 厘米"
        },
        {
          "label": "纱支密度",
          "value": "43 /cm²"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "9 厘米"
        },
        {
          "label": "长度",
          "value": "28 厘米"
        },
        {
          "label": "净重",
          "value": "1.25 公斤"
        },
        {
          "label": "容量",
          "value": "4.6 公升"
        },
        {
          "label": "重量",
          "value": "1.27 公斤"
        },
        {
          "label": "宽度",
          "value": "19 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100%棉"
        }
      ],
      "environmentNote": "被套带有纽扣开合，可将被子固定在里面。 信封型封口枕套。",
      "careInstructions": [
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒常温烘干，温度不超过80°C。",
        "可熨烫，温度不超过200°C。"
      ],
      "careNote": "建议 40℃ 以下机洗，深浅色分开洗涤，悬挂晾干。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-30610151",
    "name": "雾蓝密织床单",
    "category": "床品",
    "typeName": "床单",
    "storeName": "慕光家居官方店",
    "subtitle": "床单和枕套现在可提供更多配色，方便你轻松搭配…",
    "price": 29.99,
    "tags": [
      "床品",
      "3D",
      "包邮",
      "97%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/30610151-1.webp",
    "galleryImages": [
      "/assets/products/ikea/30610151-1.webp",
      "/assets/products/ikea/30610151-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "蓝色",
        "primaryHex": "#0058A3",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "150x260 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 床品系列",
      "articleCode": "306.101.51",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "260 厘米"
        },
        {
          "label": "宽度",
          "value": "150 厘米"
        },
        {
          "label": "纱支密度",
          "value": "152 平方英寸"
        },
        {
          "label": "纱支密度",
          "value": "60 /cm²"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "4 厘米"
        },
        {
          "label": "长度",
          "value": "28 厘米"
        },
        {
          "label": "净重",
          "value": "0.52 公斤"
        },
        {
          "label": "容量",
          "value": "1.3 公升"
        },
        {
          "label": "重量",
          "value": "0.56 公斤"
        },
        {
          "label": "宽度",
          "value": "14 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100%棉"
        }
      ],
      "environmentNote": "纱支密度：60针/平方厘米或152针/平方英寸。 纱支密度表示每平方英寸布料的纱线数目。数值越大，布料编织越紧密。",
      "careInstructions": [
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒常温烘干，温度不超过80°C。",
        "可熨烫，温度不超过200°C。"
      ],
      "careNote": "建议 40℃ 以下机洗，深浅色分开洗涤，悬挂晾干。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-80537144",
    "name": "烟灰纯棉床单",
    "category": "床品",
    "typeName": "床单",
    "storeName": "栖木生活家居店",
    "subtitle": "床单和枕套均采用优质密织棉布制成",
    "price": 249,
    "tags": [
      "床品",
      "3D",
      "包邮",
      "98%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/80537144-1.webp",
    "galleryImages": [
      "/assets/products/ikea/80537144-1.webp",
      "/assets/products/ikea/80537144-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "240x260 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 床品系列",
      "articleCode": "805.371.44",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "260 厘米"
        },
        {
          "label": "宽度",
          "value": "240 厘米"
        },
        {
          "label": "纱支密度",
          "value": "135 /cm²"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "5 厘米"
        },
        {
          "label": "长度",
          "value": "28 厘米"
        },
        {
          "label": "净重",
          "value": "0.76 公斤"
        },
        {
          "label": "容量",
          "value": "1.7 公升"
        },
        {
          "label": "重量",
          "value": "0.78 公斤"
        },
        {
          "label": "宽度",
          "value": "14 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100%棉"
        }
      ],
      "environmentNote": "纱支密度为343。 纱支密度表示每平方英寸布料的纱线数目。数值越大，布料编织越紧密。",
      "careInstructions": [
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒常温烘干，温度不超过80°C。",
        "可熨烫，温度不超过200°C。"
      ],
      "careNote": "建议 40℃ 以下机洗，深浅色分开洗涤，悬挂晾干。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-60544881",
    "name": "云感饱满枕头",
    "category": "床品",
    "typeName": "枕头",
    "storeName": "原木森活家居馆",
    "subtitle": "这个枕头内有充足的填充物，质感饱满充盈",
    "price": 19.99,
    "tags": [
      "床品",
      "3D",
      "包邮",
      "99%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/60544881-1.webp",
    "galleryImages": [
      "/assets/products/ikea/60544881-1.webp",
      "/assets/products/ikea/60544881-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "50x80 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 床品系列",
      "articleCode": "605.448.81",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "50 厘米"
        },
        {
          "label": "宽度",
          "value": "80 厘米"
        },
        {
          "label": "填料重量",
          "value": "505 克"
        },
        {
          "label": "总重量",
          "value": "570 克"
        }
      ],
      "packaging": [
        {
          "label": "直径",
          "value": "13 厘米"
        },
        {
          "label": "长度",
          "value": "48 厘米"
        },
        {
          "label": "净重",
          "value": "0.59 公斤"
        },
        {
          "label": "容量",
          "value": "6.4 公升"
        },
        {
          "label": "重量",
          "value": "0.60 公斤"
        }
      ],
      "materials": [
        {
          "label": "面料",
          "value": "100 %聚酯纤维（100%再生材料）"
        },
        {
          "label": "填料",
          "value": "100%聚酯——中空纤维（100%再生材料）"
        }
      ],
      "environmentNote": "本产品设计及材料经过优化，可经受频繁使用和洗涤，适用于小型酒店、旅馆及民宿。 该产品经过易燃性测试，且符合EN ISO 12952-1标准。 本店根据CAN/CGSB 4.2标准第27.5条对该产品进行了易燃性测试，符合火焰蔓延时间≥7.1秒的规定。",
      "careInstructions": [
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。",
        "勿熨烫"
      ],
      "careNote": "建议 40℃ 以下机洗，深浅色分开洗涤，悬挂晾干。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10180939",
    "name": "简约白收纳盒",
    "category": "收纳",
    "typeName": "盒子",
    "storeName": "几间北欧家居店",
    "subtitle": "这款储物盒适合存放各种物品，比如小型园艺工具…",
    "price": 12.99,
    "tags": [
      "收纳",
      "3D",
      "包邮",
      "99%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/10180939-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10180939-1.webp",
      "/assets/products/ikea/10180939-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "39x28x14 厘米/11 公升"
    ],
    "specs": {
      "seriesCode": "生活美学 · 收纳系列",
      "articleCode": "101.809.39",
      "designer": "Mia Lagerman",
      "dimensions": [
        {
          "label": "宽度",
          "value": "39 厘米"
        },
        {
          "label": "深度",
          "value": "28 厘米"
        },
        {
          "label": "高度",
          "value": "14 厘米"
        },
        {
          "label": "容量",
          "value": "11 公升"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "14 厘米"
        },
        {
          "label": "长度",
          "value": "39 厘米"
        },
        {
          "label": "净重",
          "value": "0.37 公斤"
        },
        {
          "label": "容量",
          "value": "15.3 公升"
        },
        {
          "label": "重量",
          "value": "0.37 公斤"
        },
        {
          "label": "宽度",
          "value": "28 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "聚丙烯塑料"
        }
      ],
      "environmentNote": "可搭配11/22升盖子，须另购。 不可直接接触食物。 仅限在室内使用。 为防止翻倒，建议最大叠加高度为90cm。保持将重物放置于底部。 也可用于浴室。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗"
      ],
      "careNote": "可叠放收纳，清洁后用干布擦干并保持通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10568563",
    "name": "亮面白色收纳盒",
    "category": "收纳",
    "typeName": "盒子",
    "storeName": "慕光家居官方店",
    "subtitle": "这款富有光泽的储物盒适合用来收纳桌面配件或多…",
    "price": 14.99,
    "tags": [
      "收纳",
      "3D",
      "包邮",
      "100%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/10568563-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10568563-1.webp",
      "/assets/products/ikea/10568563-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "18x26x8 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 收纳系列",
      "articleCode": "105.685.63",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "宽度",
          "value": "18 厘米"
        },
        {
          "label": "深度",
          "value": "26 厘米"
        },
        {
          "label": "高度",
          "value": "8 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "8 厘米"
        },
        {
          "label": "长度",
          "value": "26 厘米"
        },
        {
          "label": "净重",
          "value": "0.31 公斤"
        },
        {
          "label": "容量",
          "value": "3.5 公升"
        },
        {
          "label": "重量",
          "value": "0.31 公斤"
        },
        {
          "label": "宽度",
          "value": "18 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "PET塑料（至少50%回收材料）"
        }
      ],
      "environmentNote": "可搭配尺寸为18x26cm的盖子。 盒盖须另购。 也可用于浴室。 不可直接接触食物。",
      "careInstructions": [
        "必要的话，用软布蘸水和中性洗涤剂或皂液擦拭干净。",
        "再用干净的抹布擦干。"
      ],
      "careNote": "可叠放收纳，清洁后用干布擦干并保持通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00546468",
    "name": "哑光白收纳盒",
    "category": "收纳",
    "typeName": "盒子",
    "storeName": "栖木生活家居店",
    "subtitle": "这款多用途储物盒采用哑光表面，便于收纳和整理…",
    "price": 14.99,
    "tags": [
      "收纳",
      "3D",
      "包邮",
      "100%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/00546468-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00546468-1.webp",
      "/assets/products/ikea/00546468-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "24x17 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 收纳系列",
      "articleCode": "005.464.68",
      "designer": "Marcus Arvonen",
      "dimensions": [
        {
          "label": "宽度",
          "value": "24 厘米"
        },
        {
          "label": "深度",
          "value": "17 厘米"
        },
        {
          "label": "高度",
          "value": "10 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "11 厘米"
        },
        {
          "label": "长度",
          "value": "24 厘米"
        },
        {
          "label": "净重",
          "value": "0.29 公斤"
        },
        {
          "label": "容量",
          "value": "4.3 公升"
        },
        {
          "label": "重量",
          "value": "0.29 公斤"
        },
        {
          "label": "宽度",
          "value": "17 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "聚丙烯塑料（至少50%回收材料）"
        }
      ],
      "environmentNote": "搭配其他抽屉储物件使用。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "可叠放收纳，清洁后用干布擦干并保持通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-90625809",
    "name": "黑色铁艺收纳篮",
    "category": "收纳",
    "typeName": "储物篮",
    "storeName": "原木森活家居馆",
    "subtitle": "这款带提手的金属网篮可用来收纳各种小物件，让…",
    "price": 24.99,
    "tags": [
      "收纳",
      "3D",
      "包邮",
      "99%好评",
      "近期下单120+"
    ],
    "imageUrl": "/assets/products/ikea/90625809-1.webp",
    "galleryImages": [
      "/assets/products/ikea/90625809-1.webp",
      "/assets/products/ikea/90625809-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "黑色",
        "primaryHex": "#000000",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "25x32x15 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 收纳系列",
      "articleCode": "906.258.09",
      "designer": "Francis Cayouette",
      "dimensions": [
        {
          "label": "高度",
          "value": "15 厘米"
        },
        {
          "label": "长度",
          "value": "32 厘米"
        },
        {
          "label": "宽度",
          "value": "25 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "15 厘米"
        },
        {
          "label": "长度",
          "value": "32 厘米"
        },
        {
          "label": "净重",
          "value": "0.53 公斤"
        },
        {
          "label": "容量",
          "value": "11.9 公升"
        },
        {
          "label": "重量",
          "value": "0.53 公斤"
        },
        {
          "label": "宽度",
          "value": "25 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "钢, 环氧/聚酯粉末涂层"
        }
      ],
      "environmentNote": "仅限室内使用。 不可直接接触食物。",
      "careInstructions": [
        "必要的话，用软布蘸水和中性洗涤剂或皂液擦拭干净。",
        "再用干净的抹布擦干。"
      ],
      "careNote": "可叠放收纳，清洁后用干布擦干并保持通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20642614",
    "name": "手工编织收纳篮",
    "category": "收纳",
    "typeName": "篮筐",
    "storeName": "几间北欧家居店",
    "subtitle": "篮子由手工编织而成，可帮助你分类整理物品，又…",
    "price": 99.99,
    "tags": [
      "收纳",
      "3D",
      "包邮",
      "100%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/20642614-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20642614-1.webp",
      "/assets/products/ikea/20642614-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "褐色",
        "primaryHex": "#814820",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "25x32x20 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 收纳系列",
      "articleCode": "206.426.14",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "深度",
          "value": "32 厘米"
        },
        {
          "label": "高度",
          "value": "20 厘米"
        },
        {
          "label": "宽度",
          "value": "25 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "21 厘米"
        },
        {
          "label": "长度",
          "value": "33 厘米"
        },
        {
          "label": "净重",
          "value": "0.70 公斤"
        },
        {
          "label": "容量",
          "value": "17.0 公升"
        },
        {
          "label": "重量",
          "value": "0.70 公斤"
        },
        {
          "label": "宽度",
          "value": "26 厘米"
        }
      ],
      "materials": [
        {
          "label": "内部框架",
          "value": "钢, 粉末涂层"
        },
        {
          "label": "主体",
          "value": "聚乙烯塑料（至少50%为再生材料）"
        }
      ],
      "environmentNote": "可在浴室或家中各处使用。",
      "careInstructions": [
        "用软布蘸水擦拭干净。"
      ],
      "careNote": "可叠放收纳，清洁后用干布擦干并保持通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-60532604",
    "name": "棉绳编织收纳篮",
    "category": "收纳",
    "typeName": "篮筐",
    "storeName": "慕光家居官方店",
    "subtitle": "这款较小的储物篮采用未漂白的编织棉绳缝制而成…",
    "price": 24.99,
    "tags": [
      "收纳",
      "3D",
      "包邮",
      "99%好评",
      "近期下单120+"
    ],
    "imageUrl": "/assets/products/ikea/60532604-1.webp",
    "galleryImages": [
      "/assets/products/ikea/60532604-1.webp",
      "/assets/products/ikea/60532604-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "15x13 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 收纳系列",
      "articleCode": "605.326.04",
      "designer": "Paulin Machado",
      "dimensions": [
        {
          "label": "直径",
          "value": "15 厘米"
        },
        {
          "label": "高度",
          "value": "13 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "4 厘米"
        },
        {
          "label": "长度",
          "value": "24 厘米"
        },
        {
          "label": "净重",
          "value": "0.23 公斤"
        },
        {
          "label": "容量",
          "value": "1.3 公升"
        },
        {
          "label": "重量",
          "value": "0.24 公斤"
        },
        {
          "label": "宽度",
          "value": "16 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100%棉"
        }
      ],
      "environmentNote": "不适合在浴室或湿度较大的地方使用。 如果所在社区允许，此产品可进行回收利用或用于能源回收。",
      "careInstructions": [
        "可用吸尘器或撕纸式粘刷清洁。",
        "不能水洗",
        "勿漂白",
        "勿滚筒烘干"
      ],
      "careNote": "可叠放收纳，清洁后用干布擦干并保持通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-80621128",
    "name": "撞色编织收纳篮",
    "category": "收纳",
    "typeName": "篮筐",
    "storeName": "栖木生活家居店",
    "subtitle": "这款实用的手工编织篮子有多种颜色组合，非常适…",
    "price": 99.99,
    "tags": [
      "收纳",
      "3D",
      "包邮",
      "100%好评",
      "近期下单300+"
    ],
    "imageUrl": "/assets/products/ikea/80621128-1.webp",
    "galleryImages": [
      "/assets/products/ikea/80621128-1.webp",
      "/assets/products/ikea/80621128-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "绿色",
        "primaryHex": "#3B7D22",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "黄色",
        "primaryHex": "#FFDB00",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "25x35x19 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 收纳系列",
      "articleCode": "806.211.28",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "深度",
          "value": "35 厘米"
        },
        {
          "label": "高度",
          "value": "19 厘米"
        },
        {
          "label": "宽度",
          "value": "25 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "19 厘米"
        },
        {
          "label": "长度",
          "value": "35 厘米"
        },
        {
          "label": "净重",
          "value": "0.81 公斤"
        },
        {
          "label": "容量",
          "value": "17.0 公升"
        },
        {
          "label": "重量",
          "value": "0.81 公斤"
        },
        {
          "label": "宽度",
          "value": "25 厘米"
        }
      ],
      "materials": [
        {
          "label": "内部框架",
          "value": "钢, 粉末涂层"
        },
        {
          "label": "主体",
          "value": "聚乙烯塑料（至少50%为再生材料）"
        }
      ],
      "environmentNote": "室内室外皆可使用。 篮筐由手工编织而成，因此，尺寸会略有不同。 这款篮子不适合与食物接触，但可以用来存放其他厨房物品。 也可用于浴室。",
      "careInstructions": [
        "用软布蘸水擦拭干净。"
      ],
      "careNote": "可叠放收纳，清洁后用干布擦干并保持通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20561014",
    "name": "水槽沥水置物架",
    "category": "收纳",
    "typeName": "水槽置物架",
    "storeName": "原木森活家居馆",
    "subtitle": "这款实用的盛具帮助你有序收纳水槽旁的物品",
    "price": 14.99,
    "tags": [
      "收纳",
      "3D",
      "包邮",
      "99%好评",
      "近期下单120+"
    ],
    "imageUrl": "/assets/products/ikea/20561014-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20561014-1.webp",
      "/assets/products/ikea/20561014-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "绿色",
        "primaryHex": "#3B7D22",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "置物架 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 收纳系列",
      "articleCode": "205.610.14",
      "designer": "Zhelin Lian",
      "dimensions": [
        {
          "label": "规格",
          "value": "水槽置物架"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "7 厘米"
        },
        {
          "label": "长度",
          "value": "39 厘米"
        },
        {
          "label": "净重",
          "value": "0.26 公斤"
        },
        {
          "label": "容量",
          "value": "2.4 公升"
        },
        {
          "label": "重量",
          "value": "0.26 公斤"
        },
        {
          "label": "宽度",
          "value": "9 厘米"
        }
      ],
      "materials": [
        {
          "label": "主体",
          "value": "聚丙烯塑料"
        },
        {
          "label": "脚",
          "value": "热塑性弹性体"
        }
      ],
      "environmentNote": "请定期清洁。 最大可承重：2公斤。",
      "careInstructions": [
        "只可手洗。"
      ],
      "careNote": "可叠放收纳，清洁后用干布擦干并保持通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10574917",
    "name": "黑色浴室置物架",
    "category": "收纳",
    "typeName": "卫生间置物架",
    "storeName": "几间北欧家居店",
    "subtitle": "搁架单元不仅可以帮助你优化浴室的储物空间，还…",
    "price": 199,
    "tags": [
      "收纳",
      "3D",
      "包邮",
      "99%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/10574917-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10574917-1.webp",
      "/assets/products/ikea/10574917-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "黑色",
        "primaryHex": "#000000",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "65x156 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 收纳系列",
      "articleCode": "105.749.17",
      "designer": "Ebba Strandmark",
      "dimensions": [
        {
          "label": "宽度",
          "value": "65 厘米"
        },
        {
          "label": "深度",
          "value": "30 厘米"
        },
        {
          "label": "高度",
          "value": "156 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "5 厘米"
        },
        {
          "label": "长度",
          "value": "158 厘米"
        },
        {
          "label": "净重",
          "value": "6.30 公斤"
        },
        {
          "label": "容量",
          "value": "24.7 公升"
        },
        {
          "label": "重量",
          "value": "7.53 公斤"
        },
        {
          "label": "宽度",
          "value": "35 厘米"
        }
      ],
      "materials": [
        {
          "label": "搁板/ 杆",
          "value": "钢, 粉末涂层"
        },
        {
          "label": "管",
          "value": "钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "塑料件",
          "value": "聚丙烯塑料"
        }
      ],
      "environmentNote": "安全警示！ 倾倒风险 - 本产品必须安全固定。 请使用合适的螺丝和螺栓。 如果无法确定，请咨询专业人士。 须固定在墙壁上，以便安全安装产品。不同材质的墙壁需使用不同类型的固定装置。请选用适合家中墙壁的固定装置（须另购）。",
      "careInstructions": [
        "再用干净的抹布擦干。",
        "用柔软的抹布蘸水或不含研磨剂的中性清洁剂或肥皂擦拭干净。"
      ],
      "careNote": "可叠放收纳，清洁后用干布擦干并保持通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-40572808",
    "name": "旋转调味置物盘",
    "category": "收纳",
    "typeName": "可转动置物盘",
    "storeName": "慕光家居官方店",
    "subtitle": "这款置物盘可助你轻松收纳和取放冰箱中的瓶瓶罐…",
    "price": 39.99,
    "tags": [
      "收纳",
      "3D",
      "包邮",
      "96%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/40572808-1.webp",
    "galleryImages": [
      "/assets/products/ikea/40572808-1.webp",
      "/assets/products/ikea/40572808-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "置物架 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 收纳系列",
      "articleCode": "405.728.08",
      "designer": "Willy Chong",
      "dimensions": [
        {
          "label": "最大可承重",
          "value": "5 公斤"
        },
        {
          "label": "直径",
          "value": "28 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "6 厘米"
        },
        {
          "label": "长度",
          "value": "29 厘米"
        },
        {
          "label": "净重",
          "value": "0.39 公斤"
        },
        {
          "label": "容量",
          "value": "4.5 公升"
        },
        {
          "label": "重量",
          "value": "0.49 公斤"
        },
        {
          "label": "宽度",
          "value": "28 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "PET塑料"
        }
      ],
      "environmentNote": "最大可承重量：约5公斤。",
      "careInstructions": [
        "必要的话，用软布蘸水和中性洗涤剂或皂液擦拭干净。",
        "清洁后，请务必用软布擦干。"
      ],
      "careNote": "可叠放收纳，清洁后用干布擦干并保持通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-90522038",
    "name": "云白极简书架",
    "category": "柜类",
    "typeName": "书架",
    "storeName": "栖木生活家居店",
    "subtitle": "据估计，平均每五秒钟世界上某个地方就会售出一…",
    "price": 199,
    "tags": [
      "柜类",
      "3D",
      "包邮",
      "99%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/90522038-1.webp",
    "galleryImages": [
      "/assets/products/ikea/90522038-1.webp",
      "/assets/products/ikea/90522038-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "40x28x106 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 柜类系列",
      "articleCode": "905.220.38",
      "designer": "Gillis Lundgren",
      "dimensions": [
        {
          "label": "宽度",
          "value": "40 厘米"
        },
        {
          "label": "深度",
          "value": "28 厘米"
        },
        {
          "label": "高度",
          "value": "106 厘米"
        },
        {
          "label": "每块搁板最大可承重",
          "value": "14 公斤"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "7 厘米"
        },
        {
          "label": "长度",
          "value": "108 厘米"
        },
        {
          "label": "净重",
          "value": "13.65 公斤"
        },
        {
          "label": "容量",
          "value": "26.9 公升"
        },
        {
          "label": "重量",
          "value": "14.35 公斤"
        },
        {
          "label": "宽度",
          "value": "39 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要件/ 侧板",
          "value": "刨花板, 纸制贴膜, 塑料封边, 塑料封边"
        },
        {
          "label": "底座前挡板",
          "value": "刨花板, 纸制贴膜"
        },
        {
          "label": "后背板",
          "value": "纤维板, 漆, 纸制贴膜"
        }
      ],
      "environmentNote": "包含两层可调节搁板可配用门；有多种颜色和款式可可供选择。 可搭配额外的搁板，增添储物空间。 如果所在社区允许，此产品可进行回收利用或用于能源回收。 安全警示！ 倾倒风险 - 本产品必须安全固定。 请使用合适的螺丝和螺栓。 如果无法确定，请咨询专业人士。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请将家具固定在墙面上以防倾倒，保持干燥通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10351686",
    "name": "带门白色书架",
    "category": "柜类",
    "typeName": "书架",
    "storeName": "原木森活家居馆",
    "subtitle": "把凌乱藏在柜门后边，把喜欢的东西摆在上面",
    "price": 799,
    "tags": [
      "柜类",
      "3D",
      "包邮",
      "98%好评",
      "近期下单120+"
    ],
    "imageUrl": "/assets/products/ikea/10351686-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10351686-1.webp",
      "/assets/products/ikea/10351686-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "60x190 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 柜类系列",
      "articleCode": "103.516.86",
      "designer": "K Hagberg/M Hagberg",
      "dimensions": [
        {
          "label": "宽度",
          "value": "60 厘米"
        },
        {
          "label": "深度",
          "value": "35 厘米"
        },
        {
          "label": "高度",
          "value": "190 厘米"
        },
        {
          "label": "每块搁板最大可承重",
          "value": "18 公斤"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "11 厘米"
        },
        {
          "label": "长度",
          "value": "87 厘米"
        },
        {
          "label": "净重",
          "value": "14.54 公斤"
        },
        {
          "label": "容量",
          "value": "32.7 公升"
        },
        {
          "label": "重量",
          "value": "15.50 公斤"
        },
        {
          "label": "宽度",
          "value": "36 厘米"
        }
      ],
      "materials": [
        {
          "label": "顶板",
          "value": "刨花板, 纸制贴膜, 塑料封边"
        },
        {
          "label": "背板/ 抽屉底部",
          "value": "纤维板, 丙烯酸漆"
        },
        {
          "label": "抽屉前挡板",
          "value": "纤维板, 刨花板, 刨花板, 纸制贴膜, 塑料封边"
        },
        {
          "label": "抽屉侧板/ 抽屉后挡板",
          "value": "刨花板, 塑料贴膜"
        },
        {
          "label": "侧板/ 挂杆/ 搁板",
          "value": "刨花板, 纸制贴膜"
        },
        {
          "label": "背面轨道",
          "value": "刨花板"
        }
      ],
      "environmentNote": "安全警示！ 倾倒风险 - 本产品必须安全固定。 请使用合适的螺丝和螺栓。 如果无法确定，请咨询专业人士。 请注意，家具顶部和天花板之间需要保留足够的空间，以便将产品固定在墙壁上。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请将家具固定在墙面上以防倾倒，保持干燥通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10483880",
    "name": "纤巧白色书架",
    "category": "柜类",
    "typeName": "书架",
    "storeName": "几间北欧家居店",
    "subtitle": "具有引人注目的外观，摆放物品后更加赏心悦目",
    "price": 199,
    "tags": [
      "柜类",
      "3D",
      "包邮",
      "96%好评",
      "近期下单300+"
    ],
    "imageUrl": "/assets/products/ikea/10483880-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10483880-1.webp",
      "/assets/products/ikea/10483880-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "50x25x160 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 柜类系列",
      "articleCode": "104.838.80",
      "designer": "J Jelinek/D Wahl",
      "dimensions": [
        {
          "label": "宽度",
          "value": "50 厘米"
        },
        {
          "label": "深度",
          "value": "25 厘米"
        },
        {
          "label": "高度",
          "value": "160 厘米"
        },
        {
          "label": "每块搁板最大可承重",
          "value": "8 公斤"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "7 厘米"
        },
        {
          "label": "长度",
          "value": "164 厘米"
        },
        {
          "label": "净重",
          "value": "15.86 公斤"
        },
        {
          "label": "容量",
          "value": "30.7 公升"
        },
        {
          "label": "重量",
          "value": "16.69 公斤"
        },
        {
          "label": "宽度",
          "value": "26 厘米"
        }
      ],
      "materials": [
        {
          "label": "顶板/ 搁板/ 底板",
          "value": "刨花板, 纸制贴膜, 纸制贴膜"
        },
        {
          "label": "侧板",
          "value": "刨花板, 纸制贴膜, 塑料封边, 纸制贴膜"
        },
        {
          "label": "后背板",
          "value": "纤维板, 印刷丙烯酸漆"
        }
      ],
      "environmentNote": "安全警示！ 倾倒风险 - 本产品必须安全固定。 请使用合适的螺丝和螺栓。 如果无法确定，请咨询专业人士。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请将家具固定在墙面上以防倾倒，保持干燥通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20178592",
    "name": "深棕开放书架",
    "category": "柜类",
    "typeName": "书架",
    "storeName": "慕光家居官方店",
    "subtitle": "开放式储物空间既能体现品位，又能将所有东西整…",
    "price": 149,
    "tags": [
      "柜类",
      "3D",
      "包邮",
      "98%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/20178592-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20178592-1.webp",
      "/assets/products/ikea/20178592-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "褐色",
        "primaryHex": "#814820",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "黑色",
        "primaryHex": "#000000",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "62x165 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 柜类系列",
      "articleCode": "201.785.92",
      "designer": "Jon Karlsson",
      "dimensions": [
        {
          "label": "宽度",
          "value": "62 厘米"
        },
        {
          "label": "深度",
          "value": "24 厘米"
        },
        {
          "label": "高度",
          "value": "165 厘米"
        },
        {
          "label": "每块搁板最大可承重",
          "value": "15 公斤"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "8 厘米"
        },
        {
          "label": "长度",
          "value": "119 厘米"
        },
        {
          "label": "净重",
          "value": "12.70 公斤"
        },
        {
          "label": "容量",
          "value": "23.8 公升"
        },
        {
          "label": "重量",
          "value": "13.28 公斤"
        },
        {
          "label": "宽度",
          "value": "25 厘米"
        }
      ],
      "materials": [
        {
          "label": "框架",
          "value": "刨花板, 纸制贴膜, 密胺贴膜"
        },
        {
          "label": "固定搁板",
          "value": "刨花板, 纸制贴膜, 纸制贴膜, 纸制贴膜, 密胺贴膜"
        },
        {
          "label": "后背板",
          "value": "纤维板, 纸制贴膜"
        }
      ],
      "environmentNote": "安全警示！ 倾倒风险 - 本产品必须安全固定。 请使用合适的螺丝和螺栓。 如果无法确定，请咨询专业人士。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请将家具固定在墙面上以防倾倒，保持干燥通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-80413501",
    "name": "实木松木书架",
    "category": "柜类",
    "typeName": "书架",
    "storeName": "栖木生活家居店",
    "subtitle": "这款书架由实木制成，非常适合存放书籍，为家居…",
    "price": 1499,
    "tags": [
      "柜类",
      "3D",
      "包邮",
      "99%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/80413501-1.webp",
    "galleryImages": [
      "/assets/products/ikea/80413501-1.webp",
      "/assets/products/ikea/80413501-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "褐色",
        "primaryHex": "#814820",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "90x198 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 柜类系列",
      "articleCode": "804.135.01",
      "designer": "Carina Bengs",
      "dimensions": [
        {
          "label": "宽度",
          "value": "90 厘米"
        },
        {
          "label": "深度",
          "value": "37 厘米"
        },
        {
          "label": "高度",
          "value": "198 厘米"
        },
        {
          "label": "每块搁板最大可承重",
          "value": "30 公斤"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "13 厘米"
        },
        {
          "label": "长度",
          "value": "94 厘米"
        },
        {
          "label": "净重",
          "value": "15.80 公斤"
        },
        {
          "label": "容量",
          "value": "48.4 公升"
        },
        {
          "label": "重量",
          "value": "17.02 公斤"
        },
        {
          "label": "宽度",
          "value": "39 厘米"
        }
      ],
      "materials": [
        {
          "label": "顶板/ 底板/ 侧板/ 搁板/ 支撑杆",
          "value": "实心松木, 粘着剂, 亮光漆, 丙烯酸清漆"
        },
        {
          "label": "后背板",
          "value": "纤维板, 丙烯酸漆"
        }
      ],
      "environmentNote": "安全警示！ 倾倒风险 - 本产品必须安全固定。 请使用合适的螺丝和螺栓。 如果无法确定，请咨询专业人士。 包含一件固定搁板和四件可调节搁板。 请注意，家具顶部和天花板之间需要保留足够的空间，以便将产品固定在墙壁上。 可配用其它家具",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请将家具固定在墙面上以防倾倒，保持干燥通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-30597649",
    "name": "米白复古书架",
    "category": "柜类",
    "typeName": "书架",
    "storeName": "原木森活家居馆",
    "subtitle": "这款书柜采用米白色饰面，配有车枳型支腿，提供…",
    "price": 1299,
    "tags": [
      "柜类",
      "3D",
      "包邮",
      "97%好评",
      "近期下单120+"
    ],
    "imageUrl": "/assets/products/ikea/30597649-1.webp",
    "galleryImages": [
      "/assets/products/ikea/30597649-1.webp",
      "/assets/products/ikea/30597649-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "77x39x188 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 柜类系列",
      "articleCode": "305.976.49",
      "designer": "Marcus Arvonen",
      "dimensions": [
        {
          "label": "深度",
          "value": "38.5 厘米"
        },
        {
          "label": "高度",
          "value": "187.6 厘米"
        },
        {
          "label": "宽度",
          "value": "77.4 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "12 厘米"
        },
        {
          "label": "长度",
          "value": "95 厘米"
        },
        {
          "label": "净重",
          "value": "23.23 公斤"
        },
        {
          "label": "容量",
          "value": "45.7 公升"
        },
        {
          "label": "重量",
          "value": "24.16 公斤"
        },
        {
          "label": "宽度",
          "value": "40 厘米"
        }
      ],
      "materials": [
        {
          "label": "顶板/ 顶杆/ 底板/ 搁板",
          "value": "刨花板, 塑料封边, 丙烯酸漆, 纸制贴膜"
        },
        {
          "label": "顶部侧边连接杆/ 侧档/ 底侧杆",
          "value": "纤维板, 丙烯酸漆"
        },
        {
          "label": "侧板",
          "value": "纤维板, 丙烯酸漆, 纸制贴膜"
        },
        {
          "label": "背板",
          "value": "纤维板, 纸制贴膜, 丙烯酸漆"
        },
        {
          "label": "支腿杆/ 支腿",
          "value": "实木, 丙烯酸漆"
        }
      ],
      "environmentNote": "安全警示！ 倾倒风险 - 本产品必须安全固定。 请使用合适的螺丝和螺栓。 如果无法确定，请咨询专业人士。",
      "careInstructions": [
        "用湿布擦净",
        "再用干净的抹布擦干。",
        "请定期检查所有组装配件是否紧固，如有必要，重新进行加固。"
      ],
      "careNote": "请将家具固定在墙面上以防倾倒，保持干燥通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00581522",
    "name": "奶油白三斗柜",
    "category": "柜类",
    "typeName": "三斗抽屉柜",
    "storeName": "几间北欧家居店",
    "subtitle": "适合摆放在家中任意角落，既可单独使用，也可以…",
    "price": 799,
    "tags": [
      "柜类",
      "3D",
      "包邮",
      "97%好评",
      "近期下单300+"
    ],
    "imageUrl": "/assets/products/ikea/00581522-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00581522-1.webp",
      "/assets/products/ikea/00581522-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "70x46x84 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 柜类系列",
      "articleCode": "005.815.22",
      "designer": "Ola Wihlborg",
      "dimensions": [
        {
          "label": "宽度",
          "value": "70 厘米"
        },
        {
          "label": "深度",
          "value": "46 厘米"
        },
        {
          "label": "高度",
          "value": "84 厘米"
        },
        {
          "label": "抽屉宽度（内部）",
          "value": "61 厘米"
        },
        {
          "label": "抽屉深度（内部）",
          "value": "38 厘米"
        },
        {
          "label": "储物容量",
          "value": "107 公升"
        },
        {
          "label": "拉出式抽屉",
          "value": "23 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "9 厘米"
        },
        {
          "label": "长度",
          "value": "89 厘米"
        },
        {
          "label": "净重",
          "value": "19.33 公斤"
        },
        {
          "label": "容量",
          "value": "39.6 公升"
        },
        {
          "label": "重量",
          "value": "20.50 公斤"
        },
        {
          "label": "宽度",
          "value": "47 厘米"
        }
      ],
      "materials": [
        {
          "label": "侧板/ 抽屉前挡板",
          "value": "刨花板, 纸制贴膜, 塑料封边"
        },
        {
          "label": "顶板/ 背面轨道/ 底板",
          "value": "刨花板, 纸制贴膜"
        },
        {
          "label": "背板/ 抽屉侧板/ 抽屉后挡板",
          "value": "刨花板"
        },
        {
          "label": "抽屉底板",
          "value": "纤维板"
        }
      ],
      "environmentNote": "安全警示！ 倾倒风险 - 本产品必须安全固定。 请使用合适的螺丝和螺栓。 如果无法确定，请咨询专业人士。 该产品提供了解决方案，需要将其固定在墙壁上才能一次打开多个抽屉。 该抽屉可以放12条折叠的长裤或20件T恤。",
      "careInstructions": [
        "用湿布擦净",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请将家具固定在墙面上以防倾倒，保持干燥通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20562834",
    "name": "奶油白五斗柜",
    "category": "柜类",
    "typeName": "五斗抽屉柜",
    "storeName": "慕光家居官方店",
    "subtitle": "抽屉柜风格简约，功能时尚，可出色融入大多数家…",
    "price": 799,
    "tags": [
      "柜类",
      "3D",
      "包邮",
      "96%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/20562834-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20562834-1.webp",
      "/assets/products/ikea/20562834-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "70x43x108 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 柜类系列",
      "articleCode": "205.628.34",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "深度",
          "value": "43 厘米"
        },
        {
          "label": "抽屉深度（内部）",
          "value": "33 厘米"
        },
        {
          "label": "高度",
          "value": "108 厘米"
        },
        {
          "label": "宽度",
          "value": "70 厘米"
        },
        {
          "label": "抽屉宽度（内部）",
          "value": "61.4 厘米"
        },
        {
          "label": "储物容量",
          "value": "122 公升"
        },
        {
          "label": "拉出式抽屉",
          "value": "20 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "11 厘米"
        },
        {
          "label": "长度",
          "value": "111 厘米"
        },
        {
          "label": "净重",
          "value": "19.83 公斤"
        },
        {
          "label": "容量",
          "value": "51.8 公升"
        },
        {
          "label": "重量",
          "value": "21.60 公斤"
        },
        {
          "label": "宽度",
          "value": "44 厘米"
        }
      ],
      "materials": [
        {
          "label": "顶板/ 侧板/ 挂杆/ 底座/ 背面轨道/ 背板/ 上背板/ 抽屉前挡板",
          "value": "刨花板, 纸制贴膜, 塑料封边"
        },
        {
          "label": "抽屉侧板/ 抽屉后挡板",
          "value": "刨花板, 塑料贴膜, 纸制贴膜"
        },
        {
          "label": "抽屉底板",
          "value": "纤维板, 纸制贴膜, 丙烯酸漆"
        }
      ],
      "environmentNote": "安全警示！ 倾倒风险 - 本产品必须安全固定。 请使用合适的螺丝和螺栓。 如果无法确定，请咨询专业人士。 此产品提供了解决方案，不使用抽屉时，可保持抽屉制动不滑落。 这意味着，当你在打开第一个抽屉的情况再打开第二个抽屉时，第一个抽屉将自动关上。 这款抽屉柜大约可以存放60件中号T恤。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请将家具固定在墙面上以防倾倒，保持干燥通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-30293723",
    "name": "钢制白色斗柜",
    "category": "柜类",
    "typeName": "三斗抽屉柜",
    "storeName": "栖木生活家居店",
    "subtitle": "抽屉柜的侧面可兼作实用的把手，因此易于使用、…",
    "price": 179,
    "tags": [
      "柜类",
      "3D",
      "包邮",
      "99%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/30293723-1.webp",
    "galleryImages": [
      "/assets/products/ikea/30293723-1.webp",
      "/assets/products/ikea/30293723-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "55x36x62 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 柜类系列",
      "articleCode": "302.937.23",
      "designer": "David Wahl",
      "dimensions": [
        {
          "label": "宽度",
          "value": "55 厘米"
        },
        {
          "label": "深度",
          "value": "36 厘米"
        },
        {
          "label": "高度",
          "value": "62 厘米"
        },
        {
          "label": "抽屉深度（内部）",
          "value": "29 厘米"
        },
        {
          "label": "抽屉宽度（内部）",
          "value": "49 厘米"
        },
        {
          "label": "家具下方自由高度",
          "value": "3 厘米"
        },
        {
          "label": "储物容量",
          "value": "69 公升"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "10 厘米"
        },
        {
          "label": "长度",
          "value": "76 厘米"
        },
        {
          "label": "净重",
          "value": "5.23 公斤"
        },
        {
          "label": "容量",
          "value": "30.5 公升"
        },
        {
          "label": "重量",
          "value": "6.19 公斤"
        },
        {
          "label": "宽度",
          "value": "40 厘米"
        }
      ],
      "materials": [
        {
          "label": "框架/ 抽屉档",
          "value": "钢, 钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "顶板/ 十字支撑",
          "value": "钢, 环氧/聚酯粉末涂层"
        },
        {
          "label": "抽屉/ 环/ 护角/ 脚",
          "value": "聚丙烯塑料"
        },
        {
          "label": "垫圈",
          "value": "聚酰胺塑料"
        }
      ],
      "environmentNote": "这款抽屉柜大约可以存放45件中号T恤。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请将家具固定在墙面上以防倾倒，保持干燥通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-30561669",
    "name": "复古白三斗柜",
    "category": "柜类",
    "typeName": "三斗抽屉柜",
    "storeName": "原木森活家居馆",
    "subtitle": "这款三斗抽屉柜采用简约传统设计，可满足基本的…",
    "price": 699,
    "tags": [
      "柜类",
      "3D",
      "包邮",
      "98%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/30561669-1.webp",
    "galleryImages": [
      "/assets/products/ikea/30561669-1.webp",
      "/assets/products/ikea/30561669-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "86x78 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 柜类系列",
      "articleCode": "305.616.69",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "深度",
          "value": "41 厘米"
        },
        {
          "label": "抽屉深度（内部）",
          "value": "33 厘米"
        },
        {
          "label": "家具下方自由高度",
          "value": "11 厘米"
        },
        {
          "label": "高度",
          "value": "78 厘米"
        },
        {
          "label": "宽度",
          "value": "86 厘米"
        },
        {
          "label": "抽屉宽度（内部）",
          "value": "71 厘米"
        },
        {
          "label": "储物容量",
          "value": "98 公升"
        },
        {
          "label": "拉出式抽屉",
          "value": "21.9 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "12 厘米"
        },
        {
          "label": "长度",
          "value": "93 厘米"
        },
        {
          "label": "净重",
          "value": "23.72 公斤"
        },
        {
          "label": "容量",
          "value": "49.9 公升"
        },
        {
          "label": "重量",
          "value": "25.35 公斤"
        },
        {
          "label": "宽度",
          "value": "44 厘米"
        }
      ],
      "materials": [
        {
          "label": "顶板/ 侧板/ 抽屉前挡板",
          "value": "刨花板, 纸制贴膜, 塑料封边"
        },
        {
          "label": "支腿",
          "value": "纤维板, 纸制贴膜"
        },
        {
          "label": "背板/ 顶杆/ 背面轨道/ 底杆",
          "value": "刨花板, 纸制贴膜"
        },
        {
          "label": "抽屉侧板/ 抽屉后挡板",
          "value": "刨花板, 塑料贴膜"
        }
      ],
      "environmentNote": "安全警示！ 倾倒风险 - 本产品必须安全固定。 请使用合适的螺丝和螺栓。 如果无法确定，请咨询专业人士。 该产品提供了解决方案，需要将其固定在墙壁上才能一次打开多个抽屉。 在将抽屉柜固定到墙上之前，一次只能打开一个抽屉。 这款抽屉柜大约可以存放75件中号T恤。 为防止刮擦表面，可搭配（需另购）。",
      "careInstructions": [
        "用布块沾中性清洁剂充分擦洗",
        "再用干净的抹布擦干。"
      ],
      "careNote": "请将家具固定在墙面上以防倾倒，保持干燥通风。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-80420243",
    "name": "云朵绒毛地毯",
    "category": "家纺",
    "typeName": "地毯",
    "storeName": "几间北欧家居店",
    "subtitle": "这款地毯非常柔软、温暖和舒适，无论铺在地板上…",
    "price": 79.99,
    "tags": [
      "家纺",
      "3D",
      "包邮",
      "100%好评",
      "近期下单300+"
    ],
    "imageUrl": "/assets/products/ikea/80420243-1.webp",
    "galleryImages": [
      "/assets/products/ikea/80420243-1.webp",
      "/assets/products/ikea/80420243-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "55x85 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 家纺系列",
      "articleCode": "804.202.43",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "85 厘米"
        },
        {
          "label": "宽度",
          "value": "55 厘米"
        },
        {
          "label": "面积",
          "value": "0.39 平方米"
        },
        {
          "label": "密度",
          "value": "1370 克/平方米"
        },
        {
          "label": "绒头长",
          "value": "21 毫米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "2 厘米"
        },
        {
          "label": "长度",
          "value": "85 厘米"
        },
        {
          "label": "净重",
          "value": "0.57 公斤"
        },
        {
          "label": "容量",
          "value": "7.0 公升"
        },
        {
          "label": "重量",
          "value": "0.57 公斤"
        },
        {
          "label": "宽度",
          "value": "55 厘米"
        }
      ],
      "materials": [
        {
          "label": "使用面",
          "value": "100%聚酯纤维（至少80%再生材料）"
        },
        {
          "label": "背衬",
          "value": "100 %聚酯纤维（100%再生材料）"
        }
      ],
      "environmentNote": "如在地板上使用，可搭配1只 。如有需要请修剪或折叠。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。",
        "勿熨烫"
      ],
      "careNote": "建议按洗护标签清洗，地毯可定期吸尘并避免暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-90642804",
    "name": "黑白牛皮纹地毯",
    "category": "家纺",
    "typeName": "地毯",
    "storeName": "慕光家居官方店",
    "subtitle": "这款多功能地毯印有牛皮纹理图案，可轻松融入现…",
    "price": 499,
    "tags": [
      "家纺",
      "3D",
      "包邮",
      "97%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/90642804-1.webp",
    "galleryImages": [
      "/assets/products/ikea/90642804-1.webp",
      "/assets/products/ikea/90642804-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "黑色",
        "primaryHex": "#000000",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "180x210 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 家纺系列",
      "articleCode": "906.428.04",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "210 厘米"
        },
        {
          "label": "宽度",
          "value": "180 厘米"
        },
        {
          "label": "面积",
          "value": "2.56 平方米"
        },
        {
          "label": "密度",
          "value": "1140 克/平方米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "7 厘米"
        },
        {
          "label": "长度",
          "value": "51 厘米"
        },
        {
          "label": "净重",
          "value": "2.89 公斤"
        },
        {
          "label": "容量",
          "value": "12.3 公升"
        },
        {
          "label": "重量",
          "value": "3.20 公斤"
        },
        {
          "label": "宽度",
          "value": "36 厘米"
        }
      ],
      "materials": [
        {
          "label": "使用面/ 背衬",
          "value": "100 %聚酯纤维（100%再生材料）"
        },
        {
          "label": "内层",
          "value": "100%合成橡胶"
        }
      ],
      "environmentNote": "本产品经过测试，适合家庭使用。 使用防滑垫，能够降低滑倒风险，提高舒适度，可放在整个地毯下方。 本款地毯需要另购1块防滑垫（165x235cm）。如有需要请修剪。 这款地毯可机洗。 这款地毯可用滚筒式烘干机烘干。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。",
        "勿熨烫"
      ],
      "careNote": "建议按洗护标签清洗，地毯可定期吸尘并避免暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00532126",
    "name": "仿羊皮毛地毯",
    "category": "家纺",
    "typeName": "地毯",
    "storeName": "栖木生活家居店",
    "subtitle": "羊皮的外观和质感总是备受喜爱",
    "price": 99.99,
    "tags": [
      "家纺",
      "3D",
      "包邮",
      "97%好评",
      "近期下单300+"
    ],
    "imageUrl": "/assets/products/ikea/00532126-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00532126-1.webp",
      "/assets/products/ikea/00532126-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "55x85 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 家纺系列",
      "articleCode": "005.321.26",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "面积",
          "value": "0.39 平方米"
        },
        {
          "label": "长度",
          "value": "85 厘米"
        },
        {
          "label": "密度",
          "value": "1300 克/平方米"
        },
        {
          "label": "宽度",
          "value": "55 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "2 厘米"
        },
        {
          "label": "长度",
          "value": "85 厘米"
        },
        {
          "label": "净重",
          "value": "0.53 公斤"
        },
        {
          "label": "容量",
          "value": "7.0 公升"
        },
        {
          "label": "重量",
          "value": "0.53 公斤"
        },
        {
          "label": "宽度",
          "value": "55 厘米"
        }
      ],
      "materials": [
        {
          "label": "使用面",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        },
        {
          "label": "背衬",
          "value": "100%合成橡胶"
        },
        {
          "label": "背面",
          "value": "100 %聚酯纤维（100%再生材料）"
        }
      ],
      "environmentNote": "如在地板上使用，可搭配1只 。如有需要请修剪或折叠。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。",
        "勿熨烫"
      ],
      "careNote": "建议按洗护标签清洗，地毯可定期吸尘并避免暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10622942",
    "name": "彩绘羊毛地毯",
    "category": "家纺",
    "typeName": "地毯",
    "storeName": "原木森活家居馆",
    "subtitle": "这款羊毛地毯带有丰富色彩和俏皮图案，营造出鲜…",
    "price": 1999,
    "tags": [
      "家纺",
      "3D",
      "包邮",
      "97%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/10622942-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10622942-1.webp",
      "/assets/products/ikea/10622942-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "155x220 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 家纺系列",
      "articleCode": "106.229.42",
      "designer": "I Holtermann/I Leander Berg",
      "dimensions": [
        {
          "label": "面积",
          "value": "3.40 平方米"
        },
        {
          "label": "长度",
          "value": "220 厘米"
        },
        {
          "label": "宽度",
          "value": "155 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "11 厘米"
        },
        {
          "label": "长度",
          "value": "57 厘米"
        },
        {
          "label": "净重",
          "value": "4.94 公斤"
        },
        {
          "label": "容量",
          "value": "26.3 公升"
        },
        {
          "label": "重量",
          "value": "5.30 公斤"
        },
        {
          "label": "宽度",
          "value": "42 厘米"
        }
      ],
      "materials": [
        {
          "label": "使用面",
          "value": "100%羊毛"
        },
        {
          "label": "经",
          "value": "100%棉"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "晾置和使用吸尘器清洁，有助于消除新地毯的异味。",
        "不能水洗",
        "勿漂白",
        "勿滚筒烘干"
      ],
      "careNote": "建议按洗护标签清洗，地毯可定期吸尘并避免暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00339732",
    "name": "复古花纹靠垫",
    "category": "家纺",
    "typeName": "靠垫",
    "storeName": "几间北欧家居店",
    "subtitle": "灵感来自于瑞典家庭和马车上使用的传统羊毛刺绣…",
    "price": 149,
    "tags": [
      "家纺",
      "3D",
      "包邮",
      "96%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/00339732-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00339732-1.webp",
      "/assets/products/ikea/00339732-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "40x65 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 家纺系列",
      "articleCode": "003.397.32",
      "designer": "Eva Lundgreen",
      "dimensions": [
        {
          "label": "长度",
          "value": "40 厘米"
        },
        {
          "label": "宽度",
          "value": "65 厘米"
        },
        {
          "label": "填料重量",
          "value": "900 克"
        },
        {
          "label": "总重量",
          "value": "1250 克"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "13 厘米"
        },
        {
          "label": "长度",
          "value": "63 厘米"
        },
        {
          "label": "净重",
          "value": "1.25 公斤"
        },
        {
          "label": "容量",
          "value": "31.5 公升"
        },
        {
          "label": "重量",
          "value": "1.25 公斤"
        },
        {
          "label": "宽度",
          "value": "40 厘米"
        }
      ],
      "materials": [
        {
          "label": "外层面料/ 内层面料",
          "value": "100%棉"
        },
        {
          "label": "绣花",
          "value": "100%聚酯纤维"
        },
        {
          "label": "填料",
          "value": "100%鸭毛。"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒常温烘干，温度不超过80°C。",
        "勿熨烫"
      ],
      "careNote": "建议按洗护标签清洗，地毯可定期吸尘并避免暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00624588",
    "name": "米色印花靠垫",
    "category": "家纺",
    "typeName": "靠垫",
    "storeName": "慕光家居官方店",
    "subtitle": "靠垫采用中性米色底面，饰以白色刺绣，触感丰富…",
    "price": 99.99,
    "tags": [
      "家纺",
      "3D",
      "包邮",
      "99%好评",
      "近期下单120+"
    ],
    "imageUrl": "/assets/products/ikea/00624588-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00624588-1.webp",
      "/assets/products/ikea/00624588-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "40x58 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 家纺系列",
      "articleCode": "006.245.88",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "填料重量",
          "value": "600 克"
        },
        {
          "label": "长度",
          "value": "40 厘米"
        },
        {
          "label": "宽度",
          "value": "58 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "17 厘米"
        },
        {
          "label": "长度",
          "value": "58 厘米"
        },
        {
          "label": "净重",
          "value": "0.89 公斤"
        },
        {
          "label": "容量",
          "value": "39.4 公升"
        },
        {
          "label": "重量",
          "value": "0.89 公斤"
        },
        {
          "label": "宽度",
          "value": "40 厘米"
        }
      ],
      "materials": [
        {
          "label": "面料/ 内层面料",
          "value": "100 %聚酯纤维（100%再生材料）"
        },
        {
          "label": "填料",
          "value": "70 %实心聚酯纤维（100%再生材料）, 30%聚酯——中空纤维（100%再生材料）"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。",
        "勿熨烫"
      ],
      "careNote": "建议按洗护标签清洗，地毯可定期吸尘并避免暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00625267",
    "name": "圆形云朵靠垫",
    "category": "家纺",
    "typeName": "靠垫",
    "storeName": "栖木生活家居店",
    "subtitle": "靠垫采用圆形设计，由柔软、带褶的米色丝绒面料…",
    "price": 49.99,
    "tags": [
      "家纺",
      "3D",
      "包邮",
      "99%好评",
      "近期下单120+"
    ],
    "imageUrl": "/assets/products/ikea/00625267-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00625267-1.webp",
      "/assets/products/ikea/00625267-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "38 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 家纺系列",
      "articleCode": "006.252.67",
      "designer": "Maria Vinka",
      "dimensions": [
        {
          "label": "直径",
          "value": "38 厘米"
        },
        {
          "label": "填料重量",
          "value": "220 克"
        },
        {
          "label": "总重量",
          "value": "318 克"
        }
      ],
      "packaging": [
        {
          "label": "直径",
          "value": "38 厘米"
        },
        {
          "label": "长度",
          "value": "14 厘米"
        },
        {
          "label": "净重",
          "value": "0.32 公斤"
        },
        {
          "label": "容量",
          "value": "15.9 公升"
        },
        {
          "label": "重量",
          "value": "0.32 公斤"
        }
      ],
      "materials": [
        {
          "label": "面料",
          "value": "100 %聚酯纤维（100%再生材料）"
        },
        {
          "label": "填料",
          "value": "100%聚酯——中空纤维（100%再生材料）"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。",
        "勿熨烫"
      ],
      "careNote": "建议按洗护标签清洗，地毯可定期吸尘并避免暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00627191",
    "name": "冰蓝针织盖毯",
    "category": "家纺",
    "typeName": "毯子",
    "storeName": "原木森活家居馆",
    "subtitle": "蓝色系毯子",
    "price": 99.99,
    "tags": [
      "家纺",
      "3D",
      "包邮",
      "97%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/00627191-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00627191-1.webp",
      "/assets/products/ikea/00627191-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "140x190 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 家纺系列",
      "articleCode": "006.271.91",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "190 厘米"
        },
        {
          "label": "宽度",
          "value": "140 厘米"
        }
      ],
      "packaging": [
        {
          "label": "直径",
          "value": "13 厘米"
        },
        {
          "label": "长度",
          "value": "36 厘米"
        },
        {
          "label": "净重",
          "value": "0.86 公斤"
        },
        {
          "label": "容量",
          "value": "4.8 公升"
        },
        {
          "label": "重量",
          "value": "0.89 公斤"
        }
      ],
      "materials": [
        {
          "label": "毛圈",
          "value": "100%粘胶纤维/人造丝"
        },
        {
          "label": "经/ 纬",
          "value": "100%棉"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒常温烘干，温度不超过80°C。",
        "可熨烫，温度不超过150°C。"
      ],
      "careNote": "建议按洗护标签清洗，地毯可定期吸尘并避免暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10582111",
    "name": "暖黄休闲盖毯",
    "category": "家纺",
    "typeName": "休闲毯",
    "storeName": "几间北欧家居店",
    "subtitle": "深黄色系休闲毯",
    "price": 79.99,
    "tags": [
      "家纺",
      "3D",
      "包邮",
      "100%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/10582111-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10582111-1.webp",
      "/assets/products/ikea/10582111-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "黄色",
        "primaryHex": "#FFDB00",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "130x170 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 家纺系列",
      "articleCode": "105.821.11",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "宽度",
          "value": "130 厘米"
        },
        {
          "label": "长度",
          "value": "170 厘米"
        }
      ],
      "packaging": [
        {
          "label": "直径",
          "value": "12 厘米"
        },
        {
          "label": "长度",
          "value": "28 厘米"
        },
        {
          "label": "净重",
          "value": "0.52 公斤"
        },
        {
          "label": "容量",
          "value": "3.2 公升"
        },
        {
          "label": "重量",
          "value": "0.54 公斤"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100 %聚酯纤维（100%再生材料）"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "最大收缩范围4%",
        "可机洗，水温不超过30°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。"
      ],
      "careNote": "建议按洗护标签清洗，地毯可定期吸尘并避免暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-60598647",
    "name": "雾蓝抓绒盖毯",
    "category": "家纺",
    "typeName": "休闲毯",
    "storeName": "慕光家居官方店",
    "subtitle": "这条亮蓝色抓绒休闲毯质地非常柔软、易于打理，…",
    "price": 19.99,
    "tags": [
      "家纺",
      "3D",
      "包邮",
      "97%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/60598647-1.webp",
    "galleryImages": [
      "/assets/products/ikea/60598647-1.webp",
      "/assets/products/ikea/60598647-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "蓝色",
        "primaryHex": "#0058A3",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "130x170 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 家纺系列",
      "articleCode": "605.986.47",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "宽度",
          "value": "130 厘米"
        },
        {
          "label": "长度",
          "value": "170 厘米"
        }
      ],
      "packaging": [
        {
          "label": "直径",
          "value": "12 厘米"
        },
        {
          "label": "长度",
          "value": "29 厘米"
        },
        {
          "label": "净重",
          "value": "0.46 公斤"
        },
        {
          "label": "容量",
          "value": "3.2 公升"
        },
        {
          "label": "重量",
          "value": "0.46 公斤"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选标准洗涤程序。",
        "勿漂白",
        "勿滚筒烘干",
        "勿熨烫"
      ],
      "careNote": "建议按洗护标签清洗，地毯可定期吸尘并避免暴晒。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-40277355",
    "name": "纯白瓷餐具套装",
    "category": "餐厨",
    "typeName": "餐具18件",
    "storeName": "栖木生活家居店",
    "subtitle": "以耐用的长石瓷制成，可以轻松满足日常用餐和派…",
    "price": 349,
    "tags": [
      "餐厨",
      "3D",
      "包邮",
      "99%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/40277355-1.webp",
    "galleryImages": [
      "/assets/products/ikea/40277355-1.webp",
      "/assets/products/ikea/40277355-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "餐具 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 餐厨系列",
      "articleCode": "402.773.55",
      "designer": "Susan Pryke",
      "dimensions": [
        {
          "label": "规格",
          "value": "餐具18件"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "28 厘米"
        },
        {
          "label": "长度",
          "value": "31 厘米"
        },
        {
          "label": "净重",
          "value": "9.01 公斤"
        },
        {
          "label": "容量",
          "value": "23.8 公升"
        },
        {
          "label": "重量",
          "value": "9.84 公斤"
        },
        {
          "label": "宽度",
          "value": "28 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "长石瓷"
        }
      ],
      "environmentNote": "首次使用前，请清洗本品。 含有： 盘（25x25cm），碟（18x18cm）和深盘（20x20cm），每样6件。",
      "careInstructions": [
        "可用于微波炉。",
        "可用于洗碗机"
      ],
      "careNote": "首次使用前请清洗，避免使用钢丝球等硬质清洁工具。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-80572439",
    "name": "烟灰釉面餐具",
    "category": "餐厨",
    "typeName": "餐具10件",
    "storeName": "原木森活家居馆",
    "subtitle": "布置不同用餐场合的理想餐具",
    "price": 199,
    "tags": [
      "餐厨",
      "3D",
      "包邮",
      "98%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/80572439-1.webp",
    "galleryImages": [
      "/assets/products/ikea/80572439-1.webp",
      "/assets/products/ikea/80572439-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "餐具 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 餐厨系列",
      "articleCode": "805.724.39",
      "designer": "Maria Vinka",
      "dimensions": [
        {
          "label": "规格",
          "value": "餐具10件"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "21 厘米"
        },
        {
          "label": "长度",
          "value": "28 厘米"
        },
        {
          "label": "净重",
          "value": "4.76 公斤"
        },
        {
          "label": "容量",
          "value": "16.2 公升"
        },
        {
          "label": "重量",
          "value": "5.51 公斤"
        },
        {
          "label": "宽度",
          "value": "28 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "石瓷, 彩釉"
        }
      ],
      "environmentNote": "包含：2个盘子（直径26cm）、2个边盘（直径20cm）、2个碗（直径16cm，高6cm）、2个碗（直径12cm，高5cm）和2个深盘（直径23cm）。",
      "careInstructions": [
        "可用于微波炉。",
        "可用于洗碗机"
      ],
      "careNote": "首次使用前请清洗，避免使用钢丝球等硬质清洁工具。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00592436",
    "name": "胡桃木纹餐具",
    "category": "餐厨",
    "typeName": "餐具2件",
    "storeName": "几间北欧家居店",
    "subtitle": "采用个性化设计，具有经典隽永的品质，对细节精…",
    "price": 49.99,
    "tags": [
      "餐厨",
      "3D",
      "包邮",
      "100%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/00592436-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00592436-1.webp",
      "/assets/products/ikea/00592436-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "褐色",
        "primaryHex": "#814820",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "31 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 餐厨系列",
      "articleCode": "005.924.36",
      "designer": "Ola Wihlborg",
      "dimensions": [
        {
          "label": "长度",
          "value": "31 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "3 厘米"
        },
        {
          "label": "长度",
          "value": "33 厘米"
        },
        {
          "label": "净重",
          "value": "0.05 公斤"
        },
        {
          "label": "容量",
          "value": "1.0 公升"
        },
        {
          "label": "重量",
          "value": "0.12 公斤"
        },
        {
          "label": "宽度",
          "value": "11 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "实心胡桃木, 上油"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "只可手洗。",
        "定期涂抹植物油，可延长产品使用寿命。"
      ],
      "careNote": "首次使用前请清洗，避免使用钢丝球等硬质清洁工具。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10632111",
    "name": "深胡桃木餐具",
    "category": "餐厨",
    "typeName": "餐具2件",
    "storeName": "慕光家居官方店",
    "subtitle": "餐具由深胡桃木制成，风格简约时尚，比例协调，…",
    "price": 99.99,
    "tags": [
      "餐厨",
      "3D",
      "包邮",
      "99%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/10632111-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10632111-1.webp",
      "/assets/products/ikea/10632111-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "褐色",
        "primaryHex": "#814820",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "餐具 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 餐厨系列",
      "articleCode": "106.321.11",
      "designer": "Mikael Axelsson",
      "dimensions": [
        {
          "label": "长度",
          "value": "16 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "2 厘米"
        },
        {
          "label": "长度",
          "value": "24 厘米"
        },
        {
          "label": "净重",
          "value": "0.11 公斤"
        },
        {
          "label": "容量",
          "value": "0.8 公升"
        },
        {
          "label": "重量",
          "value": "0.16 公斤"
        },
        {
          "label": "宽度",
          "value": "15 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "实心胡桃木, 上油"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "只可手洗。",
        "定期涂抹植物油，可延长产品使用寿命。"
      ],
      "careNote": "首次使用前请清洗，避免使用钢丝球等硬质清洁工具。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20602514",
    "name": "灰蓝铸铝煎锅",
    "category": "餐厨",
    "typeName": "煎锅",
    "storeName": "栖木生活家居店",
    "subtitle": "这款现代风格的灰蓝色铸铝煎锅有两个导流口，采…",
    "price": 149,
    "tags": [
      "餐厨",
      "3D",
      "包邮",
      "98%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/20602514-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20602514-1.webp",
      "/assets/products/ikea/20602514-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "黑色",
        "primaryHex": "#000000",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "28 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 餐厨系列",
      "articleCode": "206.025.14",
      "designer": "Henrik Preutz",
      "dimensions": [
        {
          "label": "直径",
          "value": "28 厘米"
        },
        {
          "label": "高度",
          "value": "5 厘米"
        },
        {
          "label": "长度（含把手）",
          "value": "51 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "8 厘米"
        },
        {
          "label": "长度",
          "value": "51 厘米"
        },
        {
          "label": "净重",
          "value": "0.95 公斤"
        },
        {
          "label": "容量",
          "value": "12.9 公升"
        },
        {
          "label": "重量",
          "value": "1.01 公斤"
        },
        {
          "label": "宽度",
          "value": "31 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材料",
          "value": "铝, 三甲氧基苯基硅烷、甲基三甲氧基硅烷和二氧化硅的共聚物涂层, 三甲氧基苯基硅烷、甲基三甲氧基硅烷和二氧化硅的共聚物涂层, 硅树脂漆"
        },
        {
          "label": "手柄",
          "value": "实心橡胶木, 亚麻子油"
        },
        {
          "label": "圆盘",
          "value": "不锈钢"
        },
        {
          "label": "螺钉",
          "value": "不锈钢, 环氧树脂涂层"
        }
      ],
      "environmentNote": "仅可使用无锋利边缘的木质或者塑料材质的烹饪用具。 本产品的不粘涂层不含聚四氟乙烯(PTFE)或其他全氟和多氟烷基物质(PFAS)。 首次使用前，请清洗本品。 避免过快加热干燥的空煎锅，尤其是使用电磁炉的快速加热功能时，因为这会导致锅变形并对涂层的不粘性能产生不良影响。",
      "careInstructions": [
        "只可手洗。",
        "适用于燃气炉",
        "适用于电磁炉",
        "适用于玻璃陶瓷炉"
      ],
      "careNote": "首次使用前请清洗，避免使用钢丝球等硬质清洁工具。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-60614529",
    "name": "组合不粘煎锅",
    "category": "餐厨",
    "typeName": "煎锅",
    "storeName": "原木森活家居馆",
    "subtitle": "这款煎锅由三个部分组成，可助你轻松快速地烹制…",
    "price": 99.99,
    "tags": [
      "餐厨",
      "3D",
      "包邮",
      "98%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/60614529-1.webp",
    "galleryImages": [
      "/assets/products/ikea/60614529-1.webp",
      "/assets/products/ikea/60614529-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "22x19 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 餐厨系列",
      "articleCode": "606.145.29",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "22 厘米"
        },
        {
          "label": "宽度",
          "value": "19 厘米"
        },
        {
          "label": "长度（含把手）",
          "value": "39 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "5 厘米"
        },
        {
          "label": "长度",
          "value": "40 厘米"
        },
        {
          "label": "净重",
          "value": "0.56 公斤"
        },
        {
          "label": "容量",
          "value": "4.0 公升"
        },
        {
          "label": "重量",
          "value": "0.60 公斤"
        },
        {
          "label": "宽度",
          "value": "20 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材料",
          "value": "铝, 三甲氧基苯基硅烷、甲基三甲氧基硅烷和二氧化硅的共聚物涂层, 硅树脂漆"
        },
        {
          "label": "手柄/ 圆盘",
          "value": "不锈钢"
        }
      ],
      "environmentNote": "首次使用前，请清洗本品。 仅可使用无锋利边缘的木质或者塑料材质的烹饪用具。 本产品的不粘涂层不含聚四氟乙烯(PTFE)或其他全氟和多氟烷基物质(PFAS)。 避免过快加热干燥的空煎锅，尤其是使用电磁炉的快速加热功能时，因为这会导致锅变形并对涂层的不粘性能产生不良影响。",
      "careInstructions": [
        "只可手洗。",
        "适用于燃气炉",
        "适用于电磁炉",
        "适用于玻璃陶瓷炉"
      ],
      "careNote": "首次使用前请清洗，避免使用钢丝球等硬质清洁工具。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20581154",
    "name": "轻便不粘煎锅",
    "category": "餐厨",
    "typeName": "煎锅",
    "storeName": "几间北欧家居店",
    "subtitle": "这款轻便的煎锅具有不粘涂层，可防止食物粘附在…",
    "price": 29.99,
    "tags": [
      "餐厨",
      "3D",
      "包邮",
      "100%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/20581154-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20581154-1.webp",
      "/assets/products/ikea/20581154-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "黑色",
        "primaryHex": "#000000",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "24 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 餐厨系列",
      "articleCode": "205.811.54",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "直径",
          "value": "24 厘米"
        },
        {
          "label": "高度",
          "value": "4 厘米"
        },
        {
          "label": "长度（含把手）",
          "value": "39 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "5 厘米"
        },
        {
          "label": "长度",
          "value": "39 厘米"
        },
        {
          "label": "净重",
          "value": "0.43 公斤"
        },
        {
          "label": "容量",
          "value": "5.0 公升"
        },
        {
          "label": "重量",
          "value": "0.46 公斤"
        },
        {
          "label": "宽度",
          "value": "24 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材料",
          "value": "铝, 三甲氧基苯基硅烷、甲基三甲氧基硅烷和二氧化硅的共聚物涂层, 硅树脂漆"
        },
        {
          "label": "手柄",
          "value": "石碳酸塑料"
        },
        {
          "label": "挡火件",
          "value": "铝"
        },
        {
          "label": "铆钉",
          "value": "铝, 不锈钢"
        },
        {
          "label": "螺钉/ 底部",
          "value": "不锈钢"
        }
      ],
      "environmentNote": "仅可使用无锋利边缘的木质或者塑料材质的烹饪用具。 本产品的不粘涂层不含聚四氟乙烯(PTFE)或其他全氟和多氟烷基物质(PFAS)。 铝制主体（至少70%为再生材料）。 首次使用前，请清洗本品。 避免过快加热干燥的空煎锅，尤其是使用电磁炉的快速加热功能时，因为这会导致锅变形并对涂层的不粘性能产生不良影响。",
      "careInstructions": [
        "只可手洗。",
        "适用于燃气炉",
        "适用于电磁炉",
        "适用于玻璃陶瓷炉"
      ],
      "careNote": "首次使用前请清洗，避免使用钢丝球等硬质清洁工具。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00582767",
    "name": "森绿北欧马克杯",
    "category": "餐厨",
    "typeName": "大杯",
    "storeName": "慕光家居官方店",
    "subtitle": "餐具的设计灵感源自北欧自然风光，具有经典隽永…",
    "price": 24.99,
    "tags": [
      "餐厨",
      "3D",
      "包邮",
      "96%好评",
      "近期下单300+"
    ],
    "imageUrl": "/assets/products/ikea/00582767-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00582767-1.webp",
      "/assets/products/ikea/00582767-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "绿色",
        "primaryHex": "#3B7D22",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "45 厘升"
    ],
    "specs": {
      "seriesCode": "生活美学 · 餐厨系列",
      "articleCode": "005.827.67",
      "designer": "Sarah Fager",
      "dimensions": [
        {
          "label": "高度",
          "value": "7 厘米"
        },
        {
          "label": "容量",
          "value": "45 厘升"
        },
        {
          "label": "直径",
          "value": "14 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "7 厘米"
        },
        {
          "label": "长度",
          "value": "16 厘米"
        },
        {
          "label": "净重",
          "value": "0.36 公斤"
        },
        {
          "label": "容量",
          "value": "1.5 公升"
        },
        {
          "label": "重量",
          "value": "0.36 公斤"
        },
        {
          "label": "宽度",
          "value": "14 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "石瓷"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "可用于微波炉。",
        "可用于洗碗机"
      ],
      "careNote": "首次使用前请清洗，避免使用钢丝球等硬质清洁工具。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00597523",
    "name": "咖啡豆玻璃杯",
    "category": "餐厨",
    "typeName": "杯",
    "storeName": "栖木生活家居店",
    "subtitle": "玻璃杯上饰有俏皮有趣的咖啡豆和咖啡树叶图案，…",
    "price": 24.99,
    "tags": [
      "餐厨",
      "3D",
      "包邮",
      "100%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/00597523-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00597523-1.webp",
      "/assets/products/ikea/00597523-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "黄色",
        "primaryHex": "#FFDB00",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "黑色",
        "primaryHex": "#000000",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "30 厘升"
    ],
    "specs": {
      "seriesCode": "生活美学 · 餐厨系列",
      "articleCode": "005.975.23",
      "designer": "Jing Qian",
      "dimensions": [
        {
          "label": "净含量/包装数量",
          "value": "2 件"
        },
        {
          "label": "容量",
          "value": "30 厘升"
        },
        {
          "label": "高度",
          "value": "11 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "8 厘米"
        },
        {
          "label": "长度",
          "value": "17 厘米"
        },
        {
          "label": "净重",
          "value": "0.56 公斤"
        },
        {
          "label": "容量",
          "value": "1.6 公升"
        },
        {
          "label": "重量",
          "value": "0.61 公斤"
        },
        {
          "label": "宽度",
          "value": "11 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "钢化玻璃"
        }
      ],
      "environmentNote": "钢化玻璃请轻拿轻放。如果出现破损、裂痕或碎裂，切勿使用，并避免暴露于可能导致突然破裂的急剧温度变化。 请避免将钢化玻璃暴露在急剧的温度变化中，例如将热饮料倒入冷玻璃杯中。 玻璃容易破碎；为了延长钢化玻璃的使用寿命，请保持其表面无划痕，例如避免使用钢丝球或与洗碗机中的餐具发生摩擦。 首次使用前，请清洗本品。",
      "careInstructions": [
        "可用于微波炉。",
        "可用于洗碗机"
      ],
      "careNote": "首次使用前请清洗，避免使用钢丝球等硬质清洁工具。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20350648",
    "name": "哑光石瓷马克杯",
    "category": "餐厨",
    "typeName": "大杯",
    "storeName": "原木森活家居馆",
    "subtitle": "哑光釉面石瓷材质，别具个性",
    "price": 9.99,
    "tags": [
      "餐厨",
      "3D",
      "包邮",
      "100%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/20350648-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20350648-1.webp",
      "/assets/products/ikea/20350648-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "30 厘升"
    ],
    "specs": {
      "seriesCode": "生活美学 · 餐厨系列",
      "articleCode": "203.506.48",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "高度",
          "value": "9 厘米"
        },
        {
          "label": "容量",
          "value": "30 厘升"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "9 厘米"
        },
        {
          "label": "长度",
          "value": "12 厘米"
        },
        {
          "label": "净重",
          "value": "0.31 公斤"
        },
        {
          "label": "容量",
          "value": "0.9 公升"
        },
        {
          "label": "重量",
          "value": "0.31 公斤"
        },
        {
          "label": "宽度",
          "value": "9 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "石瓷, 彩釉"
        }
      ],
      "environmentNote": "首次使用前，请清洗本品。",
      "careInstructions": [
        "可用于微波炉。",
        "可用于洗碗机"
      ],
      "careNote": "首次使用前请清洗，避免使用钢丝球等硬质清洁工具。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-60327948",
    "name": "高挑玻璃花瓶",
    "category": "装饰",
    "typeName": "花瓶",
    "storeName": "几间北欧家居店",
    "subtitle": "这款大花瓶由多年从事玻璃产品制作艺术的能工巧…",
    "price": 129,
    "tags": [
      "装饰",
      "3D",
      "包邮",
      "96%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/60327948-1.webp",
    "galleryImages": [
      "/assets/products/ikea/60327948-1.webp",
      "/assets/products/ikea/60327948-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "45 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 装饰系列",
      "articleCode": "603.279.48",
      "designer": "Susan Pryke",
      "dimensions": [
        {
          "label": "高度",
          "value": "45 厘米"
        },
        {
          "label": "直径",
          "value": "18 厘米"
        }
      ],
      "packaging": [
        {
          "label": "直径",
          "value": "21 厘米"
        },
        {
          "label": "长度",
          "value": "45 厘米"
        },
        {
          "label": "净重",
          "value": "2.82 公斤"
        },
        {
          "label": "容量",
          "value": "15.1 公升"
        },
        {
          "label": "重量",
          "value": "3.15 公斤"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "玻璃"
        }
      ],
      "environmentNote": "玻璃原本就是一种易碎的材料，即使是对那些壁厚、结实的产品而言，也要始终小心轻放。 在坚硬的表面拿起、移动和放下花瓶时或用石子等装饰物填充时，需特别小心。 以安全的方式将其用作花瓶或装饰。 请注意，蜡烛产生的热量或花瓶内的石头等尖锐物品可能导致玻璃破裂。 这种产品中的材料可以回收利用。 请查看你所在社区的回收规则，以及附…",
      "careInstructions": [
        "用湿布擦净"
      ],
      "careNote": "请避免阳光直射与潮湿环境，清洁时用软布轻拭。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00537671",
    "name": "奶白艺术花瓶",
    "category": "装饰",
    "typeName": "花瓶",
    "storeName": "慕光家居官方店",
    "subtitle": "花瓶由Lisa Hilland设计，灵感源自…",
    "price": 199,
    "tags": [
      "装饰",
      "3D",
      "包邮",
      "100%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/00537671-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00537671-1.webp",
      "/assets/products/ikea/00537671-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "20 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 装饰系列",
      "articleCode": "005.376.71",
      "designer": "Lisa Hilland",
      "dimensions": [
        {
          "label": "直径",
          "value": "10 厘米"
        },
        {
          "label": "高度",
          "value": "20 厘米"
        },
        {
          "label": "长度",
          "value": "22 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "10 厘米"
        },
        {
          "label": "长度",
          "value": "23 厘米"
        },
        {
          "label": "净重",
          "value": "1.52 公斤"
        },
        {
          "label": "容量",
          "value": "4.6 公升"
        },
        {
          "label": "重量",
          "value": "1.54 公斤"
        },
        {
          "label": "宽度",
          "value": "20 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "玻璃"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "用湿布擦净"
      ],
      "careNote": "请避免阳光直射与潮湿环境，清洁时用软布轻拭。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00611048",
    "name": "森绿简约花瓶",
    "category": "装饰",
    "typeName": "花瓶",
    "storeName": "栖木生活家居店",
    "subtitle": "这款花瓶造型简洁隽永，有三种尺寸可选",
    "price": 19.99,
    "tags": [
      "装饰",
      "3D",
      "包邮",
      "97%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/00611048-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00611048-1.webp",
      "/assets/products/ikea/00611048-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "绿色",
        "primaryHex": "#3B7D22",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "15 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 装饰系列",
      "articleCode": "006.110.48",
      "designer": "Mikael Axelsson",
      "dimensions": [
        {
          "label": "直径",
          "value": "8 厘米"
        },
        {
          "label": "高度",
          "value": "15 厘米"
        }
      ],
      "packaging": [
        {
          "label": "直径",
          "value": "8 厘米"
        },
        {
          "label": "长度",
          "value": "15 厘米"
        },
        {
          "label": "净重",
          "value": "0.26 公斤"
        },
        {
          "label": "容量",
          "value": "0.8 公升"
        },
        {
          "label": "重量",
          "value": "0.26 公斤"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "玻璃（100%再生材料）"
        }
      ],
      "environmentNote": "这种产品中的材料可以回收利用。 请查看你所在社区的回收规则，以及附近地区是否有回收设施。",
      "careInstructions": [
        "用湿布擦净",
        "只可手洗。"
      ],
      "careNote": "请避免阳光直射与潮湿环境，清洁时用软布轻拭。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00637604",
    "name": "雾蓝釉面花瓶",
    "category": "装饰",
    "typeName": "花瓶",
    "storeName": "原木森活家居馆",
    "subtitle": "在漂亮的花瓶里插上鲜花，可以令日子瞬间鲜活起…",
    "price": 39.99,
    "tags": [
      "装饰",
      "3D",
      "包邮",
      "97%好评",
      "近期下单1k+"
    ],
    "imageUrl": "/assets/products/ikea/00637604-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00637604-1.webp",
      "/assets/products/ikea/00637604-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "蓝色",
        "primaryHex": "#0058A3",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "22 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 装饰系列",
      "articleCode": "006.376.04",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "高度",
          "value": "22 厘米"
        },
        {
          "label": "直径",
          "value": "12 厘米"
        }
      ],
      "packaging": [
        {
          "label": "直径",
          "value": "12 厘米"
        },
        {
          "label": "长度",
          "value": "22 厘米"
        },
        {
          "label": "净重",
          "value": "0.90 公斤"
        },
        {
          "label": "容量",
          "value": "2.6 公升"
        },
        {
          "label": "重量",
          "value": "0.90 公斤"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "石瓷, 彩釉"
        }
      ],
      "environmentNote": "这种产品中的材料可以回收利用。 请查看你所在社区的回收规则，以及附近地区是否有回收设施。",
      "careInstructions": [
        "只可手洗。"
      ],
      "careNote": "请避免阳光直射与潮湿环境，清洁时用软布轻拭。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20256622",
    "name": "八格拼贴相框",
    "category": "装饰",
    "typeName": "8格拼贴相框",
    "storeName": "几间北欧家居店",
    "subtitle": "白色系相框",
    "price": 69.99,
    "tags": [
      "装饰",
      "3D",
      "包邮",
      "96%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/20256622-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20256622-1.webp",
      "/assets/products/ikea/20256622-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "13x18 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 装饰系列",
      "articleCode": "202.566.22",
      "designer": "Monika Mulder",
      "dimensions": [
        {
          "label": "宽度",
          "value": "55 厘米"
        },
        {
          "label": "高度",
          "value": "58 厘米"
        },
        {
          "label": "画宽",
          "value": "13 厘米"
        },
        {
          "label": "画长",
          "value": "18 厘米"
        },
        {
          "label": "框架，纵深",
          "value": "2 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "3 厘米"
        },
        {
          "label": "长度",
          "value": "58 厘米"
        },
        {
          "label": "净重",
          "value": "0.84 公斤"
        },
        {
          "label": "容量",
          "value": "8.1 公升"
        },
        {
          "label": "重量",
          "value": "1.09 公斤"
        },
        {
          "label": "宽度",
          "value": "56 厘米"
        }
      ],
      "materials": [
        {
          "label": "框架",
          "value": "ABS塑料（至少20%回收材料）"
        },
        {
          "label": "前挡板",
          "value": "聚苯乙烯塑料"
        }
      ],
      "environmentNote": "前挡板的两侧均覆盖塑料薄膜，使用前应将其去除。 安全警示！ 掉落危险——为降低本产品掉落的风险，请务必将其牢固固定。 请使用合适的螺丝和螺栓。 如有任何疑问，请咨询专业人员。",
      "careInstructions": [
        "用干布块擦净。"
      ],
      "careNote": "请避免阳光直射与潮湿环境，清洁时用软布轻拭。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-80459122",
    "name": "纯白极简相框",
    "category": "装饰",
    "typeName": "画框",
    "storeName": "慕光家居官方店",
    "subtitle": "搭配你心爱的照片作为装饰",
    "price": 39.99,
    "tags": [
      "装饰",
      "3D",
      "包邮",
      "98%好评",
      "近期下单300+"
    ],
    "imageUrl": "/assets/products/ikea/80459122-1.webp",
    "galleryImages": [
      "/assets/products/ikea/80459122-1.webp",
      "/assets/products/ikea/80459122-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "25x25 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 装饰系列",
      "articleCode": "804.591.22",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "无底衬画，宽度",
          "value": "25 厘米"
        },
        {
          "label": "无底衬画，高度",
          "value": "25 厘米"
        },
        {
          "label": "带底衬画，宽度",
          "value": "13 厘米"
        },
        {
          "label": "带底衬画，高度",
          "value": "13 厘米"
        },
        {
          "label": "底衬开口，宽",
          "value": "12 厘米"
        },
        {
          "label": "底衬开口，高",
          "value": "12 厘米"
        },
        {
          "label": "框架宽度",
          "value": "27 厘米"
        },
        {
          "label": "框架高度",
          "value": "27 厘米"
        },
        {
          "label": "框架，纵深",
          "value": "6 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "6 厘米"
        },
        {
          "label": "长度",
          "value": "27 厘米"
        },
        {
          "label": "净重",
          "value": "0.81 公斤"
        },
        {
          "label": "容量",
          "value": "4.3 公升"
        },
        {
          "label": "重量",
          "value": "0.82 公斤"
        },
        {
          "label": "宽度",
          "value": "27 厘米"
        }
      ],
      "materials": [
        {
          "label": "裱画纸",
          "value": "纸"
        },
        {
          "label": "框架/ 内框",
          "value": "纤维板, 纸制贴膜"
        },
        {
          "label": "前挡板",
          "value": "聚苯乙烯塑料"
        }
      ],
      "environmentNote": "如果使用衬纸，此画框适合放置尺寸为13x13cm的图片；如果不使用衬纸，则适合放置尺寸为25x25cm的图片。 含裱画卡纸。 此衬纸不含酸，因此不会变黄。 前挡板的两侧均覆盖塑料薄膜，使用前应将其去除。 安全警示！ 掉落危险——为降低本产品掉落的风险，请务必将其牢固固定。 请使用合适的螺丝和螺栓。 如有任何疑问，请咨询…",
      "careInstructions": [
        "可用抹布清洁。"
      ],
      "careNote": "请避免阳光直射与潮湿环境，清洁时用软布轻拭。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10594331",
    "name": "灰绿花纹相框",
    "category": "装饰",
    "typeName": "画框",
    "storeName": "栖木生活家居店",
    "subtitle": "框架的图案存在细微的差异，令每一个框架都成为…",
    "price": 49.99,
    "tags": [
      "装饰",
      "3D",
      "包邮",
      "97%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/10594331-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10594331-1.webp",
      "/assets/products/ikea/10594331-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "绿色",
        "primaryHex": "#3B7D22",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "30x40 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 装饰系列",
      "articleCode": "105.943.31",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "框架高度",
          "value": "50 厘米"
        },
        {
          "label": "框架宽度",
          "value": "40 厘米"
        },
        {
          "label": "底衬开口，高",
          "value": "29 厘米"
        },
        {
          "label": "底衬开口，宽",
          "value": "20 厘米"
        },
        {
          "label": "带底衬画，高度",
          "value": "30 厘米"
        },
        {
          "label": "带底衬画，宽度",
          "value": "21 厘米"
        },
        {
          "label": "无底衬画，高度",
          "value": "40 厘米"
        },
        {
          "label": "无底衬画，宽度",
          "value": "30 厘米"
        },
        {
          "label": "框架，纵深",
          "value": "2.5 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "3 厘米"
        },
        {
          "label": "长度",
          "value": "49 厘米"
        },
        {
          "label": "净重",
          "value": "1.40 公斤"
        },
        {
          "label": "容量",
          "value": "5.0 公升"
        },
        {
          "label": "重量",
          "value": "1.48 公斤"
        },
        {
          "label": "宽度",
          "value": "39 厘米"
        }
      ],
      "materials": [
        {
          "label": "框架",
          "value": "纤维板, 纸制贴膜"
        },
        {
          "label": "前挡板",
          "value": "聚苯乙烯塑料"
        },
        {
          "label": "裱画纸",
          "value": "纸"
        }
      ],
      "environmentNote": "如果使用衬纸，此画框适合放置尺寸为21x30cm的图片；如果不使用衬纸，则适合放置尺寸为30x40cm的图片。 含裱画卡纸。 此衬纸不含酸，因此不会变黄。 前挡板的两侧均覆盖塑料薄膜，使用前应将其去除。 不含用于墙壁安装的螺丝。本店推荐使用。产品需另购。 不同的墙壁材料需要使用不同类型的固定装置。使用与您家的墙壁相符的…",
      "careInstructions": [
        "可用抹布清洁。"
      ],
      "careNote": "请避免阳光直射与潮湿环境，清洁时用软布轻拭。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00610044",
    "name": "奶黄玻璃烛台",
    "category": "装饰",
    "typeName": "蜡烛台",
    "storeName": "原木森活家居馆",
    "subtitle": "这款吹制小圆蜡烛台由技艺精湛的玻璃吹制工匠精…",
    "price": 29.99,
    "tags": [
      "装饰",
      "3D",
      "包邮",
      "99%好评",
      "近期下单120+"
    ],
    "imageUrl": "/assets/products/ikea/00610044-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00610044-1.webp",
      "/assets/products/ikea/00610044-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "11 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 装饰系列",
      "articleCode": "006.100.44",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "直径",
          "value": "9 厘米"
        },
        {
          "label": "高度",
          "value": "11 厘米"
        }
      ],
      "packaging": [
        {
          "label": "直径",
          "value": "10 厘米"
        },
        {
          "label": "长度",
          "value": "11 厘米"
        },
        {
          "label": "净重",
          "value": "0.55 公斤"
        },
        {
          "label": "容量",
          "value": "0.8 公升"
        },
        {
          "label": "重量",
          "value": "0.55 公斤"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "玻璃"
        }
      ],
      "environmentNote": "专门用于小圆蜡烛和金属杯托蜡烛。",
      "careInstructions": [
        "只可手洗。"
      ],
      "careNote": "请避免阳光直射与潮湿环境，清洁时用软布轻拭。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10608502",
    "name": "手作吹制烛台",
    "category": "装饰",
    "typeName": "蜡烛台",
    "storeName": "几间北欧家居店",
    "subtitle": "这款吹制蜡烛台由Lisa Hilland设计…",
    "price": 24.99,
    "tags": [
      "装饰",
      "3D",
      "包邮",
      "96%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/10608502-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10608502-1.webp",
      "/assets/products/ikea/10608502-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "5 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 装饰系列",
      "articleCode": "106.085.02",
      "designer": "Lisa Hilland",
      "dimensions": [
        {
          "label": "直径",
          "value": "7 厘米"
        },
        {
          "label": "高度",
          "value": "5 厘米"
        }
      ],
      "packaging": [
        {
          "label": "直径",
          "value": "7 厘米"
        },
        {
          "label": "长度",
          "value": "5 厘米"
        },
        {
          "label": "净重",
          "value": "0.17 公斤"
        },
        {
          "label": "容量",
          "value": "0.2 公升"
        },
        {
          "label": "重量",
          "value": "0.18 公斤"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "玻璃"
        }
      ],
      "environmentNote": "仅可使用直径不超过6厘米且高度不超过2.5厘米的蜡烛。",
      "careInstructions": [
        "使用温水清洗表面，可以轻松清除硬蜡。"
      ],
      "careNote": "请避免阳光直射与潮湿环境，清洁时用软布轻拭。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10636374",
    "name": "简约木质烛台",
    "category": "装饰",
    "typeName": "蜡烛台",
    "storeName": "慕光家居官方店",
    "subtitle": "经典简约之美，散发着浪漫气息",
    "price": 39.99,
    "tags": [
      "装饰",
      "3D",
      "包邮",
      "99%好评",
      "近期下单300+"
    ],
    "imageUrl": "/assets/products/ikea/10636374-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10636374-1.webp",
      "/assets/products/ikea/10636374-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "11 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 装饰系列",
      "articleCode": "106.363.74",
      "designer": "Anna-Maria Nilsson",
      "dimensions": [
        {
          "label": "高度",
          "value": "11 厘米"
        },
        {
          "label": "直径",
          "value": "11 厘米"
        }
      ],
      "packaging": [
        {
          "label": "直径",
          "value": "11 厘米"
        },
        {
          "label": "长度",
          "value": "11 厘米"
        },
        {
          "label": "净重",
          "value": "0.43 公斤"
        },
        {
          "label": "容量",
          "value": "1.1 公升"
        },
        {
          "label": "重量",
          "value": "0.43 公斤"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "石瓷, 色釉"
        }
      ],
      "environmentNote": "仅可使用直径不超过6cm且高度不超过8cm的蜡烛。",
      "careInstructions": [
        "只可手洗。",
        "使用温水清洗表面，可以轻松清除硬蜡。"
      ],
      "careNote": "请避免阳光直射与潮湿环境，清洁时用软布轻拭。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00576040",
    "name": "蓝白条纹毛巾",
    "category": "卫浴",
    "typeName": "毛巾",
    "storeName": "栖木生活家居店",
    "subtitle": "我们都喜欢条纹",
    "price": 19.99,
    "tags": [
      "卫浴",
      "3D",
      "包邮",
      "96%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/00576040-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00576040-1.webp",
      "/assets/products/ikea/00576040-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "蓝色",
        "primaryHex": "#0058A3",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "40x70 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 卫浴系列",
      "articleCode": "005.760.40",
      "designer": "Darja Nordberg",
      "dimensions": [
        {
          "label": "长度",
          "value": "70 厘米"
        },
        {
          "label": "宽度",
          "value": "40 厘米"
        },
        {
          "label": "面积",
          "value": "0.28 平方米"
        },
        {
          "label": "重量",
          "value": "400 克/平方米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "1 厘米"
        },
        {
          "label": "长度",
          "value": "24 厘米"
        },
        {
          "label": "净重",
          "value": "0.12 公斤"
        },
        {
          "label": "容量",
          "value": "0.5 公升"
        },
        {
          "label": "重量",
          "value": "0.12 公斤"
        },
        {
          "label": "宽度",
          "value": "21 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100%棉"
        }
      ],
      "environmentNote": "每平方米克数（g/m2）是表示布料表面密度的单位。毛巾的表面密度越高，吸水能力越强。毛巾的表面密度越低，干燥速度越快。 毛巾在一次水洗之后，吸水性会达到其本身可达到的峰值。 有多种颜色可选。 有多种尺寸选择使用柔软剂可能会降低毛巾的吸水能力。",
      "careInstructions": [
        "最大缩水幅度6%。",
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒常温烘干，温度不超过80°C。"
      ],
      "careNote": "建议 40℃ 以下机洗，悬挂通风晾干，避免长时间潮湿。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00614495",
    "name": "华夫格纹毛巾",
    "category": "卫浴",
    "typeName": "毛巾",
    "storeName": "原木森活家居馆",
    "subtitle": "毛巾采用华夫格纹面料，质地轻盈（265克/平…",
    "price": 19.99,
    "tags": [
      "卫浴",
      "3D",
      "包邮",
      "99%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/00614495-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00614495-1.webp",
      "/assets/products/ikea/00614495-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "40x70 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 卫浴系列",
      "articleCode": "006.144.95",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "70 厘米"
        },
        {
          "label": "宽度",
          "value": "40 厘米"
        },
        {
          "label": "面积",
          "value": "0.28 平方米"
        },
        {
          "label": "重量",
          "value": "265 克/平方米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "0 厘米"
        },
        {
          "label": "长度",
          "value": "25 厘米"
        },
        {
          "label": "净重",
          "value": "0.09 公斤"
        },
        {
          "label": "容量",
          "value": "0.2 公升"
        },
        {
          "label": "重量",
          "value": "0.09 公斤"
        },
        {
          "label": "宽度",
          "value": "20 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100%棉"
        }
      ],
      "environmentNote": "至少含有50%再生棉。",
      "careInstructions": [
        "最大缩水幅度8%。",
        "使用柔软剂可能会降低毛巾的吸水能力。",
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "使用之前清洗可提高吸水性。"
      ],
      "careNote": "建议 40℃ 以下机洗，悬挂通风晾干，避免长时间潮湿。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00658205",
    "name": "灰绿拼色毛巾",
    "category": "卫浴",
    "typeName": "毛巾",
    "storeName": "几间北欧家居店",
    "subtitle": "色彩缤纷的毛巾可以为你的浴室增添活力，彰显个…",
    "price": 19.99,
    "tags": [
      "卫浴",
      "3D",
      "包邮",
      "98%好评",
      "近期下单120+"
    ],
    "imageUrl": "/assets/products/ikea/00658205-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00658205-1.webp",
      "/assets/products/ikea/00658205-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "绿色",
        "primaryHex": "#3B7D22",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "40x70 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 卫浴系列",
      "articleCode": "006.582.05",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "面积",
          "value": "0.28 平方米"
        },
        {
          "label": "长度",
          "value": "70 厘米"
        },
        {
          "label": "重量",
          "value": "400 克/平方米"
        },
        {
          "label": "宽度",
          "value": "40 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "0 厘米"
        },
        {
          "label": "长度",
          "value": "70 厘米"
        },
        {
          "label": "净重",
          "value": "0.11 公斤"
        },
        {
          "label": "容量",
          "value": "1.1 公升"
        },
        {
          "label": "重量",
          "value": "0.11 公斤"
        },
        {
          "label": "宽度",
          "value": "40 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100%棉"
        }
      ],
      "environmentNote": "一次洗涤后吸收能力即提高。 使用柔软剂可能会降低毛巾的吸水能力。 有多种颜色可选。 有多种尺寸选择每平方米克数（g/m2）是表示布料表面密度的单位。毛巾的表面密度越高，吸水能力越强。毛巾的表面密度越低，干燥速度越快。 请用剪刀剪掉松散的毛圈。 避免拉扯它们，因为这会损坏织物。",
      "careInstructions": [
        "最大缩水幅度6%。",
        "使用柔软剂可能会降低毛巾的吸水能力。",
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "勿漂白"
      ],
      "careNote": "建议 40℃ 以下机洗，悬挂通风晾干，避免长时间潮湿。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00614481",
    "name": "华夫格纹浴巾",
    "category": "卫浴",
    "typeName": "浴巾",
    "storeName": "慕光家居官方店",
    "subtitle": "毛巾采用华夫格纹面料，质地轻盈（265克/平…",
    "price": 49.99,
    "tags": [
      "卫浴",
      "3D",
      "包邮",
      "100%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/00614481-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00614481-1.webp",
      "/assets/products/ikea/00614481-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "70x140 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 卫浴系列",
      "articleCode": "006.144.81",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "140 厘米"
        },
        {
          "label": "宽度",
          "value": "70 厘米"
        },
        {
          "label": "面积",
          "value": "0.98 平方米"
        },
        {
          "label": "重量",
          "value": "265 克/平方米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "2 厘米"
        },
        {
          "label": "长度",
          "value": "37 厘米"
        },
        {
          "label": "净重",
          "value": "0.31 公斤"
        },
        {
          "label": "容量",
          "value": "1.7 公升"
        },
        {
          "label": "重量",
          "value": "0.31 公斤"
        },
        {
          "label": "宽度",
          "value": "25 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100%棉"
        }
      ],
      "environmentNote": "至少含有50%再生棉。",
      "careInstructions": [
        "最大缩水幅度8%。",
        "使用柔软剂可能会降低毛巾的吸水能力。",
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "使用之前清洗可提高吸水性。"
      ],
      "careNote": "建议 40℃ 以下机洗，悬挂通风晾干，避免长时间潮湿。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20628910",
    "name": "柔粉亲肤浴巾",
    "category": "卫浴",
    "typeName": "浴巾",
    "storeName": "栖木生活家居店",
    "subtitle": "毛巾品质出色，触感舒适",
    "price": 79.99,
    "tags": [
      "卫浴",
      "3D",
      "包邮",
      "98%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/20628910-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20628910-1.webp",
      "/assets/products/ikea/20628910-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "粉红色",
        "primaryHex": "#FFB8C3",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "70x140 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 卫浴系列",
      "articleCode": "206.289.10",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "140 厘米"
        },
        {
          "label": "宽度",
          "value": "70 厘米"
        },
        {
          "label": "面积",
          "value": "0.98 平方米"
        },
        {
          "label": "重量",
          "value": "650 克/平方米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "5 厘米"
        },
        {
          "label": "长度",
          "value": "35 厘米"
        },
        {
          "label": "净重",
          "value": "0.64 公斤"
        },
        {
          "label": "容量",
          "value": "4.4 公升"
        },
        {
          "label": "重量",
          "value": "0.64 公斤"
        },
        {
          "label": "宽度",
          "value": "25 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100%棉"
        }
      ],
      "environmentNote": "本产品设计及材料经过优化，可经受频繁使用和洗涤，适用于小型酒店、旅馆及民宿。 毛巾在一次水洗之后，吸水性会达到其本身可达到的峰值。 每平方米克数（g/m2）是表示布料表面密度的单位。毛巾的表面密度越高，吸水能力越强。毛巾的表面密度越低，干燥速度越快。 有多种颜色可选。 备有不同的尺寸。",
      "careInstructions": [
        "最大缩水幅度6%。",
        "使用柔软剂可能会降低毛巾的吸水能力。",
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "使用之前清洗可提高吸水性。"
      ],
      "careNote": "建议 40℃ 以下机洗，悬挂通风晾干，避免长时间潮湿。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10586345",
    "name": "烟灰吸水浴巾",
    "category": "卫浴",
    "typeName": "浴巾",
    "storeName": "原木森活家居馆",
    "subtitle": "灰色毛巾由100%棉制成",
    "price": 14.99,
    "tags": [
      "卫浴",
      "3D",
      "包邮",
      "100%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/10586345-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10586345-1.webp",
      "/assets/products/ikea/10586345-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "55x120 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 卫浴系列",
      "articleCode": "105.863.45",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "120 厘米"
        },
        {
          "label": "宽度",
          "value": "55 厘米"
        },
        {
          "label": "面积",
          "value": "0.66 平方米"
        },
        {
          "label": "重量",
          "value": "295 克/平方米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "2 厘米"
        },
        {
          "label": "长度",
          "value": "32 厘米"
        },
        {
          "label": "净重",
          "value": "0.22 公斤"
        },
        {
          "label": "容量",
          "value": "1.3 公升"
        },
        {
          "label": "重量",
          "value": "0.22 公斤"
        },
        {
          "label": "宽度",
          "value": "20 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "100%棉"
        }
      ],
      "environmentNote": "每平方米克数（g/m2）是表示布料表面密度的单位。毛巾的表面密度越高，吸水能力越强。毛巾的表面密度越低，干燥速度越快。 毛巾在一次水洗之后，吸水性会达到其本身可达到的峰值。 备有不同的尺寸。 本产品设计及材料经过优化，可经受频繁使用和洗涤，适用于小型酒店、旅馆及民宿。",
      "careInstructions": [
        "最大缩水幅度8%。",
        "可机洗，水温不超过60°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒常温烘干，温度不超过80°C。"
      ],
      "careNote": "建议 40℃ 以下机洗，悬挂通风晾干，避免长时间潮湿。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-80509787",
    "name": "烟灰绒毛地垫",
    "category": "卫浴",
    "typeName": "浴室地垫",
    "storeName": "几间北欧家居店",
    "subtitle": "浴室地垫的绒毛由100%聚酯纤维（其中90%…",
    "price": 9.99,
    "tags": [
      "卫浴",
      "3D",
      "包邮",
      "99%好评",
      "近期下单800+"
    ],
    "imageUrl": "/assets/products/ikea/80509787-1.webp",
    "galleryImages": [
      "/assets/products/ikea/80509787-1.webp",
      "/assets/products/ikea/80509787-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "灰色",
        "primaryHex": "#949494",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "40x60 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 卫浴系列",
      "articleCode": "805.097.87",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "60 厘米"
        },
        {
          "label": "宽度",
          "value": "40 厘米"
        },
        {
          "label": "面积",
          "value": "0.24 平方米"
        },
        {
          "label": "重量",
          "value": "1050 克/平方米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "1 厘米"
        },
        {
          "label": "长度",
          "value": "60 厘米"
        },
        {
          "label": "净重",
          "value": "0.27 公斤"
        },
        {
          "label": "容量",
          "value": "1.4 公升"
        },
        {
          "label": "重量",
          "value": "0.27 公斤"
        },
        {
          "label": "宽度",
          "value": "40 厘米"
        }
      ],
      "materials": [
        {
          "label": "绒毛",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        },
        {
          "label": "背衬",
          "value": "50%天然/50%合成乳胶"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。",
        "勿熨烫"
      ],
      "careNote": "建议 40℃ 以下机洗，悬挂通风晾干，避免长时间潮湿。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00606018",
    "name": "暖米加厚地垫",
    "category": "卫浴",
    "typeName": "浴室地垫",
    "storeName": "慕光家居官方店",
    "subtitle": "这款厚实的绒毛浴室地垫由再生聚酯纤维制成，双…",
    "price": 49.99,
    "tags": [
      "卫浴",
      "3D",
      "包邮",
      "99%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/00606018-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00606018-1.webp",
      "/assets/products/ikea/00606018-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "40x60 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 卫浴系列",
      "articleCode": "006.060.18",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "面积",
          "value": "0.24 平方米"
        },
        {
          "label": "长度",
          "value": "60 厘米"
        },
        {
          "label": "重量",
          "value": "1560 克/平方米"
        },
        {
          "label": "宽度",
          "value": "40 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "2 厘米"
        },
        {
          "label": "长度",
          "value": "61 厘米"
        },
        {
          "label": "净重",
          "value": "0.41 公斤"
        },
        {
          "label": "容量",
          "value": "4.7 公升"
        },
        {
          "label": "重量",
          "value": "0.41 公斤"
        },
        {
          "label": "宽度",
          "value": "41 厘米"
        }
      ],
      "materials": [
        {
          "label": "绒毛",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        },
        {
          "label": "衬料",
          "value": "50%天然/50%合成乳胶"
        }
      ],
      "environmentNote": "本产品设计及材料经过优化，可经受频繁使用和洗涤，适用于小型酒店、旅馆及民宿。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。",
        "勿熨烫"
      ],
      "careNote": "建议 40℃ 以下机洗，悬挂通风晾干，避免长时间潮湿。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00611963",
    "name": "森绿花朵地垫",
    "category": "卫浴",
    "typeName": "浴室地垫",
    "storeName": "栖木生活家居店",
    "subtitle": "这款厚实的浴室地垫饰有花朵图案，当你步入浴室…",
    "price": 49.99,
    "tags": [
      "卫浴",
      "3D",
      "包邮",
      "96%好评",
      "近期下单120+"
    ],
    "imageUrl": "/assets/products/ikea/00611963-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00611963-1.webp",
      "/assets/products/ikea/00611963-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "绿色",
        "primaryHex": "#3B7D22",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "60x65 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 卫浴系列",
      "articleCode": "006.119.63",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "面积",
          "value": "0.30 平方米"
        },
        {
          "label": "长度",
          "value": "60 厘米"
        },
        {
          "label": "重量",
          "value": "1320 克/平方米"
        },
        {
          "label": "宽度",
          "value": "65 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "2 厘米"
        },
        {
          "label": "长度",
          "value": "65 厘米"
        },
        {
          "label": "净重",
          "value": "0.46 公斤"
        },
        {
          "label": "容量",
          "value": "7.8 公升"
        },
        {
          "label": "重量",
          "value": "0.46 公斤"
        },
        {
          "label": "宽度",
          "value": "60 厘米"
        }
      ],
      "materials": [
        {
          "label": "绒面",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        },
        {
          "label": "基材布料",
          "value": "100%聚酯纤维（至少80%再生材料）"
        },
        {
          "label": "背衬",
          "value": "50%天然/50%合成乳胶"
        }
      ],
      "environmentNote": "符合环保与安全标准，详细信息请参考商品说明。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。",
        "勿熨烫"
      ],
      "careNote": "建议 40℃ 以下机洗，悬挂通风晾干，避免长时间潮湿。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-50628975",
    "name": "暖橙儿童漱口杯",
    "category": "卫浴",
    "typeName": "杯",
    "storeName": "原木森活家居馆",
    "subtitle": "这款杯子的造型专为孩子的小手而设计，方便他们…",
    "price": 19.99,
    "tags": [
      "卫浴",
      "3D",
      "包邮",
      "98%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/50628975-1.webp",
    "galleryImages": [
      "/assets/products/ikea/50628975-1.webp",
      "/assets/products/ikea/50628975-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "橙色",
        "primaryHex": "#FF9A02",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "31 厘升"
    ],
    "specs": {
      "seriesCode": "生活美学 · 卫浴系列",
      "articleCode": "506.289.75",
      "designer": "Marta Krupińska",
      "dimensions": [
        {
          "label": "高度",
          "value": "8 厘米"
        },
        {
          "label": "容量",
          "value": "31 厘升"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "8 厘米"
        },
        {
          "label": "长度",
          "value": "19 厘米"
        },
        {
          "label": "净重",
          "value": "0.16 公斤"
        },
        {
          "label": "容量",
          "value": "1.3 公升"
        },
        {
          "label": "重量",
          "value": "0.17 公斤"
        },
        {
          "label": "宽度",
          "value": "8 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材质",
          "value": "聚丙烯塑料"
        }
      ],
      "environmentNote": "适用于3岁及以上年龄。",
      "careInstructions": [
        "按洗护标签说明清洗。"
      ],
      "careNote": "建议 40℃ 以下机洗，悬挂通风晾干，避免长时间潮湿。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00540664",
    "name": "蓝色鲨鱼玩偶",
    "category": "儿童",
    "typeName": "毛绒玩具",
    "storeName": "几间北欧家居店",
    "subtitle": "幼鲨出生后很快就能学会独立生存，但对于孩子们…",
    "price": 49.99,
    "tags": [
      "儿童",
      "3D",
      "包邮",
      "99%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/00540664-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00540664-1.webp",
      "/assets/products/ikea/00540664-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "蓝色",
        "primaryHex": "#0058A3",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "天蓝色",
        "primaryHex": "#77DDD0",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c2",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "55 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 儿童系列",
      "articleCode": "005.406.64",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "55 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "16 厘米"
        },
        {
          "label": "长度",
          "value": "55 厘米"
        },
        {
          "label": "净重",
          "value": "0.19 公斤"
        },
        {
          "label": "容量",
          "value": "15.0 公升"
        },
        {
          "label": "重量",
          "value": "0.20 公斤"
        },
        {
          "label": "宽度",
          "value": "17 厘米"
        }
      ],
      "materials": [
        {
          "label": "面料",
          "value": "100 %聚酯纤维"
        },
        {
          "label": "填料",
          "value": "100 %聚酯纤维 - 中空纤维（100%再生材料）"
        }
      ],
      "environmentNote": "建议年龄在12个月以上儿童使用。 适合搭配大号毛绒玩具。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选轻柔洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。",
        "勿熨烫"
      ],
      "careNote": "请由成人陪同使用，定期检查是否有松动或破损部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00597066",
    "name": "米黄软萌玩偶",
    "category": "儿童",
    "typeName": "毛绒玩具",
    "storeName": "慕光家居官方店",
    "subtitle": "可爱、柔软，大小适中，适合拥抱",
    "price": 29.99,
    "tags": [
      "儿童",
      "3D",
      "包邮",
      "96%好评",
      "近期下单300+"
    ],
    "imageUrl": "/assets/products/ikea/00597066-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00597066-1.webp",
      "/assets/products/ikea/00597066-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "21 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 儿童系列",
      "articleCode": "005.970.66",
      "designer": "Stina Lanneskog",
      "dimensions": [
        {
          "label": "长度",
          "value": "21 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "9 厘米"
        },
        {
          "label": "长度",
          "value": "22 厘米"
        },
        {
          "label": "净重",
          "value": "0.04 公斤"
        },
        {
          "label": "容量",
          "value": "1.7 公升"
        },
        {
          "label": "重量",
          "value": "0.04 公斤"
        },
        {
          "label": "宽度",
          "value": "10 厘米"
        }
      ],
      "materials": [
        {
          "label": "面料",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        },
        {
          "label": "填料",
          "value": "100%聚酯——中空纤维（100%再生材料）"
        }
      ],
      "environmentNote": "在孩子0岁时便可使用。 本产品上带有CE标识。 我们知道婴儿皮肤十分敏感。因此，我们在制作这款玩具时精心选择了柔软的材料和刺绣。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。",
        "勿熨烫"
      ],
      "careNote": "请由成人陪同使用，定期检查是否有松动或破损部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00606103",
    "name": "棕色猩猩玩偶",
    "category": "儿童",
    "typeName": "毛绒玩具",
    "storeName": "栖木生活家居店",
    "subtitle": "猩猩友善的外表非常惹人喜爱，让孩子们忍不住想…",
    "price": 14.99,
    "tags": [
      "儿童",
      "3D",
      "包邮",
      "97%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/00606103-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00606103-1.webp",
      "/assets/products/ikea/00606103-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "褐色",
        "primaryHex": "#814820",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "20 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 儿童系列",
      "articleCode": "006.061.03",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "20 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "4 厘米"
        },
        {
          "label": "长度",
          "value": "20 厘米"
        },
        {
          "label": "净重",
          "value": "0.02 公斤"
        },
        {
          "label": "容量",
          "value": "0.3 公升"
        },
        {
          "label": "重量",
          "value": "0.02 公斤"
        },
        {
          "label": "宽度",
          "value": "4 厘米"
        }
      ],
      "materials": [
        {
          "label": "面料",
          "value": "100 %聚酯纤维"
        },
        {
          "label": "填料",
          "value": "100 %聚酯纤维 - 中空纤维（100%再生材料）"
        }
      ],
      "environmentNote": "建议年龄在12个月以上儿童使用。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选标准洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。",
        "勿熨烫"
      ],
      "careNote": "请由成人陪同使用，定期检查是否有松动或破损部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-10578538",
    "name": "纯白泰迪熊玩偶",
    "category": "儿童",
    "typeName": "毛绒玩具",
    "storeName": "原木森活家居馆",
    "subtitle": "这条温顺毛绒绒的泰迪熊喜欢世间一切美好的人和…",
    "price": 49.99,
    "tags": [
      "儿童",
      "3D",
      "包邮",
      "100%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/10578538-1.webp",
    "galleryImages": [
      "/assets/products/ikea/10578538-1.webp",
      "/assets/products/ikea/10578538-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "29 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 儿童系列",
      "articleCode": "105.785.38",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "长度",
          "value": "29 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "13 厘米"
        },
        {
          "label": "长度",
          "value": "29 厘米"
        },
        {
          "label": "净重",
          "value": "0.12 公斤"
        },
        {
          "label": "容量",
          "value": "7.5 公升"
        },
        {
          "label": "重量",
          "value": "0.12 公斤"
        },
        {
          "label": "宽度",
          "value": "20 厘米"
        }
      ],
      "materials": [
        {
          "label": "面料",
          "value": "100 %聚酯纤维"
        },
        {
          "label": "填料",
          "value": "100 %聚酯纤维 - 中空纤维（100%再生材料）"
        }
      ],
      "environmentNote": "建议年龄在12个月以上儿童使用。 本产品上带有CE标识。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选轻柔洗涤程序。",
        "勿漂白",
        "滚筒低温烘干，温度不超过60°C。",
        "勿熨烫"
      ],
      "careNote": "请由成人陪同使用，定期检查是否有松动或破损部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-00641470",
    "name": "森绿儿童帐篷",
    "category": "儿童",
    "typeName": "儿童帐蓬",
    "storeName": "几间北欧家居店",
    "subtitle": "一个供孩子淘气玩乐的秘密小基地",
    "price": 129,
    "tags": [
      "儿童",
      "3D",
      "包邮",
      "98%好评",
      "近期下单200+"
    ],
    "imageUrl": "/assets/products/ikea/00641470-1.webp",
    "galleryImages": [
      "/assets/products/ikea/00641470-1.webp",
      "/assets/products/ikea/00641470-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "绿色",
        "primaryHex": "#3B7D22",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "儿童帐篷 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 儿童系列",
      "articleCode": "006.414.70",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "直径",
          "value": "98 厘米"
        },
        {
          "label": "高度",
          "value": "80 厘米"
        }
      ],
      "packaging": [
        {
          "label": "直径",
          "value": "55 厘米"
        },
        {
          "label": "长度",
          "value": "3 厘米"
        },
        {
          "label": "净重",
          "value": "0.66 公斤"
        },
        {
          "label": "容量",
          "value": "6.5 公升"
        },
        {
          "label": "重量",
          "value": "0.71 公斤"
        }
      ],
      "materials": [
        {
          "label": "面料",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        },
        {
          "label": "地面",
          "value": "100%聚乙烯"
        }
      ],
      "environmentNote": "适于18个月以上的孩子。 可搭配玩具隧道，只需把它推到帐篷上的开口处即可。",
      "careInstructions": [
        "手洗，水温不超过40°C。",
        "勿漂白",
        "勿滚筒烘干",
        "勿熨烫"
      ],
      "careNote": "请由成人陪同使用，定期检查是否有松动或破损部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-20581366",
    "name": "马戏团儿童帐篷",
    "category": "儿童",
    "typeName": "儿童帐蓬",
    "storeName": "慕光家居官方店",
    "subtitle": "一个供孩子淘气玩乐的秘密小基地",
    "price": 179,
    "tags": [
      "儿童",
      "3D",
      "包邮",
      "98%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/20581366-1.webp",
    "galleryImages": [
      "/assets/products/ikea/20581366-1.webp",
      "/assets/products/ikea/20581366-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "蓝色",
        "primaryHex": "#0058A3",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "红色",
        "primaryHex": "#F00F00",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c2",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "儿童帐篷 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 儿童系列",
      "articleCode": "205.813.66",
      "designer": "北欧设计团队",
      "dimensions": [
        {
          "label": "高度",
          "value": "120 厘米"
        },
        {
          "label": "直径",
          "value": "100 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "4 厘米"
        },
        {
          "label": "长度",
          "value": "54 厘米"
        },
        {
          "label": "净重",
          "value": "1.21 公斤"
        },
        {
          "label": "容量",
          "value": "12.5 公升"
        },
        {
          "label": "重量",
          "value": "1.27 公斤"
        },
        {
          "label": "宽度",
          "value": "54 厘米"
        }
      ],
      "materials": [
        {
          "label": "面料",
          "value": "100% 聚酯纤维（至少90%再生材料）"
        },
        {
          "label": "地面",
          "value": "100%聚乙烯"
        },
        {
          "label": "填料",
          "value": "100 %聚酯纤维 - 中空纤维"
        }
      ],
      "environmentNote": "适于18个月以上的孩子。 请勿在帐蓬内部或外部悬挂灯串、装饰品或其他物品，防止儿童在玩耍时被绊住。",
      "careInstructions": [
        "手洗，水温不超过40°C。",
        "勿漂白",
        "勿滚筒烘干",
        "勿熨烫"
      ],
      "careNote": "请由成人陪同使用，定期检查是否有松动或破损部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-80564463",
    "name": "苹果虫音乐玩具",
    "category": "儿童",
    "typeName": "音乐玩具",
    "storeName": "栖木生活家居店",
    "subtitle": "这只可爱的小苹果虫长着一条惹人喜爱的尾巴",
    "price": 59.99,
    "tags": [
      "儿童",
      "3D",
      "包邮",
      "100%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/80564463-1.webp",
    "galleryImages": [
      "/assets/products/ikea/80564463-1.webp",
      "/assets/products/ikea/80564463-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "绿色",
        "primaryHex": "#3B7D22",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "红色",
        "primaryHex": "#F00F00",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "音乐玩具 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 儿童系列",
      "articleCode": "805.644.63",
      "designer": "S Edholm/L Ullenius",
      "dimensions": [
        {
          "label": "规格",
          "value": "音乐玩具"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "11 厘米"
        },
        {
          "label": "长度",
          "value": "17 厘米"
        },
        {
          "label": "净重",
          "value": "0.15 公斤"
        },
        {
          "label": "容量",
          "value": "1.8 公升"
        },
        {
          "label": "重量",
          "value": "0.15 公斤"
        },
        {
          "label": "宽度",
          "value": "11 厘米"
        }
      ],
      "materials": [
        {
          "label": "面料",
          "value": "100%聚酯纤维（至少70%再生材料）"
        },
        {
          "label": "填料",
          "value": "100%聚酯——中空纤维（100%再生材料）"
        },
        {
          "label": "填料",
          "value": "100%聚酯纤维（至少80%再生材料）"
        },
        {
          "label": "乐器",
          "value": "100%尼龙, ABS塑料"
        }
      ],
      "environmentNote": "在孩子0岁时便可使用。 本产品上带有CE标识。 可搭配同系列的其他产品。",
      "careInstructions": [
        "可机洗，水温不超过40°C，应选轻柔洗涤程序。",
        "勿漂白",
        "勿滚筒烘干",
        "勿熨烫"
      ],
      "careNote": "请由成人陪同使用，定期检查是否有松动或破损部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-40319973",
    "name": "木质玩具厨房",
    "category": "儿童",
    "typeName": "玩具厨房",
    "storeName": "原木森活家居馆",
    "subtitle": "让小厨师的美梦成真",
    "price": 699,
    "tags": [
      "儿童",
      "3D",
      "包邮",
      "100%好评",
      "近期下单2k+"
    ],
    "imageUrl": "/assets/products/ikea/40319973-1.webp",
    "galleryImages": [
      "/assets/products/ikea/40319973-1.webp",
      "/assets/products/ikea/40319973-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "米黄色",
        "primaryHex": "#F4F3D7",
        "secondaryHex": "#F5F5F7"
      },
      {
        "id": "c1",
        "label": "白色",
        "primaryHex": "#FFFFFF",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "72x40x109 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 儿童系列",
      "articleCode": "403.199.73",
      "designer": "Mikael Warnhammar",
      "dimensions": [
        {
          "label": "宽度",
          "value": "72 厘米"
        },
        {
          "label": "深度",
          "value": "40 厘米"
        },
        {
          "label": "高度",
          "value": "109 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "18 厘米"
        },
        {
          "label": "长度",
          "value": "72 厘米"
        },
        {
          "label": "净重",
          "value": "16.65 公斤"
        },
        {
          "label": "容量",
          "value": "48.7 公升"
        },
        {
          "label": "重量",
          "value": "17.91 公斤"
        },
        {
          "label": "宽度",
          "value": "39 厘米"
        }
      ],
      "materials": [
        {
          "label": "主要材料",
          "value": "纤维板, 桦木胶合板, 漆, 丙烯酸清漆"
        },
        {
          "label": "门",
          "value": "纤维板, 漆, 丙烯酸清漆"
        },
        {
          "label": "开口",
          "value": "丙烯酸塑料"
        },
        {
          "label": "水槽",
          "value": "聚丙烯塑料"
        },
        {
          "label": "后背板",
          "value": "纤维板"
        }
      ],
      "environmentNote": "适用于3岁及以上年龄。 警告必须由成人进行组装。 拆开包装时请小心。包装内含有小零件，不适合3岁以下儿童接触，以免造成危险。 这是一款玩具厨房。 请勿放入水或真实食物。 需要4节AA电池，电池须另购。 本店推荐 。 发光二极管是由低电压所驱动，不会变热。 水槽可拆卸，易于清洗。 为保障孩子的安全，此产品必须根据组装说明…",
      "careInstructions": [
        "用湿布擦净"
      ],
      "careNote": "请由成人陪同使用，定期检查是否有松动或破损部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-70513879",
    "name": "小刺猬拖拉玩具",
    "category": "儿童",
    "typeName": "拖拉玩具",
    "storeName": "几间北欧家居店",
    "subtitle": "这只可以拉拽的刺猬十分可爱有趣",
    "price": 49.99,
    "tags": [
      "儿童",
      "3D",
      "包邮",
      "98%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/70513879-1.webp",
    "galleryImages": [
      "/assets/products/ikea/70513879-1.webp",
      "/assets/products/ikea/70513879-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "拖拉玩具 标准款"
    ],
    "specs": {
      "seriesCode": "生活美学 · 儿童系列",
      "articleCode": "705.138.79",
      "designer": "H Johansson/S Edholm/L Ullenius",
      "dimensions": [
        {
          "label": "长度",
          "value": "15 厘米"
        },
        {
          "label": "宽度",
          "value": "6 厘米"
        },
        {
          "label": "高度",
          "value": "9 厘米"
        },
        {
          "label": "绳长",
          "value": "0.46 米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "6 厘米"
        },
        {
          "label": "长度",
          "value": "17 厘米"
        },
        {
          "label": "净重",
          "value": "0.14 公斤"
        },
        {
          "label": "容量",
          "value": "1.1 公升"
        },
        {
          "label": "重量",
          "value": "0.20 公斤"
        },
        {
          "label": "宽度",
          "value": "10 厘米"
        }
      ],
      "materials": [
        {
          "label": "木质件",
          "value": "桦木胶合板, 丙烯酸漆, 丙烯酸清漆"
        },
        {
          "label": "球",
          "value": "ABS塑料"
        },
        {
          "label": "珠子",
          "value": "实心桦木"
        },
        {
          "label": "轮",
          "value": "实心桦木, 丙烯酸漆, 丙烯酸清漆"
        },
        {
          "label": "轴",
          "value": "钢, 镀锌"
        },
        {
          "label": "绳",
          "value": "100%聚酯纤维"
        }
      ],
      "environmentNote": "适于18个月以上的孩子。 每个部件都经过仔细测试，可以承受孩子摔打、敲击和咀嚼。 搭配同系列的其他产品。",
      "careInstructions": [
        "再用干净的抹布擦干。"
      ],
      "careNote": "请由成人陪同使用，定期检查是否有松动或破损部件。",
      "longDetailImages": []
    }
  },
  {
    "id": "ikea-60506681",
    "name": "木质教学时钟",
    "category": "儿童",
    "typeName": "木制时钟玩具",
    "storeName": "慕光家居官方店",
    "subtitle": "这款模拟时钟有助孩子认识一天中的24小时，练…",
    "price": 49.99,
    "tags": [
      "儿童",
      "3D",
      "包邮",
      "100%好评",
      "近期下单500+"
    ],
    "imageUrl": "/assets/products/ikea/60506681-1.webp",
    "galleryImages": [
      "/assets/products/ikea/60506681-1.webp",
      "/assets/products/ikea/60506681-2.webp"
    ],
    "colors": [
      {
        "id": "c0",
        "label": "原木色",
        "primaryHex": "#D8C3A5",
        "secondaryHex": "#F5F5F7"
      }
    ],
    "sizes": [
      "25 厘米"
    ],
    "specs": {
      "seriesCode": "生活美学 · 儿童系列",
      "articleCode": "605.066.81",
      "designer": "Henrik Johansson",
      "dimensions": [
        {
          "label": "直径",
          "value": "25 厘米"
        }
      ],
      "packaging": [
        {
          "label": "高度",
          "value": "3 厘米"
        },
        {
          "label": "长度",
          "value": "27 厘米"
        },
        {
          "label": "净重",
          "value": "0.41 公斤"
        },
        {
          "label": "容量",
          "value": "2.3 公升"
        },
        {
          "label": "重量",
          "value": "0.55 公斤"
        },
        {
          "label": "宽度",
          "value": "25 厘米"
        }
      ],
      "materials": [
        {
          "label": "板件/ 指针",
          "value": "胶合板, 丙烯酸漆, 丙烯酸清漆"
        },
        {
          "label": "台架",
          "value": "ABS塑料"
        }
      ],
      "environmentNote": "适用于3岁及以上年龄。 警告必须由成人进行组装。 拆开包装时请小心。包装内含有小零件，不适合3岁以下儿童接触，以免造成危险。",
      "careInstructions": [
        "再用干净的抹布擦干。"
      ],
      "careNote": "请由成人陪同使用，定期检查是否有松动或破损部件。",
      "longDetailImages": []
    }
  }
];
