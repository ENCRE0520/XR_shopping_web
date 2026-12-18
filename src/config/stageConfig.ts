/**
 * 空间舞台与实验组全局配置
 *
 * 将底层背景舞台模式、静态占位图路径、高质/低质 3D 资产路径与实验分组参数集中管理，
 * 使底层 3D 舞台（src/stage/）与顶层悬浮 UI（src/ui/）彻底解耦。
 */

export type ModelQuality = 'high' | 'low';
export type StageMode = ModelQuality | 'image';
export type CameraViewMode = 'overview' | 'tabletop';
export type LampPlacementMode = 'center' | 'tabletop';
export type LampColorVariant = 'black-white' | 'orange-white';
export type ExperimentGroup = 'A' | 'B' | 'C' | 'D';
export type ExperimentPolarity = 'positive' | 'negative';
export type PlatformBrand = 'A' | 'B';
export type UiModuleMode = 'classic' | 'redesign';

export const DEFAULT_PLATFORM_BRAND: PlatformBrand = 'A';

export const PLATFORM_BRAND_META: Record<
  PlatformBrand,
  { id: PlatformBrand; name: string; shortLabel: string }
> = {
  A: { id: 'A', name: '平台A', shortLabel: '平台A' },
  B: { id: 'B', name: '平台B', shortLabel: '平台B' },
};

export const PLATFORM_BRAND_OPTIONS = [
  PLATFORM_BRAND_META.A,
  PLATFORM_BRAND_META.B,
] as const;

export interface NegativeDimensionsState {
  /** 开关 1：3D 视觉失真（V-VD） */
  vd: boolean;
  /** 开关 2：交互顺畅度阻碍（V-IO-00a / V-IO-00b / V-IO） */
  io: boolean;
  /** 开关 3：决策诱导与藏条款（V-DI-01 / V-DI-02 / V-DI-02b） */
  di: boolean;
}

export type ExperimentVideoId = 'V1' | 'V2' | 'V3' | 'V4' | 'V5' | 'V6' | 'V7' | 'V8';

export interface ExperimentVideoPreset {
  id: ExperimentVideoId;
  groupIndex: 1 | 2 | 3 | 4;
  groupLabel: string;
  groupCode: string;
  code: string;
  shortLabel: string;
  summary: string;
  dimensions: NegativeDimensionsState;
}

export const EXPERIMENT_VIDEO_PRESETS: readonly ExperimentVideoPreset[] = [
  {
    id: 'V1',
    groupIndex: 1,
    groupLabel: '大组1 顺畅+透明',
    groupCode: 'EOU+IT',
    code: 'PR + EOU + IT',
    shortLabel: '全正向',
    summary: '逼真3D / 顺畅 / 透明',
    dimensions: { vd: false, io: false, di: false },
  },
  {
    id: 'V2',
    groupIndex: 1,
    groupLabel: '大组1 顺畅+透明',
    groupCode: 'EOU+IT',
    code: 'VD + EOU + IT',
    shortLabel: '仅失真',
    summary: '失真3D / 顺畅 / 透明',
    dimensions: { vd: true, io: false, di: false },
  },
  {
    id: 'V3',
    groupIndex: 2,
    groupLabel: '大组2 阻碍+透明',
    groupCode: 'IO+IT',
    code: 'PR + IO + IT',
    shortLabel: '仅阻碍',
    summary: '逼真3D / 阻碍 / 透明',
    dimensions: { vd: false, io: true, di: false },
  },
  {
    id: 'V4',
    groupIndex: 2,
    groupLabel: '大组2 阻碍+透明',
    groupCode: 'IO+IT',
    code: 'VD + IO + IT',
    shortLabel: '失真+阻碍',
    summary: '失真3D / 阻碍 / 透明',
    dimensions: { vd: true, io: true, di: false },
  },
  {
    id: 'V5',
    groupIndex: 3,
    groupLabel: '大组3 顺畅+诱导',
    groupCode: 'EOU+DI',
    code: 'PR + EOU + DI',
    shortLabel: '仅诱导',
    summary: '逼真3D / 顺畅 / 诱导',
    dimensions: { vd: false, io: false, di: true },
  },
  {
    id: 'V6',
    groupIndex: 3,
    groupLabel: '大组3 顺畅+诱导',
    groupCode: 'EOU+DI',
    code: 'VD + EOU + DI',
    shortLabel: '失真+诱导',
    summary: '失真3D / 顺畅 / 诱导',
    dimensions: { vd: true, io: false, di: true },
  },
  {
    id: 'V7',
    groupIndex: 4,
    groupLabel: '大组4 阻碍+诱导',
    groupCode: 'IO+DI',
    code: 'PR + IO + DI',
    shortLabel: '阻碍+诱导',
    summary: '逼真3D / 阻碍 / 诱导',
    dimensions: { vd: false, io: true, di: true },
  },
  {
    id: 'V8',
    groupIndex: 4,
    groupLabel: '大组4 阻碍+诱导',
    groupCode: 'IO+DI',
    code: 'VD + IO + DI',
    shortLabel: '全负向',
    summary: '失真3D / 阻碍 / 诱导',
    dimensions: { vd: true, io: true, di: true },
  },
] as const;

/** 对齐问卷 8 段视频的默认平台名平衡映射 */
export const VIDEO_DEFAULT_BRAND: Record<ExperimentVideoId, PlatformBrand> = {
  V1: 'A',
  V2: 'B',
  V3: 'B',
  V4: 'A',
  V5: 'B',
  V6: 'A',
  V7: 'A',
  V8: 'B',
};

/**
 * 根据当前三开关布尔组合解析对应的 8 段实验视频预设（V1-V8）
 */
export function resolveExperimentVideoPreset(
  dimensions: NegativeDimensionsState
): ExperimentVideoPreset {
  return (
    EXPERIMENT_VIDEO_PRESETS.find(
      (preset) =>
        preset.dimensions.vd === dimensions.vd &&
        preset.dimensions.io === dimensions.io &&
        preset.dimensions.di === dimensions.di
    ) ?? EXPERIMENT_VIDEO_PRESETS[0]
  );
}

export interface StageSceneOption {
  id: StageMode;
  label: string;
}

export interface CameraViewOption {
  id: CameraViewMode;
  label: string;
}

export const STAGE_SCENE_OPTIONS: readonly StageSceneOption[] = [
  { id: 'high', label: '高质' },
  { id: 'low', label: '低质' },
  { id: 'image', label: '静图' },
] as const;

export const CAMERA_VIEW_OPTIONS: readonly CameraViewOption[] = [
  { id: 'overview', label: '全景' },
  { id: 'tabletop', label: '桌面' },
] as const;

export interface StageModelAssetPaths {
  roomGlb: string;
  productGlb: string;
  envHdr: string;
  sceneMetaJson: string;
}

export interface OrbitLimitsConfig {
  minDistance: number;
  maxDistance: number;
  azimuthDeg: number;
  polarDeg: number;
}

/**
 * 第一人称相机安全转向限位（单位：度，基于 1.0x 原始焦距）
 * 严格防止镜头转向模型缺失墙面的裁剪缺口而看到场景外部留白
 */
export interface CameraViewBoundsDeg {
  maxLeftDeg: number;
  maxRightDeg: number;
  maxUpDeg: number;
  maxDownDeg: number;
}

export interface CameraPresetConfig {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  orbitLimits: OrbitLimitsConfig;
  viewBounds: CameraViewBoundsDeg;
}

export interface SceneMetaConfig {
  camera: {
    position: [number, number, number];
    target: [number, number, number];
    orbitTarget: [number, number, number];
    fov: number;
    near: number;
    far: number;
    orbitLimits: OrbitLimitsConfig;
  };
  product: {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
  };
  keyLight: {
    position: [number, number, number];
    colorLinear: [number, number, number];
  };
  shadowFloorY: number;
  shadowOpacity: number;
  shadowSize: number;
}

/**
 * 兼容 Blender 导出脚本生成的 scene_meta.json 原始结构
 */
export interface RawSceneMetaJson {
  main_camera_threejs?: {
    position?: [number, number, number];
    target?: [number, number, number];
    orbit_target_suggestion?: [number, number, number];
    fov?: number;
    near?: number;
    far?: number;
    orbit_limits_suggestion?: {
      minDistance?: number;
      maxDistance?: number;
      azimuth_deg?: number;
      polar_deg?: number;
    };
  };
  recommended_product_anchor_threejs?: {
    position?: [number, number, number];
  };
  key_light_direction_threejs?: {
    directional_light_position_suggestion?: [number, number, number];
    color_linear?: [number, number, number];
  };
  shadow_catcher?: {
    y?: number;
    opacity_hint?: number;
    size_m?: number;
  };
  // 兼容旧版精简 scene_meta.json 结构
  camera?: {
    position?: [number, number, number];
    target?: [number, number, number];
    fov?: number;
  };
  product?: {
    position?: [number, number, number];
    rotation?: [number, number, number];
    scale?: [number, number, number];
  };
  shadowFloorY?: number;
}

export const DESIGN_CANVAS = {
  width: 1920,
  height: 1080,
} as const;

/**
 * 默认舞台模式：默认以高清静态客厅占位图作为进入网站时的背景，
 * 可通过左下角隐藏切换按钮或 URL 参数 ?stage=high|low|image 切换为 3D 舞台。
 */
export const DEFAULT_STAGE_MODE: StageMode = 'image';
export const DEFAULT_CAMERA_VIEW: CameraViewMode = 'overview';
export const DEFAULT_HEAD_FOLLOW = false;
export const DEFAULT_EXPERIMENT_GROUP: ExperimentGroup = 'A';
export const DEFAULT_EXPERIMENT_POLARITY: ExperimentPolarity = 'positive';
export const DEFAULT_UI_MODULE: UiModuleMode = 'classic';

/** 本地 Draco 解码器目录（对应 public/draco/） */
export const DRACO_DECODER_PATH = '/draco/';

export const STAGE_ASSETS = {
  /** 16:9 客厅背景静态占位图（2560×1440，位于 public/assets/room-placeholder.jpg） */
  backdropImage: '/assets/room-placeholder.jpg',
  /** 可选纯色背景兜底 */
  fallbackSolidColor: '#1f1d1b',
  /** 高质（V2X2）与低质（V1）3D 舞台资产路径 */
  models: {
    high: {
      roomGlb: '/models/v2x2/room.glb',
      productGlb: '/models/lamp.glb',
      envHdr: '/models/v2x2/room_env.hdr',
      sceneMetaJson: '/models/v2x2/scene_meta.json',
    },
    low: {
      roomGlb: '/models/v1/room.glb',
      productGlb: '/models/lamp.glb',
      envHdr: '/models/v1/room_env.hdr',
      sceneMetaJson: '/models/v1/scene_meta.json',
    },
  } satisfies Record<ModelQuality, StageModelAssetPaths>,
} as const;

/**
 * 实时光影与桌面光学融合调试参数（可通过 ?debug=1 实时微调并一键导出 JSON）
 */
export interface LampStageTuningConfig {
  position: [number, number, number];
  scale: number;
  lampOn: boolean;
  environmentIntensity: number;
  bulbEmissiveIntensity: number;
  pointLightIntensity: number;
  warmGlowOpacity: number;
  warmGlowRadius: number;
  reflectionOpacity: number;
  reflectionRoughness: number;
  contactShadowOpacity: number;
  keyLightAzimuthDeg: number;
  keyLightElevationDeg: number;
}

/**
 * 客厅茶几台面实测落位坐标（对应 room.glb 中 Atlas_00 茶几上表面 y = 0.229m）
 */
export const DEFAULT_LAMP_TUNING: LampStageTuningConfig = {
  position: [-5.32, 0.229, -1.89],
  scale: 1.0,
  lampOn: false,
  environmentIntensity: 1.55,
  bulbEmissiveIntensity: 2.7,
  pointLightIntensity: 0.15,
  warmGlowOpacity: 0.52,
  warmGlowRadius: 0.62,
  reflectionOpacity: 0.14,
  reflectionRoughness: 0.25,
  contactShadowOpacity: 0.34,
  keyLightAzimuthDeg: -115.4,
  keyLightElevationDeg: 26.8,
};

export function keyLightSphericalToPosition(
  anchor: [number, number, number],
  azimuthDeg: number,
  elevationDeg: number,
  distance = 5.5
): [number, number, number] {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const cosEl = Math.cos(el);
  return [
    anchor[0] + distance * cosEl * Math.cos(az),
    anchor[1] + distance * Math.sin(el),
    anchor[2] + distance * cosEl * Math.sin(az),
  ];
}

export const DEFAULT_SCENE_META: SceneMetaConfig = {
  camera: {
    position: [-9.52117, 1.06325, -1.87657],
    target: [0.00246, 0.95539, -1.90144],
    orbitTarget: [0.0, 0.3, 0.0],
    fov: 22.89519,
    near: 0.05,
    far: 100,
    orbitLimits: {
      minDistance: 0.6,
      maxDistance: 10.73865,
      azimuthDeg: 25,
      polarDeg: 15,
    },
  },
  product: {
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
  },
  keyLight: {
    position: [-2.29603, 2.70733, -4.83721],
    colorLinear: [1.0, 0.97, 0.93],
  },
  shadowFloorY: 0.002,
  shadowOpacity: 0.3,
  shadowSize: 1.39,
};

/**
 * 全景机位在 1.0x 基准焦距下的安全转向限位（放大变焦时会自动按视场收窄幅度放宽平移余量）
 * - 左限 8°（防看到左侧窗帘后裁剪缺口）、右限 14°（可看到右侧推拉门但防穿出右墙缺口）
 * - 上限 10°（防看到顶棚前缘缺口）、下限 5°（防看到最前方地板裁剪边缘）
 */
export const OVERVIEW_VIEW_BOUNDS: CameraViewBoundsDeg = {
  maxLeftDeg: 8,
  maxRightDeg: 14,
  maxUpDeg: 10,
  maxDownDeg: 5,
};

/**
 * 场景最前方木质茶几的微俯视特写机位（用于桌面商品展示）
 * - 严格保持与主相机一致的 50mm 等效焦距（fov = 22.89519），避免机位切换时焦距变化导致画面抽搐
 * - 俯视角约 28°，聚焦于最前方木桌台面中心，预留桌面商品高度空间
 */
export const TABLETOP_CAMERA_PRESET: CameraPresetConfig = {
  position: [-7.75, 1.18, -1.89],
  target: [-5.32, 0.39, -1.89],
  fov: DEFAULT_SCENE_META.camera.fov,
  orbitLimits: {
    minDistance: 0.65,
    maxDistance: 4.5,
    azimuthDeg: 180,
    polarDeg: 75,
  },
  viewBounds: {
    maxLeftDeg: 10,
    maxRightDeg: 12,
    maxUpDeg: 12,
    maxDownDeg: 4,
  },
};

/**
 * 将 scene_meta.json（支持 Blender 导出格式及旧版精简格式）规范化为运行时 SceneMetaConfig
 */
export function normalizeSceneMeta(raw: RawSceneMetaJson): SceneMetaConfig {
  const mainCam = raw.main_camera_threejs;
  const legacyCam = raw.camera;
  const limits = mainCam?.orbit_limits_suggestion;

  return {
    camera: {
      position: mainCam?.position ?? legacyCam?.position ?? DEFAULT_SCENE_META.camera.position,
      target: mainCam?.target ?? legacyCam?.target ?? DEFAULT_SCENE_META.camera.target,
      orbitTarget:
        mainCam?.orbit_target_suggestion ??
        mainCam?.target ??
        DEFAULT_SCENE_META.camera.orbitTarget,
      fov: mainCam?.fov ?? legacyCam?.fov ?? DEFAULT_SCENE_META.camera.fov,
      near: mainCam?.near ?? DEFAULT_SCENE_META.camera.near,
      far: mainCam?.far ?? DEFAULT_SCENE_META.camera.far,
      orbitLimits: {
        minDistance: limits?.minDistance ?? DEFAULT_SCENE_META.camera.orbitLimits.minDistance,
        maxDistance: limits?.maxDistance ?? DEFAULT_SCENE_META.camera.orbitLimits.maxDistance,
        azimuthDeg: limits?.azimuth_deg ?? DEFAULT_SCENE_META.camera.orbitLimits.azimuthDeg,
        polarDeg: limits?.polar_deg ?? DEFAULT_SCENE_META.camera.orbitLimits.polarDeg,
      },
    },
    product: {
      position:
        raw.recommended_product_anchor_threejs?.position ??
        raw.product?.position ??
        DEFAULT_SCENE_META.product.position,
      rotation: raw.product?.rotation ?? DEFAULT_SCENE_META.product.rotation,
      scale: raw.product?.scale ?? DEFAULT_SCENE_META.product.scale,
    },
    keyLight: {
      position:
        raw.key_light_direction_threejs?.directional_light_position_suggestion ??
        DEFAULT_SCENE_META.keyLight.position,
      colorLinear:
        raw.key_light_direction_threejs?.color_linear ??
        DEFAULT_SCENE_META.keyLight.colorLinear,
    },
    shadowFloorY:
      raw.shadow_catcher?.y ?? raw.shadowFloorY ?? DEFAULT_SCENE_META.shadowFloorY,
    shadowOpacity:
      raw.shadow_catcher?.opacity_hint ?? DEFAULT_SCENE_META.shadowOpacity,
    shadowSize: raw.shadow_catcher?.size_m ?? DEFAULT_SCENE_META.shadowSize,
  };
}

export interface RuntimeStageParams {
  stageMode: StageMode;
  cameraView: CameraViewMode;
  headFollow: boolean;
  experimentGroup: ExperimentGroup;
  experimentPolarity: ExperimentPolarity;
  negativeDimensions: NegativeDimensionsState;
  brand: PlatformBrand;
  uiModule: UiModuleMode;
  debug: boolean;
  autoDemo: boolean;
}

const MOBILE_OR_TABLET_UA_RE =
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
const SOFTWARE_RENDERER_RE = /SwiftShader|llvmpipe|Software/i;

function detectCapabilityTier(): StageMode {
  if (
    typeof window === 'undefined' ||
    typeof navigator === 'undefined' ||
    typeof document === 'undefined'
  ) {
    return DEFAULT_STAGE_MODE;
  }

  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };

  if (nav.connection?.saveData) {
    return 'image';
  }

  if (
    typeof nav.deviceMemory === 'number' &&
    Number.isFinite(nav.deviceMemory) &&
    nav.deviceMemory <= 2
  ) {
    return 'image';
  }

  const isMobileOrTabletUa = MOBILE_OR_TABLET_UA_RE.test(nav.userAgent ?? '');
  const isCoarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const isNarrowViewport =
    typeof window.innerWidth === 'number' &&
    window.innerWidth > 0 &&
    window.innerWidth <= 1024;

  if (isMobileOrTabletUa || (isCoarsePointer && isNarrowViewport)) {
    return 'low';
  }

  if (
    typeof nav.deviceMemory === 'number' &&
    Number.isFinite(nav.deviceMemory) &&
    nav.deviceMemory <= 4
  ) {
    return 'low';
  }

  if (
    typeof nav.hardwareConcurrency === 'number' &&
    nav.hardwareConcurrency > 0 &&
    nav.hardwareConcurrency <= 4
  ) {
    return 'low';
  }

  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
  try {
    const canvas = document.createElement('canvas');
    gl = (canvas.getContext('webgl2') ??
      canvas.getContext('webgl') ??
      canvas.getContext('experimental-webgl')) as
      | WebGLRenderingContext
      | WebGL2RenderingContext
      | null;

    if (!gl) {
      return 'image';
    }

    const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    if (typeof maxTextureSize === 'number' && maxTextureSize < 8192) {
      return 'low';
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const unmaskedRenderer = debugInfo
      ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
      : null;
    const renderer = String(unmaskedRenderer || gl.getParameter(gl.RENDERER) || '');
    if (SOFTWARE_RENDERER_RE.test(renderer)) {
      return 'low';
    }
  } catch {
    return gl ? 'low' : 'image';
  } finally {
    try {
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // ignore WebGL context cleanup error
    }
  }

  return 'high';
}

/**
 * 根据设备网络（saveData）、UA/触控视口、内存/核心数及 WebGL 能力推荐初始舞台模式。
 * SSR 环境安全回退至 DEFAULT_STAGE_MODE。
 */
export function detectInitialStageMode(): StageMode {
  return detectCapabilityTier();
}

/**
 * 推荐进入 3D 模式时的模型质量档位（'high' | 'low'）。
 */
export function detectRecommendedQuality(): ModelQuality {
  const tier = detectCapabilityTier();
  return tier === 'image' ? 'low' : tier;
}

function parseOptionalBoolParam(raw: string | null): boolean | null {
  if (!raw) return null;
  const val = raw.toLowerCase();
  if (val === '1' || val === 'true') return true;
  if (val === '0' || val === 'false') return false;
  return null;
}

/**
 * 从 URL 查询参数解析舞台模式、摄像头视角、视角跟随、实验分组与正负向实验极性：
 * - ?stage=high | low | image（兼容 3d / v2 / v2x2 -> high，v1 -> low；未指定或未识别时按设备能力自动分级）
 * - ?cam=overview | tabletop（默认 overview）
 * - ?follow=1 | true（默认关闭，开启后镜头随鼠标轻微旋转模拟人眼自然转头）
 * - ?group=A | B | C | D（默认 A，预留四组对照扩展位）
 * - ?polarity=positive | negative 或 ?mode=positive | negative（默认 positive；注意不干扰 ?view=detail&mode=3d）
 * - ?video=V1 | ... | V8（可选预设视频组合覆盖）
 * - ?vd=0|1 & ?io=0|1 & ?di=0|1（可选单维度负向开关覆盖）
 * - ?brand=A | B（默认 A，独立控制平台名称「平台A / 平台B」，与 DI 解耦）
 * - ?debug=1 | true（默认关闭，开启后显示实时光影与落位参数微调浮窗）
 * - ?demo=1 | true 或 ?autoplay=1 | true（默认关闭，开启后进入网页自动播放 46s 统一录制脚本）
 */
export function resolveRuntimeStageParams(
  search: string = typeof window !== 'undefined' ? window.location.search : ''
): RuntimeStageParams {
  const params = new URLSearchParams(search);
  const rawStage = params.get('stage')?.toLowerCase();
  const rawCam = params.get('cam')?.toLowerCase();
  const rawFollow = params.get('follow')?.toLowerCase();
  const rawGroup = params.get('group')?.toUpperCase();
  const rawBrand = params.get('brand')?.toLowerCase();
  const rawDebug = params.get('debug')?.toLowerCase();
  const rawPolarity = params.get('polarity')?.toLowerCase();
  const rawMode = params.get('mode')?.toLowerCase();
  const rawVideo = params.get('video')?.toUpperCase();
  const rawUi = (params.get('ui') ?? params.get('module'))?.toLowerCase();

  let stageMode: StageMode;
  if (rawStage === 'image') {
    stageMode = 'image';
  } else if (rawStage === 'low' || rawStage === 'v1') {
    stageMode = 'low';
  } else if (
    rawStage === 'high' ||
    rawStage === '3d' ||
    rawStage === 'v2' ||
    rawStage === 'v2x2'
  ) {
    stageMode = 'high';
  } else {
    stageMode = DEFAULT_STAGE_MODE;
  }

  const cameraView: CameraViewMode =
    rawCam === 'tabletop' || rawCam === 'table' ? 'tabletop' : DEFAULT_CAMERA_VIEW;

  const headFollow =
    rawFollow === '1' || rawFollow === 'true'
      ? true
      : rawFollow === '0' || rawFollow === 'false'
        ? false
        : DEFAULT_HEAD_FOLLOW;

  const experimentGroup: ExperimentGroup =
    rawGroup === 'A' || rawGroup === 'B' || rawGroup === 'C' || rawGroup === 'D'
      ? rawGroup
      : DEFAULT_EXPERIMENT_GROUP;

  const brand: PlatformBrand =
    rawBrand === 'b' || rawBrand === 'platformb' || rawBrand === 'xingxiang'
      ? 'B'
      : rawBrand === 'a' || rawBrand === 'platforma' || rawBrand === 'qingyun'
        ? 'A'
        : DEFAULT_PLATFORM_BRAND;

  let baseNegative = DEFAULT_EXPERIMENT_POLARITY === 'negative';
  if (rawPolarity === 'negative' || rawMode === 'negative') {
    baseNegative = true;
  } else if (rawPolarity === 'positive' || rawMode === 'positive') {
    baseNegative = false;
  }

  const matchedVideoPreset = rawVideo
    ? EXPERIMENT_VIDEO_PRESETS.find((preset) => preset.id === rawVideo)
    : undefined;

  const vdOverride = parseOptionalBoolParam(params.get('vd'));
  const ioOverride = parseOptionalBoolParam(params.get('io'));
  const diOverride = parseOptionalBoolParam(params.get('di'));

  const negativeDimensions: NegativeDimensionsState = {
    vd: vdOverride ?? matchedVideoPreset?.dimensions.vd ?? baseNegative,
    io: ioOverride ?? matchedVideoPreset?.dimensions.io ?? baseNegative,
    di: diOverride ?? matchedVideoPreset?.dimensions.di ?? baseNegative,
  };

  const experimentPolarity: ExperimentPolarity =
    negativeDimensions.vd || negativeDimensions.io || negativeDimensions.di
      ? 'negative'
      : 'positive';

  const debug = rawDebug === '1' || rawDebug === 'true';
  const uiModule: UiModuleMode =
    rawUi === 'redesign' || rawUi === 'new' || rawUi === 'atelier'
      ? 'redesign'
      : DEFAULT_UI_MODULE;

  const rawAutoDemo =
    parseOptionalBoolParam(params.get('demo')) ??
    parseOptionalBoolParam(params.get('autoplay'));
  const autoDemo = rawAutoDemo ?? false;

  return {
    stageMode,
    cameraView,
    headFollow,
    experimentGroup,
    experimentPolarity,
    negativeDimensions,
    brand,
    uiModule,
    debug,
    autoDemo,
  };
}
