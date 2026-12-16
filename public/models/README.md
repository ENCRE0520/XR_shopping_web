# 3D 资产投放目录（`public/models/`）

本目录用于存放从 Blender 导出的 3D 空间场景与主角商品模型资产。当前项目默认运行在图片占位模式（`?stage=image`），目录为空时**不会报错白屏**。

## 后续放入以下 4 个文件即可无缝切换 3D 模式

| 文件名 | 用途说明 | 关键渲染约定 |
| --- | --- | --- |
| `room.glb` | Blender Cycles 光影烘焙的 Unlit 客厅环境模型 | 加载后遍历材质强制设置 `toneMapped = false` 与 `SRGBColorSpace`，避免二次色调映射发灰 |
| `product.glb` | 主角 3D 桌面台灯（或待展示商品）PBR 模型 | 开启 `castShadow` / `receiveShadow`，配合透明 `ShadowMaterial` 地板（`y = 0.002`）投射实时软阴影 |
| `room_env.hdr` | 室内等距柱状投影 HDR 环境贴图 | 用于 `<Environment />` 提供真实玻璃/金属高光与环境漫反射 |
| `scene_meta.json` | 相机初始位姿、FOV 与商品落位坐标配置 | 参考下方示例结构 |

## `scene_meta.json` 示例格式

```json
{
  "camera": {
    "position": [0, 1.35, 2.8],
    "target": [0, 0.9, 0],
    "fov": 42
  },
  "product": {
    "position": [0, 0.75, 0],
    "rotation": [0, 0, 0],
    "scale": [1, 1, 1]
  },
  "shadowFloorY": 0.002
}
```

## 切换到 3D 模式

1. 将上述文件放入 `public/models/`；
2. 浏览器访问 `http://localhost:5173/?stage=3d`（或将 `src/config/stageConfig.ts` 中的 `DEFAULT_STAGE_MODE` 改为 `'3d'`）。
