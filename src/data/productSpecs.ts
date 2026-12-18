export interface SpecRow {
  label: string;
  value: string;
}

export interface ProductLongSpecData {
  seriesCode: string;
  articleCode: string;
  designer: string;
  dimensions: SpecRow[];
  packaging: SpecRow[];
  materials: SpecRow[];
  environmentNote: string;
  careInstructions: string[];
  careNote: string;
  /** 宜家官网商品详情官方长图列表 */
  longDetailImages: string[];
}

export const PRODUCT_LONG_SPECS: Record<string, ProductLongSpecData> = {
  "lamp-amber-glass": {
    "seriesCode": "IKEA · VARMBLIXT 旺布利",
    "articleCode": "40525143",
    "designer": "Sabine Marcelis",
    "dimensions": [
      {
        "label": "线长",
        "value": "2.0 米"
      },
      {
        "label": "高度",
        "value": "11 厘米"
      },
      {
        "label": "直径",
        "value": "30 厘米"
      },
      {
        "label": "光通量",
        "value": "85 流明"
      },
      {
        "label": "功率",
        "value": "2.0 瓦特"
      },
      {
        "label": "预计使用寿命",
        "value": "25000 小时"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "34 厘米"
      },
      {
        "label": "高度",
        "value": "13 厘米"
      },
      {
        "label": "长度",
        "value": "37 厘米"
      },
      {
        "label": "净重",
        "value": "1.52 公斤"
      },
      {
        "label": "容量",
        "value": "15.8 公升"
      },
      {
        "label": "重量",
        "value": "2.06 公斤"
      }
    ],
    "materials": [
      {
        "label": "安装板",
        "value": "钢, 粉末涂层"
      },
      {
        "label": "灯罩",
        "value": "玻璃"
      },
      {
        "label": "盖",
        "value": "ABS塑料"
      }
    ],
    "environmentNote": "内置LED光源 可能需要进行特殊的废物处理。 请联系当地政府了解更多信息。",
    "careInstructions": [
      "可用抹布清洁。"
    ],
    "careNote": "不含墙壁安装螺丝。",
    "longDetailImages": [
      "/assets/products/long/lamp-amber-glass/0.webp",
      "/assets/products/long/lamp-amber-glass/1.webp",
      "/assets/products/long/lamp-amber-glass/2.webp",
      "/assets/products/long/lamp-amber-glass/3.webp",
      "/assets/products/long/lamp-amber-glass/4.webp",
      "/assets/products/long/lamp-amber-glass/5.webp",
      "/assets/products/long/lamp-amber-glass/6.webp"
    ]
  },
  "lamp-cloud-mushroom": {
    "seriesCode": "IKEA · BLÅSVERK 布洛威",
    "articleCode": "10520929",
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
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "20 厘米"
      },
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
    "environmentNote": "灯泡须另购。宜家建议使用LED灯泡 E14，球形，乳白色。 可能需要进行特殊的废物处理。 请联系当地政府了解更多信息。",
    "careInstructions": [
      "用干布块擦净。"
    ],
    "careNote": "如果您想用家里的普通灯具和灯罩营造出均匀柔和的漫射光效果，请使用乳白色灯泡。",
    "longDetailImages": [
      "/assets/products/long/lamp-cloud-mushroom/0.webp",
      "/assets/products/long/lamp-cloud-mushroom/1.webp",
      "/assets/products/long/lamp-cloud-mushroom/2.webp",
      "/assets/products/long/lamp-cloud-mushroom/3.webp",
      "/assets/products/long/lamp-cloud-mushroom/4.webp",
      "/assets/products/long/lamp-cloud-mushroom/5.webp"
    ]
  },
  "lamp-ceramic-linen": {
    "seriesCode": "IKEA · HALGATT 哈勒盖特",
    "articleCode": "80601267",
    "designer": "Ilse Crawford",
    "dimensions": [
      {
        "label": "最大功率/灯泡",
        "value": "5.9 瓦特"
      },
      {
        "label": "灯罩宽度",
        "value": "24 厘米"
      },
      {
        "label": "总高度",
        "value": "35 厘米"
      },
      {
        "label": "底宽",
        "value": "10 厘米"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "25 厘米"
      },
      {
        "label": "高度",
        "value": "22 厘米"
      },
      {
        "label": "长度",
        "value": "25 厘米"
      },
      {
        "label": "净重",
        "value": "1.39 公斤"
      },
      {
        "label": "容量",
        "value": "14.0 公升"
      },
      {
        "label": "重量",
        "value": "1.70 公斤"
      }
    ],
    "materials": [
      {
        "label": "灯罩",
        "value": "100%亚麻"
      },
      {
        "label": "扩散器",
        "value": "聚苯乙烯塑料"
      },
      {
        "label": "底座",
        "value": "石瓷"
      }
    ],
    "environmentNote": "灯泡单独出售。 宜家建议使用LED灯泡：E14，可调光，球形，乳白色。 只能与可调光灯泡搭配使用。",
    "careInstructions": [
      "用干布块擦净。"
    ],
    "careNote": "可能需要进行特殊的废物处理。 请联系当地政府了解更多信息。",
    "longDetailImages": [
      "/assets/products/long/lamp-ceramic-linen/0.webp",
      "/assets/products/long/lamp-ceramic-linen/1.webp",
      "/assets/products/long/lamp-ceramic-linen/2.webp",
      "/assets/products/long/lamp-ceramic-linen/3.webp"
    ]
  },
  "lamp-frosted-opal": {
    "seriesCode": "IKEA · DEJSA 德萨",
    "articleCode": "40404985",
    "designer": "Hanna-Kaarina Heikkilä",
    "dimensions": [
      {
        "label": "最大瓦数",
        "value": "13 瓦特"
      },
      {
        "label": "灯罩宽度",
        "value": "26 厘米"
      },
      {
        "label": "高度",
        "value": "28 厘米"
      },
      {
        "label": "线长",
        "value": "200 厘米"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "28 厘米"
      },
      {
        "label": "高度",
        "value": "17 厘米"
      },
      {
        "label": "长度",
        "value": "44 厘米"
      },
      {
        "label": "净重",
        "value": "1.49 公斤"
      },
      {
        "label": "容量",
        "value": "20.1 公升"
      },
      {
        "label": "重量",
        "value": "2.10 公斤"
      }
    ],
    "materials": [
      {
        "label": "底座/ 灯罩",
        "value": "玻璃"
      },
      {
        "label": "装饰件",
        "value": "钢, 镀镍"
      }
    ],
    "environmentNote": "灯泡须另购。宜家建议使用LED球形灯泡E27，乳白色。 如果您想用家里的普通灯具和灯罩营造出均匀柔和的漫射光效果，请使用乳白色灯泡。",
    "careInstructions": [
      "必要的话，用软布蘸水和中性洗涤剂或皂液擦拭干净。",
      "再用干净的抹布擦干。"
    ],
    "careNote": "如果你为灯具选择智能照明灯泡，你可以根据活动需要调节灯光。",
    "longDetailImages": [
      "/assets/products/long/lamp-frosted-opal/0.webp",
      "/assets/products/long/lamp-frosted-opal/1.webp",
      "/assets/products/long/lamp-frosted-opal/2.webp"
    ]
  },
  "lamp-acoustic-glow": {
    "seriesCode": "声光造物 · 音律系列",
    "articleCode": "20605287",
    "designer": "Tekla Evelina Severin",
    "dimensions": [
      {
        "label": "最大瓦数",
        "value": "15 瓦特"
      },
      {
        "label": "高度",
        "value": "387 毫米"
      },
      {
        "label": "线长",
        "value": "200 厘米"
      },
      {
        "label": "直径",
        "value": "267 毫米"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "29 厘米"
      },
      {
        "label": "高度",
        "value": "24 厘米"
      },
      {
        "label": "长度",
        "value": "49 厘米"
      },
      {
        "label": "净重",
        "value": "3.10 公斤"
      },
      {
        "label": "容量",
        "value": "33.8 公升"
      },
      {
        "label": "重量",
        "value": "4.15 公斤"
      }
    ],
    "materials": [
      {
        "label": "灯罩",
        "value": "玻璃"
      },
      {
        "label": "灯罩座/ 灯罩环/ 格栅/ 底部件/ 按钮",
        "value": "ABS塑料"
      },
      {
        "label": "扣环/ 柜子",
        "value": "聚碳酸酯塑料"
      },
      {
        "label": "布套",
        "value": "100 %聚酯纤维"
      },
      {
        "label": "脚",
        "value": "硅橡胶"
      }
    ],
    "environmentNote": "灯泡须另购，建议搭配乳白色 E27 LED 球形灯泡。播放设备的音效设置会影响音箱听感，请根据需要调整设备均衡器，以获得理想的声音体验。",
    "careInstructions": [
      "用干布块擦净。"
    ],
    "careNote": "设备与所连接音箱之间的合适距离可能因墙壁结构而异。 无干扰的情况下，范围至少为10米。",
    "longDetailImages": [
      "/assets/products/gallery/lamp-acoustic-glow/1.webp",
      "/assets/products/gallery/lamp-acoustic-glow/2.webp",
      "/assets/products/gallery/lamp-acoustic-glow/3.webp",
      "/assets/products/gallery/lamp-acoustic-glow/4.webp",
      "/assets/products/gallery/lamp-acoustic-glow/5.webp",
      "/assets/products/gallery/lamp-acoustic-glow/6.webp"
    ]
  },
  "lamp-sky-dimmer": {
    "seriesCode": "IKEA · SPETSBOJ 斯贝兹伯",
    "articleCode": "80643309",
    "designer": "Mikael Axelsson",
    "dimensions": [
      {
        "label": "底座直径",
        "value": "8 厘米"
      },
      {
        "label": "直径",
        "value": "12 厘米"
      },
      {
        "label": "高度",
        "value": "22 厘米"
      },
      {
        "label": "功率",
        "value": "4.5 瓦特"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "13 厘米"
      },
      {
        "label": "高度",
        "value": "13 厘米"
      },
      {
        "label": "长度",
        "value": "23 厘米"
      },
      {
        "label": "净重",
        "value": "0.51 公斤"
      },
      {
        "label": "容量",
        "value": "3.6 公升"
      },
      {
        "label": "重量",
        "value": "0.60 公斤"
      }
    ],
    "materials": [
      {
        "label": "保护垫",
        "value": "热塑性弹性体"
      },
      {
        "label": "外罩",
        "value": "钢, 粉末涂层"
      },
      {
        "label": "螺钉",
        "value": "钢, 镀锌"
      },
      {
        "label": "大头针/ 弹簧",
        "value": "钢"
      },
      {
        "label": "止动器/ 支架/ 开关盖",
        "value": "ABS塑料"
      },
      {
        "label": "扩散器",
        "value": "聚丙烯塑料"
      },
      {
        "label": "帽",
        "value": "强化聚酰胺塑料"
      }
    ],
    "environmentNote": "灯泡须另购。宜家建议使用LED灯泡 E14，球形，乳白色。 如果您想用家里的普通灯具和灯罩营造出均匀柔和的漫射光效果，请使用乳白色灯泡。",
    "careInstructions": [
      "用干布块擦净。"
    ],
    "careNote": "可能需要进行特殊的废物处理。 请联系当地政府了解更多信息。",
    "longDetailImages": [
      "/assets/products/long/lamp-sky-dimmer/0.webp",
      "/assets/products/long/lamp-sky-dimmer/1.webp",
      "/assets/products/long/lamp-sky-dimmer/2.webp",
      "/assets/products/long/lamp-sky-dimmer/3.webp",
      "/assets/products/long/lamp-sky-dimmer/4.webp"
    ]
  },
  "lamp-atelier-arm": {
    "seriesCode": "IKEA · FORSÅ 芙萨",
    "articleCode": "90146791",
    "designer": "IKEA of Sweden",
    "dimensions": [
      {
        "label": "最大瓦数",
        "value": "40 瓦特"
      },
      {
        "label": "高度",
        "value": "35 厘米"
      },
      {
        "label": "底座直径",
        "value": "15 厘米"
      },
      {
        "label": "灯罩直径",
        "value": "12 厘米"
      },
      {
        "label": "线长",
        "value": "1.8 米"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "18 厘米"
      },
      {
        "label": "高度",
        "value": "10 厘米"
      },
      {
        "label": "长度",
        "value": "35 厘米"
      },
      {
        "label": "净重",
        "value": "2.32 公斤"
      },
      {
        "label": "容量",
        "value": "6.0 公升"
      },
      {
        "label": "重量",
        "value": "2.56 公斤"
      }
    ],
    "materials": [],
    "environmentNote": "灯泡需另购。宜家建议使用乳白色LED枝形装饰灯泡E14。 可能需要进行特殊的废物处理。 请联系当地政府了解更多信息。",
    "careInstructions": [
      "用布块沾中性清洁剂充分擦洗",
      "再用干净的抹布擦干。"
    ],
    "careNote": "清洁灯具与家具表面前请确保已切断电源或避免过湿水洗。",
    "longDetailImages": [
      "/assets/products/long/lamp-atelier-arm/0.webp",
      "/assets/products/long/lamp-atelier-arm/1.webp",
      "/assets/products/long/lamp-atelier-arm/2.webp",
      "/assets/products/long/lamp-atelier-arm/3.webp",
      "/assets/products/long/lamp-atelier-arm/4.webp",
      "/assets/products/long/lamp-atelier-arm/5.webp",
      "/assets/products/long/lamp-atelier-arm/6.webp",
      "/assets/products/long/lamp-atelier-arm/7.webp"
    ]
  },
  "lamp-portable-walk": {
    "seriesCode": "IKEA · NÖDMAST 诺德茂思",
    "articleCode": "70575914",
    "designer": "Aaron Probyn",
    "dimensions": [
      {
        "label": "光通量",
        "value": "50 流明"
      },
      {
        "label": "高度",
        "value": "26 厘米"
      },
      {
        "label": "灯罩直径",
        "value": "18 厘米"
      },
      {
        "label": "色温",
        "value": "2700 开尔文"
      },
      {
        "label": "预计使用寿命",
        "value": "25000 小时"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "19 厘米"
      },
      {
        "label": "高度",
        "value": "14 厘米"
      },
      {
        "label": "长度",
        "value": "25 厘米"
      },
      {
        "label": "净重",
        "value": "0.36 公斤"
      },
      {
        "label": "容量",
        "value": "6.5 公升"
      },
      {
        "label": "重量",
        "value": "0.52 公斤"
      }
    ],
    "materials": [
      {
        "label": "灯罩",
        "value": "聚丙烯塑料（至少50%回收材料）"
      },
      {
        "label": "扩散器",
        "value": "聚碳酸酯塑料"
      },
      {
        "label": "底座/ 开关盖/ 盖子",
        "value": "聚碳酸酯塑料（至少50％为回收材料）"
      },
      {
        "label": "把手/ 螺钉/ 灯臂",
        "value": "钢, 镀镍"
      },
      {
        "label": "架杆",
        "value": "钢, 漆"
      },
      {
        "label": "套",
        "value": "钢, 粉末涂层"
      }
    ],
    "environmentNote": "充电电池需另购。 宜家推荐LADDA 拉达HR06 AA 1.2V 2450mAh充电电池。 需要4节充电电池。 USB-C电线和USB充电器需另购。",
    "careInstructions": [
      "清洁前，需先将充电器的电源拔下。",
      "用干布块擦净。"
    ],
    "careNote": "内置LED光源，使用寿命约为25,000小时。",
    "longDetailImages": [
      "/assets/products/long/lamp-portable-walk/0.webp",
      "/assets/products/long/lamp-portable-walk/1.webp",
      "/assets/products/long/lamp-portable-walk/2.webp",
      "/assets/products/long/lamp-portable-walk/3.webp"
    ]
  },
  "lamp-brass-fabric": {
    "seriesCode": "IKEA · ÅRSTID 奥思迪",
    "articleCode": "80321375",
    "designer": "IKEA of Sweden",
    "dimensions": [
      {
        "label": "最大瓦数",
        "value": "75 瓦特"
      },
      {
        "label": "高度",
        "value": "55 厘米"
      },
      {
        "label": "底座直径",
        "value": "15 厘米"
      },
      {
        "label": "灯罩直径",
        "value": "22 厘米"
      },
      {
        "label": "线长",
        "value": "203 厘米"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "24 厘米"
      },
      {
        "label": "高度",
        "value": "23 厘米"
      },
      {
        "label": "长度",
        "value": "24 厘米"
      },
      {
        "label": "净重",
        "value": "1.32 公斤"
      },
      {
        "label": "容量",
        "value": "13.0 公升"
      },
      {
        "label": "重量",
        "value": "1.63 公斤"
      }
    ],
    "materials": [
      {
        "label": "灯罩",
        "value": "100%聚酯纤维"
      },
      {
        "label": "管/ 底盘",
        "value": "钢, 表面刷有一层金属镍。, 丙烯酸涂层"
      }
    ],
    "environmentNote": "灯泡须另购。宜家建议使用LED球形灯泡E27，乳白色。 如果您想用家里的普通灯具和灯罩营造出均匀柔和的漫射光效果，请使用乳白色灯泡。",
    "careInstructions": [
      "用防尘罩避免灯具受尘。"
    ],
    "careNote": "附拉绳开关。",
    "longDetailImages": [
      "/assets/products/long/lamp-brass-fabric/0.webp",
      "/assets/products/long/lamp-brass-fabric/1.webp",
      "/assets/products/long/lamp-brass-fabric/2.webp",
      "/assets/products/long/lamp-brass-fabric/3.webp"
    ]
  },
  "floor-sage-brass": {
    "seriesCode": "IKEA · FLYGHÖJD 芙里赫",
    "articleCode": "70543838",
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
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "34 厘米"
      },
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
    "environmentNote": "灯泡须另购。宜家建议使用LED球形灯泡E27，乳白色。",
    "careInstructions": [
      "用干布块擦净。"
    ],
    "careNote": "清洁灯具与家具表面前请确保已切断电源或避免过湿水洗。",
    "longDetailImages": [
      "/assets/products/long/floor-sage-brass/0.webp",
      "/assets/products/long/floor-sage-brass/1.webp",
      "/assets/products/long/floor-sage-brass/2.webp",
      "/assets/products/long/floor-sage-brass/3.webp"
    ]
  },
  "floor-dual-reading": {
    "seriesCode": "IKEA · ISJAKT 伊思雅",
    "articleCode": "00459710",
    "designer": "David Wahl",
    "dimensions": [
      {
        "label": "光通量",
        "value": "1850 流明"
      },
      {
        "label": "高度",
        "value": "180 厘米"
      },
      {
        "label": "底座直径",
        "value": "24 厘米"
      },
      {
        "label": "功率",
        "value": "16.5 瓦特"
      },
      {
        "label": "预计使用寿命",
        "value": "25000 小时"
      },
      {
        "label": "宽度",
        "value": "50 厘米"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "25 厘米"
      },
      {
        "label": "高度",
        "value": "7 厘米"
      },
      {
        "label": "长度",
        "value": "93 厘米"
      },
      {
        "label": "净重",
        "value": "5.97 公斤"
      },
      {
        "label": "容量",
        "value": "16.0 公升"
      },
      {
        "label": "重量",
        "value": "6.74 公斤"
      }
    ],
    "materials": [
      {
        "label": "扩散器",
        "value": "聚碳酸酯塑料"
      },
      {
        "label": "灯罩/ 底座/ 架杆",
        "value": "钢, 镀镍, 清漆"
      },
      {
        "label": "套",
        "value": "镀镍, 清漆, 铝"
      }
    ],
    "environmentNote": "内置LED光源 光色：暖白光（2700开尔文）。",
    "careInstructions": [
      "用布块沾中性清洁剂充分擦洗",
      "再用干净的抹布擦干。"
    ],
    "careNote": "两盏灯有单独的开关，向上射灯也可调光。",
    "longDetailImages": [
      "/assets/products/long/floor-dual-reading/0.webp",
      "/assets/products/long/floor-dual-reading/1.webp",
      "/assets/products/long/floor-dual-reading/2.webp",
      "/assets/products/long/floor-dual-reading/3.webp",
      "/assets/products/long/floor-dual-reading/4.webp",
      "/assets/products/long/floor-dual-reading/5.webp",
      "/assets/products/long/floor-dual-reading/6.webp",
      "/assets/products/long/floor-dual-reading/7.webp",
      "/assets/products/long/floor-dual-reading/8.webp"
    ]
  },
  "floor-oak-opal": {
    "seriesCode": "IKEA · MOSSPLYM 莫普林",
    "articleCode": "90601243",
    "designer": "Raffaella Mangiarotti",
    "dimensions": [
      {
        "label": "底座直径",
        "value": "32 厘米"
      },
      {
        "label": "线长",
        "value": "2.3 米"
      },
      {
        "label": "高度",
        "value": "180 厘米"
      },
      {
        "label": "灯罩直径",
        "value": "21 厘米"
      },
      {
        "label": "上照灯最大功率",
        "value": "9.5 瓦特"
      },
      {
        "label": "阅读灯最大功率",
        "value": "3.2 瓦特"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "33 厘米"
      },
      {
        "label": "高度",
        "value": "21 厘米"
      },
      {
        "label": "长度",
        "value": "94 厘米"
      },
      {
        "label": "净重",
        "value": "8.41 公斤"
      },
      {
        "label": "容量",
        "value": "65.1 公升"
      },
      {
        "label": "重量",
        "value": "9.64 公斤"
      }
    ],
    "materials": [
      {
        "label": "基件",
        "value": "大理石"
      },
      {
        "label": "套",
        "value": "钢, 镀锌"
      },
      {
        "label": "盘",
        "value": "钢, 表面刷有一层金属镍。, 丙烯酸涂层"
      },
      {
        "label": "开关盖",
        "value": "ABS塑料（至少50%回收材料）, 镀镍"
      },
      {
        "label": "架杆",
        "value": "实心橡木, 清漆"
      },
      {
        "label": "灯罩",
        "value": "乳白玻璃"
      }
    ],
    "environmentNote": "灯泡需另购。 宜家建议使用LED球形灯泡E27，乳白色（1件）和LED灯泡G9（1件）。 大理石是一种天然材料，带天然的渐变纹理，让每一盏台灯都与众不同。",
    "careInstructions": [
      "用防尘罩避免灯具受尘。"
    ],
    "careNote": "可能需要进行特殊的废物处理。 请联系当地政府了解更多信息。",
    "longDetailImages": [
      "/assets/products/long/floor-oak-opal/0.webp",
      "/assets/products/long/floor-oak-opal/1.webp",
      "/assets/products/long/floor-oak-opal/2.webp",
      "/assets/products/long/floor-oak-opal/3.webp",
      "/assets/products/long/floor-oak-opal/4.webp"
    ]
  },
  "floor-marble-smoke": {
    "seriesCode": "IKEA · EVEDAL 艾弗道尔",
    "articleCode": "10357914",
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
        "label": "包装数量",
        "value": "2"
      },
      {
        "label": "1 号包装尺寸",
        "value": "48 厘米 · 40 厘米 · 49 厘米"
      },
      {
        "label": "1 号包装重量",
        "value": "25.77 公斤"
      },
      {
        "label": "2 号包装尺寸",
        "value": "19 厘米 · 19 厘米 · 133 厘米"
      },
      {
        "label": "2 号包装重量",
        "value": "2.32 公斤"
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
    "environmentNote": "灯泡须另购。宜家建议使用LED球形灯泡E27，乳白色。 大理石是一种天然材料，带天然的渐变纹理，让每一盏台灯都与众不同。",
    "careInstructions": [
      "用布块沾中性清洁剂充分擦洗",
      "再用干净的抹布擦干。"
    ],
    "careNote": "灯罩和落地灯底座有两种不同的包装。",
    "longDetailImages": [
      "/assets/products/long/floor-marble-smoke/0.webp",
      "/assets/products/long/floor-marble-smoke/1.webp",
      "/assets/products/long/floor-marble-smoke/2.webp"
    ]
  },
  "table-walnut-nest": {
    "seriesCode": "IKEA · SONHULT 桑胡特",
    "articleCode": "50584293",
    "designer": "Andreas Fredriksson",
    "dimensions": [
      {
        "label": "最大可承重",
        "value": "20 公斤"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "56 厘米"
      },
      {
        "label": "高度",
        "value": "9 厘米"
      },
      {
        "label": "长度",
        "value": "74 厘米"
      },
      {
        "label": "净重",
        "value": "9.14 公斤"
      },
      {
        "label": "容量",
        "value": "35.5 公升"
      },
      {
        "label": "重量",
        "value": "10.37 公斤"
      }
    ],
    "materials": [
      {
        "label": "支腿",
        "value": "钢, 环氧粉末涂层"
      },
      {
        "label": "桌面",
        "value": "纤维板, 纸制贴膜, 塑料封边, 刨花板, 蜂窝结构纸质填充物（至少70%再生材料）, 清漆"
      },
      {
        "label": "桌面",
        "value": "纤维板, 印刷丙烯酸漆, 塑料封边, 刨花板, 蜂窝结构纸质填充物（至少70%再生材料）, 清漆"
      }
    ],
    "environmentNote": "仅限在室内使用。 包含：2块桌面(55x55cm/70x40cm)和8个支腿（高度38cm/45cm）。",
    "careInstructions": [
      "用布块沾中性清洁剂充分擦洗",
      "再用干净的抹布擦干。",
      "为实现最佳品质效果，请根据实际需要，重新拧紧螺丝。"
    ],
    "careNote": "清洁灯具与家具表面前请确保已切断电源或避免过湿水洗。",
    "longDetailImages": [
      "/assets/products/long/table-walnut-nest/0.webp",
      "/assets/products/long/table-walnut-nest/1.webp",
      "/assets/products/long/table-walnut-nest/2.webp"
    ]
  },
  "table-birch-round": {
    "seriesCode": "IKEA · BORGEBY 伯格比",
    "articleCode": "70449402",
    "designer": "Johanna Jelinek",
    "dimensions": [
      {
        "label": "高度",
        "value": "42 厘米"
      },
      {
        "label": "直径",
        "value": "70 厘米"
      },
      {
        "label": "家具下方自由高度",
        "value": "6 厘米"
      },
      {
        "label": "最大可承重",
        "value": "20 公斤"
      },
      {
        "label": "每块搁板最大可承重",
        "value": "10 公斤"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "72 厘米"
      },
      {
        "label": "高度",
        "value": "15 厘米"
      },
      {
        "label": "长度",
        "value": "72 厘米"
      },
      {
        "label": "净重",
        "value": "7.26 公斤"
      },
      {
        "label": "容量",
        "value": "75.0 公升"
      },
      {
        "label": "重量",
        "value": "9.14 公斤"
      }
    ],
    "materials": [
      {
        "label": "面板/ 木块",
        "value": "胶合板, 桦木贴面, 亮光漆, 丙烯酸清漆"
      },
      {
        "label": "侧面/ 桌腿",
        "value": "胶合木料贴面, 桦木贴面, 亮光漆, 丙烯酸清漆"
      }
    ],
    "environmentNote": "桌面最大可承重：20公斤。",
    "careInstructions": [
      "用湿布擦净",
      "再用干净的抹布擦干。",
      "请定期检查所有组装配件是否紧固，如有必要，重新进行加固。"
    ],
    "careNote": "清洁灯具与家具表面前请确保已切断电源或避免过湿水洗。",
    "longDetailImages": [
      "/assets/products/long/table-birch-round/0.webp",
      "/assets/products/long/table-birch-round/1.webp",
      "/assets/products/long/table-birch-round/2.webp",
      "/assets/products/long/table-birch-round/3.webp",
      "/assets/products/long/table-birch-round/4.webp"
    ]
  },
  "table-crimson-pine": {
    "seriesCode": "IKEA · KOMPISHÄNG 康比尚",
    "articleCode": "30628820",
    "designer": "David Wahl",
    "dimensions": [
      {
        "label": "直径",
        "value": "50 厘米"
      },
      {
        "label": "高度",
        "value": "49 厘米"
      },
      {
        "label": "最大可承重",
        "value": "10 公斤"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "52 厘米"
      },
      {
        "label": "高度",
        "value": "6 厘米"
      },
      {
        "label": "长度",
        "value": "92 厘米"
      },
      {
        "label": "净重",
        "value": "2.74 公斤"
      },
      {
        "label": "容量",
        "value": "29.5 公升"
      },
      {
        "label": "重量",
        "value": "3.70 公斤"
      }
    ],
    "materials": [
      {
        "label": "桌面",
        "value": "实心松木, 丙烯酸清漆"
      },
      {
        "label": "桌腿/ 装置",
        "value": "钢, 环氧/聚酯粉末涂层"
      },
      {
        "label": "锁定装置/ 塑料垫圈",
        "value": "聚酰胺塑料"
      },
      {
        "label": "夹子",
        "value": "聚丙烯塑料"
      }
    ],
    "environmentNote": "请注意当地环保及电子废弃物分类回收指引。",
    "careInstructions": [
      "用湿布擦净",
      "再用干净的抹布擦干。"
    ],
    "careNote": "清洁灯具与家具表面前请确保已切断电源或避免过湿水洗。",
    "longDetailImages": [
      "/assets/products/long/table-crimson-pine/0.webp",
      "/assets/products/long/table-crimson-pine/1.webp",
      "/assets/products/long/table-crimson-pine/2.webp",
      "/assets/products/long/table-crimson-pine/3.webp"
    ]
  },
  "table-oak-glass": {
    "seriesCode": "IKEA · STOCKHOLM 2025 斯德哥尔摩 2025",
    "articleCode": "00586553",
    "designer": "Ola Wihlborg",
    "dimensions": [
      {
        "label": "直径",
        "value": "97 厘米"
      },
      {
        "label": "高度",
        "value": "38 厘米"
      },
      {
        "label": "最大可承重",
        "value": "15 公斤"
      }
    ],
    "packaging": [
      {
        "label": "包装数量",
        "value": "1"
      },
      {
        "label": "宽度",
        "value": "100 厘米"
      },
      {
        "label": "高度",
        "value": "10 厘米"
      },
      {
        "label": "长度",
        "value": "100 厘米"
      },
      {
        "label": "净重",
        "value": "19.25 公斤"
      },
      {
        "label": "容量",
        "value": "98.0 公升"
      },
      {
        "label": "重量",
        "value": "23.16 公斤"
      }
    ],
    "materials": [
      {
        "label": "内框架/ 外部框架",
        "value": "胶合木料贴面, 橡木贴面, 着色清漆, 清漆"
      },
      {
        "label": "桌腿",
        "value": "刨花板, 橡木贴面, 着色清漆, 纸封边"
      },
      {
        "label": "玻璃板",
        "value": "钢化玻璃"
      }
    ],
    "environmentNote": "桌面最大载重：15公斤。 钢化玻璃制品，小心轻放！若边缘受损或表面划伤，可能会导致玻璃突然间破裂。",
    "careInstructions": [
      "用湿布擦净",
      "再用干净的抹布擦干。",
      "请定期检查所有组装配件是否紧固，如有必要，重新进行加固。"
    ],
    "careNote": "清洁灯具与家具表面前请确保已切断电源或避免过湿水洗。",
    "longDetailImages": [
      "/assets/products/long/table-oak-glass/0.webp",
      "/assets/products/long/table-oak-glass/1.webp",
      "/assets/products/long/table-oak-glass/2.webp",
      "/assets/products/long/table-oak-glass/3.webp",
      "/assets/products/long/table-oak-glass/4.webp",
      "/assets/products/long/table-oak-glass/5.webp"
    ]
  }
};

import { IKEA_CATALOG } from './ikeaCatalog';

/** 宜家目录商品的完整规格（由脚本从宜家官网采集） */
const IKEA_LONG_SPECS: Record<string, ProductLongSpecData> = Object.fromEntries(
  IKEA_CATALOG.map((entry) => [
    entry.id,
    {
      ...entry.specs,
      // 长图详情：主图之后衔接一张宜家场景图
      longDetailImages: entry.galleryImages.slice(1),
    },
  ])
);

export function getProductLongSpecs(productId: string): ProductLongSpecData {
  return (
    PRODUCT_LONG_SPECS[productId] ??
    IKEA_LONG_SPECS[productId] ??
    PRODUCT_LONG_SPECS['lamp-acoustic-glow']
  );
}
