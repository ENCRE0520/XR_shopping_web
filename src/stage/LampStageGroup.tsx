import { ContactShadows, useGLTF } from '@react-three/drei';
import { type ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { type MutableRefObject, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  DRACO_DECODER_PATH,
  type LampColorVariant,
  type LampPlacementMode,
  type LampStageTuningConfig,
} from '../config/stageConfig';
import { LampBoundsOverlay } from './LampBoundsOverlay';
import { extendGltfWithKtx2 } from './gltfLoaders';

export interface CenterLampGestureState {
  targetYaw: number;
  targetPitch: number;
  targetScale: number;
}

export interface TabletopSurfaceBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  y: number;
}

interface LampStageGroupProps {
  url: string;
  visible?: boolean;
  negativeVD?: boolean;
  tuning: LampStageTuningConfig;
  placementMode: LampPlacementMode;
  colorVariant?: LampColorVariant;
  isOneToOne?: boolean;
  showBounds?: boolean;
  showDimensions?: boolean;
  isLampOn?: boolean;
  resetSignal?: number;
  tabletopBounds?: TabletopSurfaceBounds | null;
  centerGestureRef?: MutableRefObject<CenterLampGestureState>;
  isScalingBoundsRef?: MutableRefObject<boolean>;
  onToggleLamp?: () => void;
  /** 可选由配置 JSON 传入的 LED 灯芯局部坐标；未传入时自动按灯芯网格包围盒计算 */
  bulbPositionOverride?: [number, number, number];
  onCalibrationReport?: (report: LampCalibrationReport) => void;
}

export interface LampCalibrationReport {
  bulbCenter: [number, number, number];
  emissiveAdjustedMaterials: Array<{
    name: string;
    originalIntensity: number;
    calibratedIntensity: number;
  }>;
  meshCount: number;
}

interface EmissiveMatEntry {
  material: THREE.MeshStandardMaterial;
  originalIntensity: number;
}

interface AllMatEntry {
  material: THREE.MeshStandardMaterial;
  isBlackBase: boolean;
  isLed: boolean;
  originalMap: THREE.Texture | null;
  originalNormalMap: THREE.Texture | null;
  originalRoughnessMap: THREE.Texture | null;
  originalMetalnessMap: THREE.Texture | null;
  originalBumpMap: THREE.Texture | null;
  originalAoMap: THREE.Texture | null;
  originalMapMinFilter: THREE.MinificationTextureFilter;
  originalMapMagFilter: THREE.MagnificationTextureFilter;
  originalMapAnisotropy: number;
  originalColor: THREE.Color;
  originalEmissive: THREE.Color;
  originalRoughness: number;
  originalMetalness: number;
  originalEnvMapIntensity: number;
  originalClearcoat: number;
  originalClearcoatRoughness: number;
  originalSheen: number;
  originalTransmission: number;
}

const degradedTextureCache = new WeakMap<THREE.Texture, THREE.Texture>();

/**
 * 为负向 3D 失真生成低清发糊漫反射贴图（二次降采样 + 模糊过滤，保留原纹理 UV 变换与色彩空间）
 */
function getDegradedBlurredTexture(tex: THREE.Texture): THREE.Texture {
  const cached = degradedTextureCache.get(tex);
  if (cached) return cached;

  const img = tex.image as
    | (CanvasImageSource & { width?: number; height?: number })
    | undefined;
  const srcW = Number(img?.width ?? 0);
  const srcH = Number(img?.height ?? 0);

  if (typeof document !== 'undefined' && img && srcW > 0 && srcH > 0) {
    try {
      const tinySize = 20;
      const outSize = 48;
      const tinyCanvas = document.createElement('canvas');
      tinyCanvas.width = tinySize;
      tinyCanvas.height = tinySize;
      const tinyCtx = tinyCanvas.getContext('2d');

      const outCanvas = document.createElement('canvas');
      outCanvas.width = outSize;
      outCanvas.height = outSize;
      const outCtx = outCanvas.getContext('2d');

      if (tinyCtx && outCtx) {
        tinyCtx.imageSmoothingEnabled = true;
        tinyCtx.imageSmoothingQuality = 'low';
        tinyCtx.drawImage(img, 0, 0, tinySize, tinySize);

        // 对极暗金属/炭黑贴图抬升暗部，防止去反射后整体糊成纯黑，确保能看清粗糙发糊塑料质感
        const imgData = tinyCtx.getImageData(0, 0, tinySize, tinySize);
        const px = imgData.data;
        let lumSum = 0;
        const totalPx = tinySize * tinySize;
        for (let p = 0; p < px.length; p += 4) {
          lumSum += 0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2];
        }
        if (totalPx > 0 && lumSum / totalPx < 65) {
          for (let p = 0; p < px.length; p += 4) {
            px[p] = Math.min(255, Math.round(58 + px[p] * 0.78));
            px[p + 1] = Math.min(255, Math.round(60 + px[p + 1] * 0.78));
            px[p + 2] = Math.min(255, Math.round(65 + px[p + 2] * 0.78));
          }
          tinyCtx.putImageData(imgData, 0, 0);
        }

        outCtx.imageSmoothingEnabled = true;
        outCtx.imageSmoothingQuality = 'medium';
        outCtx.filter = 'blur(1.6px) contrast(0.84)';
        outCtx.drawImage(tinyCanvas, 0, 0, outSize, outSize);
        outCtx.filter = 'none';

        const degraded = new THREE.CanvasTexture(outCanvas);
        degraded.colorSpace = tex.colorSpace;
        degraded.wrapS = tex.wrapS;
        degraded.wrapT = tex.wrapT;
        degraded.repeat.copy(tex.repeat);
        degraded.offset.copy(tex.offset);
        degraded.center.copy(tex.center);
        degraded.rotation = tex.rotation;
        degraded.flipY = tex.flipY;
        degraded.anisotropy = 1;
        degraded.minFilter = THREE.LinearFilter;
        degraded.magFilter = THREE.LinearFilter;
        degraded.generateMipmaps = false;
        degraded.needsUpdate = true;

        degradedTextureCache.set(tex, degraded);
        return degraded;
      }
    } catch {
      // 压缩纹理（如 KTX2）不支持 Canvas drawImage，走低滤波降级路径
    }
  }

  return tex;
}

interface FadeMatEntry {
  material: THREE.MeshStandardMaterial;
  originalOpacity: number;
  originalTransparent: boolean;
}

const TOGGLE_ANIM_DURATION_SEC = 0.95;
const PLACE_TO_TABLE_DURATION_SEC = 1.15;
const PLACE_TO_CENTER_DURATION_SEC = 0.88;
const REVEAL_IN_DURATION_SEC = 0.42;
const REVEAL_IN_DELAY_SEC = 0.04;
const REVEAL_OUT_DURATION_SEC = 0.2;
const SHADE_OFF_ANGLE_RAD = 0; // 0°：默认关灯姿态（水平帽檐、顶杆竖直）
const SHADE_ON_ANGLE_RAD = Math.PI / 4; // 45°：开灯倾斜照明角度

let cachedWarmGlowCanvas: HTMLCanvasElement | null = null;
let cachedBaseContactAoCanvas: HTMLCanvasElement | null = null;
let cachedRadialAlphaCanvas: HTMLCanvasElement | null = null;

function createRadialGradientCanvas(
  size: number,
  stops: ReadonlyArray<readonly [number, string]>
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    for (const [offset, color] of stops) {
      grad.addColorStop(offset, color);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return canvas;
}

function createCanvasTextureFromCached(
  canvas: HTMLCanvasElement | null,
  colorSpace: THREE.ColorSpace
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(
    (canvas ?? undefined) as unknown as HTMLCanvasElement
  );
  tex.colorSpace = colorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 动态生成桌面暖黄光晕 Canvas 径向羽化贴图（中心 #ffd89b，外缘平滑衰减至完全透明）
 */
function createWarmGlowTexture(): THREE.CanvasTexture {
  if (!cachedWarmGlowCanvas) {
    cachedWarmGlowCanvas = createRadialGradientCanvas(512, [
      [0.0, 'rgba(255, 216, 155, 1.0)'],
      [0.18, 'rgba(255, 216, 155, 0.78)'],
      [0.42, 'rgba(255, 211, 142, 0.36)'],
      [0.68, 'rgba(255, 204, 128, 0.11)'],
      [0.86, 'rgba(255, 198, 118, 0.022)'],
      [1.0, 'rgba(255, 198, 118, 0.0)'],
    ]);
  }
  return createCanvasTextureFromCached(cachedWarmGlowCanvas, THREE.SRGBColorSpace);
}

/**
 * 动态生成底座与茶几木面紧密贴合的环境遮蔽接触阴影贴图（核心深暗、外缘柔和自然羽化）
 */
function createBaseContactAoTexture(): THREE.CanvasTexture {
  if (!cachedBaseContactAoCanvas) {
    cachedBaseContactAoCanvas = createRadialGradientCanvas(256, [
      [0.0, 'rgba(22, 15, 10, 0.72)'],
      [0.38, 'rgba(22, 15, 10, 0.54)'],
      [0.56, 'rgba(24, 17, 12, 0.22)'],
      [0.76, 'rgba(26, 18, 13, 0.05)'],
      [1.0, 'rgba(26, 18, 13, 0.0)'],
    ]);
  }
  return createCanvasTextureFromCached(cachedBaseContactAoCanvas, THREE.SRGBColorSpace);
}

/**
 * 动态生成桌面高光反射层的径向透明度遮罩 alphaMap（彻底消除矩形/圆形硬边）
 */
function createRadialAlphaTexture(): THREE.CanvasTexture {
  if (!cachedRadialAlphaCanvas) {
    cachedRadialAlphaCanvas = createRadialGradientCanvas(512, [
      [0.0, 'rgba(255, 255, 255, 1.0)'],
      [0.32, 'rgba(225, 225, 225, 1.0)'],
      [0.6, 'rgba(128, 128, 128, 1.0)'],
      [0.82, 'rgba(34, 34, 34, 1.0)'],
      [1.0, 'rgba(0, 0, 0, 1.0)'],
    ]);
  }
  return createCanvasTextureFromCached(cachedRadialAlphaCanvas, THREE.NoColorSpace);
}

/**
 * 主角 3D 台灯与桌面「光学融合层」组合（LampGroup）
 * - 常驻预挂载，进入 3D 模式时播放平滑渐显 + 放大入场动画，杜绝首次挂载着色器编译卡顿；
 * - 桌面试摆时采用底座紧密接触 AO 阴影 + 实时落地重烘焙 ContactShadows + 柔和定向投影 + 跟随灯罩朝向的真实聚光灯与暖光斑。
 */
export function LampStageGroup({
  url,
  visible = true,
  negativeVD = false,
  tuning,
  placementMode,
  colorVariant = 'black-white',
  isOneToOne = false,
  showBounds = false,
  showDimensions = false,
  isLampOn,
  resetSignal = 0,
  tabletopBounds = null,
  centerGestureRef,
  isScalingBoundsRef,
  onToggleLamp,
  bulbPositionOverride,
  onCalibrationReport,
}: LampStageGroupProps) {
  const { scene } = useGLTF(url, DRACO_DECODER_PATH, true, extendGltfWithKtx2);
  const { camera, gl, scene: rootScene, invalidate } = useThree();
  const mountBakeFramesRef = useRef<number>(3);

  // 启用局部裁剪平面，并在台灯挂入后一次性预编译本体与桌面光学融合层着色器，消除首次进 3D 及落桌中途的编译卡顿
  useEffect(() => {
    gl.localClippingEnabled = true;
    const rafId = window.requestAnimationFrame(() => {
      const root = rootGroupRef.current;
      const outer = outerGroupRef.current;
      const fx = tabletopFxGroupRef.current;
      if (!root || !outer) return;
      const prevRootVis = root.visible;
      const prevOuterVis = outer.visible;
      const prevFxVis = fx ? fx.visible : false;
      root.visible = true;
      outer.visible = true;
      if (fx) fx.visible = true;
      gl.compile(rootScene, camera);
      root.visible = prevRootVis;
      outer.visible = prevOuterVis;
      if (fx) fx.visible = prevFxVis;
      invalidate();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [camera, gl, invalidate, rootScene, scene]);

  useEffect(() => {
    mountBakeFramesRef.current = Math.max(mountBakeFramesRef.current, 3);
    poseDirtyRef.current = true;
    lightingDirtyRef.current = true;
    invalidate();
  }, [
    visible,
    negativeVD,
    placementMode,
    tuning,
    colorVariant,
    isOneToOne,
    tabletopBounds,
    isLampOn,
    resetSignal,
    invalidate,
  ]);

  const resolvedTableBounds = useMemo<TabletopSurfaceBounds>(() => {
    if (tabletopBounds) return tabletopBounds;
    const [ax, ay, az] = tuning.position;
    return {
      minX: ax - 0.34,
      maxX: ax + 0.34,
      minZ: az - 0.48,
      maxZ: az + 0.48,
      y: ay,
    };
  }, [tabletopBounds, tuning.position]);

  const tabletopClippingPlanes = useMemo(
    () => [
      new THREE.Plane(new THREE.Vector3(1, 0, 0), -resolvedTableBounds.minX),
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), resolvedTableBounds.maxX),
      new THREE.Plane(new THREE.Vector3(0, 0, 1), -resolvedTableBounds.minZ),
      new THREE.Plane(new THREE.Vector3(0, 0, -1), resolvedTableBounds.maxZ),
    ],
    [resolvedTableBounds]
  );

  const rootGroupRef = useRef<THREE.Group>(null);
  const outerGroupRef = useRef<THREE.Group>(null);
  const pivotGroupRef = useRef<THREE.Group>(null);
  const lastFadeOpacityRef = useRef<number>(-1);
  const lastPowerAppliedRef = useRef<number>(-1);
  const lastBulbIntensityRef = useRef<number>(tuning.bulbEmissiveIntensity);
  const poseDirtyRef = useRef<boolean>(true);
  const lightingDirtyRef = useRef<boolean>(true);
  const lastFxFadeAppliedRef = useRef<number>(-1);
  const lastPointIntensityTuningRef = useRef<number>(-1);
  const lastWarmGlowOpacityTuningRef = useRef<number>(-1);
  const lastReflectionOpacityTuningRef = useRef<number>(-1);
  const lastReflectionRoughnessTuningRef = useRef<number>(-1);
  const lastPoseStateRef = useRef<{
    placeT: number;
    easedReveal: number;
    easedProgress: number;
    oneToOneT: number;
    yaw: number;
    pitch: number;
    scale: number;
    posX: number;
    posY: number;
    posZ: number;
    tuningScale: number;
    tableY: number;
    negativeVD: boolean;
    camPosX: number;
    camPosY: number;
    camPosZ: number;
    camQuatX: number;
    camQuatY: number;
    camQuatZ: number;
    camQuatW: number;
    spotComputedForPower: boolean;
  }>({
    placeT: -1,
    easedReveal: -1,
    easedProgress: -1,
    oneToOneT: -1,
    yaw: Number.NaN,
    pitch: Number.NaN,
    scale: Number.NaN,
    posX: Number.NaN,
    posY: Number.NaN,
    posZ: Number.NaN,
    tuningScale: Number.NaN,
    tableY: Number.NaN,
    negativeVD: false,
    camPosX: Number.NaN,
    camPosY: Number.NaN,
    camPosZ: Number.NaN,
    camQuatX: Number.NaN,
    camQuatY: Number.NaN,
    camQuatZ: Number.NaN,
    camQuatW: Number.NaN,
    spotComputedForPower: false,
  });
  const modelOffsetGroupRef = useRef<THREE.Group>(null);
  const tabletopFxGroupRef = useRef<THREE.Group>(null);
  const emissiveEntriesRef = useRef<EmissiveMatEntry[]>([]);
  const allMatEntriesRef = useRef<AllMatEntry[]>([]);
  const fadeMatEntriesRef = useRef<FadeMatEntry[]>([]);
  const pointLightRef = useRef<THREE.PointLight>(null);
  const spotLightRef = useRef<THREE.SpotLight>(null);
  const spotTargetRef = useRef<THREE.Object3D>(null);
  const warmGlowMeshRef = useRef<THREE.Mesh>(null);
  const baseContactAoMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const shadowPlaneMatRef = useRef<THREE.ShadowMaterial>(null);
  const warmGlowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const reflectionMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const animProgressRef = useRef<number>(tuning.lampOn ? 1 : 0);
  const lampPowerRef = useRef<number>(tuning.lampOn ? 1 : 0);
  const placementProgressRef = useRef<number>(placementMode === 'tabletop' ? 1 : 0);
  const prevPlacementModeRef = useRef<LampPlacementMode>(placementMode);
  const oneToOneBlendRef = useRef<number>(isOneToOne ? 1 : 0);
  const revealProgressRef = useRef<number>(visible ? 1 : 0);
  const revealDelayRef = useRef<number>(0);
  const prevVisibleRef = useRef<boolean>(visible);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const [isToggleAnimating, setIsToggleAnimating] = useState(false);
  const [isLandingBake, setIsLandingBake] = useState(false);
  const landingBakeFramesRef = useRef<number>(0);
  const hasBakedForTabletopRef = useRef<boolean>(placementMode === 'tabletop');

  // 居中与桌面模式手势旋转/缩放平滑状态
  const smoothCenterYawRef = useRef(0);
  const smoothCenterPitchRef = useRef(0);
  const smoothCenterScaleRef = useRef(1);
  const liveScaleRef = useRef(1);
  const camForwardRef = useRef(new THREE.Vector3());
  const camUpRef = useRef(new THREE.Vector3());
  const camRightRef = useRef(new THREE.Vector3());
  const worldUpRef = useRef(new THREE.Vector3(0, 1, 0));
  const yawQuatRef = useRef(new THREE.Quaternion());
  const pitchQuatRef = useRef(new THREE.Quaternion());
  const centerPosRef = useRef(new THREE.Vector3());
  const tabletopPosRef = useRef(new THREE.Vector3());
  const identityQuatRef = useRef(new THREE.Quaternion());
  const vdTiltEulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const tempBulbPosRef = useRef(new THREE.Vector3());
  const tempShadeOriginWorldRef = useRef(new THREE.Vector3());
  const tempShadeDownWorldRef = useRef(new THREE.Vector3());
  const tempBeamDirPivotRef = useRef(new THREE.Vector3());
  const tempGlowWorldRef = useRef(new THREE.Vector3());

  const warmGlowTexture = useMemo(() => createWarmGlowTexture(), []);
  const baseContactAoTexture = useMemo(() => createBaseContactAoTexture(), []);
  const reflectionAlphaMap = useMemo(() => createRadialAlphaTexture(), []);

  useEffect(() => {
    return () => {
      warmGlowTexture.dispose();
      baseContactAoTexture.dispose();
      reflectionAlphaMap.dispose();
    };
  }, [warmGlowTexture, baseContactAoTexture, reflectionAlphaMap]);

  useEffect(() => {
    if (!isToggleAnimating && !isLandingBake) {
      mountBakeFramesRef.current = Math.max(mountBakeFramesRef.current, 3);
    }
    invalidate();
  }, [invalidate, isLandingBake, isToggleAnimating]);

  const baseNode = useMemo(() => scene.getObjectByName('Lamp_Base') ?? null, [scene]);
  const shadePivotNode = useMemo(
    () => scene.getObjectByName('Lamp_ShadePivot') ?? null,
    [scene]
  );

  // 底座朝向在居中查看与桌面试摆中始终保持一致，确保双向切换无角度变化
  useEffect(() => {
    if (baseNode) {
      baseNode.rotation.set(0, -Math.PI, 0);
      invalidate();
    }
  }, [baseNode, invalidate]);

  const hasMountedAnimRef = useRef(false);
  useEffect(() => {
    if (!hasMountedAnimRef.current) {
      hasMountedAnimRef.current = true;
      const initialProgress = tuning.lampOn ? 1 : 0;
      animProgressRef.current = initialProgress;
      lampPowerRef.current = initialProgress;
      if (shadePivotNode) {
        shadePivotNode.rotation.z = tuning.lampOn
          ? SHADE_ON_ANGLE_RAD
          : SHADE_OFF_ANGLE_RAD;
      }
      return;
    }
    setIsToggleAnimating(true);
  }, [shadePivotNode, tuning.lampOn]);

  const {
    bulbMesh,
    bulbGeomCenter,
    bulbCenter,
    glowAnchorXZ,
    modelVisualCenter,
  } =
    useMemo(() => {
      scene.updateMatrixWorld(true);
      const invRoot = new THREE.Matrix4().copy(scene.matrixWorld).invert();
      const fullBox = new THREE.Box3().setFromObject(scene);
      fullBox.applyMatrix4(invRoot);
      const visualCenterVec = new THREE.Vector3();
      fullBox.getCenter(visualCenterVec);

      const box = new THREE.Box3();
      const localCenter = new THREE.Vector3();

      let foundBulbMesh: THREE.Mesh | null = null;
      let shadeMesh: THREE.Mesh | null = null;
      let baseMesh: THREE.Mesh | null = null;

      scene.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;
        const lower = obj.name.toLowerCase();
        if (!foundBulbMesh && (lower.includes('bulb') || lower.includes('led'))) {
          foundBulbMesh = obj as THREE.Mesh;
        }
        if (!shadeMesh && lower.includes('shade') && !lower.includes('stem')) {
          shadeMesh = obj as THREE.Mesh;
        }
        if (!baseMesh && lower.includes('base')) {
          baseMesh = obj as THREE.Mesh;
        }
      });

      const targetForBulb = foundBulbMesh ?? shadeMesh;
      const geomCenter = new THREE.Vector3(0, 0, 0);
      if (targetForBulb) {
        const meshRef = targetForBulb as THREE.Mesh;
        if (!meshRef.geometry.boundingBox) {
          meshRef.geometry.computeBoundingBox();
        }
        meshRef.geometry.boundingBox?.getCenter(geomCenter);
      }

      let computedBulb: [number, number, number] = [0.02, 0.28, -0.03];
      if (targetForBulb) {
        box.setFromObject(targetForBulb);
        box.applyMatrix4(invRoot);
        box.getCenter(localCenter);
        computedBulb = [
          Number(localCenter.x.toFixed(4)),
          Number(localCenter.y.toFixed(4)),
          Number(localCenter.z.toFixed(4)),
        ];
      }

      let anchorXZ: [number, number] = [0, 0];
      if (baseMesh) {
        box.setFromObject(baseMesh);
        box.applyMatrix4(invRoot);
        box.getCenter(localCenter);
        anchorXZ = [
          Number(localCenter.x.toFixed(4)),
          Number(localCenter.z.toFixed(4)),
        ];
      }

      return {
        bulbMesh: foundBulbMesh as THREE.Mesh | null,
        bulbGeomCenter: geomCenter,
        bulbCenter: bulbPositionOverride ?? computedBulb,
        glowAnchorXZ: anchorXZ,
        modelVisualCenter: [
          Number(visualCenterVec.x.toFixed(4)),
          Number(visualCenterVec.y.toFixed(4)),
          Number(visualCenterVec.z.toFixed(4)),
        ] as [number, number, number],
      };
    }, [bulbPositionOverride, scene]);

  useEffect(() => {
    poseDirtyRef.current = true;
    lightingDirtyRef.current = true;
    invalidate();
  }, [baseNode, bulbMesh, invalidate, modelVisualCenter, shadePivotNode]);

  useEffect(() => {
    const visitedMaterials = new Set<THREE.Material>();
    const emissiveEntries: EmissiveMatEntry[] = [];
    const allMatEntries: AllMatEntry[] = [];
    const fadeMatEntries: FadeMatEntry[] = [];
    const adjustedReport: LampCalibrationReport['emissiveAdjustedMaterials'] = [];
    let meshCount = 0;

    scene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      meshCount += 1;

      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((mat) => {
        if (!mat || visitedMaterials.has(mat)) return;
        visitedMaterials.add(mat);

        if (
          mat instanceof THREE.MeshStandardMaterial ||
          mat instanceof THREE.MeshPhysicalMaterial
        ) {
          mat.envMapIntensity = 1.15;

          if (!mat.userData.__origFadeSaved) {
            mat.userData.__origFadeSaved = true;
            mat.userData.__origOpacity = mat.opacity;
            mat.userData.__origTransparent = mat.transparent;
          }
          fadeMatEntries.push({
            material: mat,
            originalOpacity: (mat.userData.__origOpacity as number) ?? 1,
            originalTransparent: (mat.userData.__origTransparent as boolean) ?? false,
          });

          const lowerName = mat.name.toLowerCase();
          const hasEmissiveColor =
            mat.emissive &&
            (mat.emissive.r > 0.01 || mat.emissive.g > 0.01 || mat.emissive.b > 0.01);
          const isLedMaterial =
            hasEmissiveColor ||
            lowerName.includes('bulb') ||
            lowerName.includes('led') ||
            lowerName.includes('emissive');

          if (isLedMaterial && !hasEmissiveColor) {
            mat.emissive = new THREE.Color('#ffd89b');
          }

          if (!mat.userData.__origColorSaved) {
            mat.userData.__origColorSaved = true;
            mat.userData.__origMap = mat.map;
            mat.userData.__origNormalMap = mat.normalMap;
            mat.userData.__origRoughnessMap = mat.roughnessMap;
            mat.userData.__origMetalnessMap = mat.metalnessMap;
            mat.userData.__origBumpMap = mat.bumpMap;
            mat.userData.__origAoMap = mat.aoMap;
            mat.userData.__origMapMinFilter = mat.map?.minFilter ?? THREE.LinearMipmapLinearFilter;
            mat.userData.__origMapMagFilter = mat.map?.magFilter ?? THREE.LinearFilter;
            mat.userData.__origMapAnisotropy = mat.map?.anisotropy ?? 1;
            mat.userData.__origColor = mat.color.clone();
            mat.userData.__origEmissive = mat.emissive.clone();
            mat.userData.__origRoughness = mat.roughness;
            mat.userData.__origMetalness = mat.metalness;
            mat.userData.__origEnvMapIntensity = mat.envMapIntensity;
            mat.userData.__origClearcoat =
              mat instanceof THREE.MeshPhysicalMaterial ? mat.clearcoat : 0;
            mat.userData.__origClearcoatRoughness =
              mat instanceof THREE.MeshPhysicalMaterial ? mat.clearcoatRoughness : 0;
            mat.userData.__origSheen =
              mat instanceof THREE.MeshPhysicalMaterial ? mat.sheen : 0;
            mat.userData.__origTransmission =
              mat instanceof THREE.MeshPhysicalMaterial ? mat.transmission : 0;
          }

          allMatEntries.push({
            material: mat,
            isBlackBase: lowerName.includes('black'),
            isLed: isLedMaterial,
            originalMap: (mat.userData.__origMap as THREE.Texture | null) ?? null,
            originalNormalMap: (mat.userData.__origNormalMap as THREE.Texture | null) ?? null,
            originalRoughnessMap:
              (mat.userData.__origRoughnessMap as THREE.Texture | null) ?? null,
            originalMetalnessMap:
              (mat.userData.__origMetalnessMap as THREE.Texture | null) ?? null,
            originalBumpMap: (mat.userData.__origBumpMap as THREE.Texture | null) ?? null,
            originalAoMap: (mat.userData.__origAoMap as THREE.Texture | null) ?? null,
            originalMapMinFilter:
              (mat.userData.__origMapMinFilter as THREE.MinificationTextureFilter) ??
              THREE.LinearMipmapLinearFilter,
            originalMapMagFilter:
              (mat.userData.__origMapMagFilter as THREE.MagnificationTextureFilter) ??
              THREE.LinearFilter,
            originalMapAnisotropy: (mat.userData.__origMapAnisotropy as number) ?? 1,
            originalColor: (mat.userData.__origColor as THREE.Color).clone(),
            originalEmissive: (mat.userData.__origEmissive as THREE.Color).clone(),
            originalRoughness: (mat.userData.__origRoughness as number) ?? mat.roughness,
            originalMetalness: (mat.userData.__origMetalness as number) ?? mat.metalness,
            originalEnvMapIntensity:
              (mat.userData.__origEnvMapIntensity as number) ?? mat.envMapIntensity,
            originalClearcoat: (mat.userData.__origClearcoat as number) ?? 0,
            originalClearcoatRoughness: (mat.userData.__origClearcoatRoughness as number) ?? 0,
            originalSheen: (mat.userData.__origSheen as number) ?? 0,
            originalTransmission: (mat.userData.__origTransmission as number) ?? 0,
          });

          if (isLedMaterial) {
            const origIntensity = mat.emissiveIntensity ?? 1;
            const calibratedIntensity = tuning.bulbEmissiveIntensity;
            mat.emissiveIntensity = tuning.lampOn ? calibratedIntensity : 0;

            emissiveEntries.push({
              material: mat,
              originalIntensity: origIntensity,
            });
            adjustedReport.push({
              name: mat.name || mesh.name,
              originalIntensity: origIntensity,
              calibratedIntensity,
            });
          }

          mat.needsUpdate = true;
        }
      });
    });

    emissiveEntriesRef.current = emissiveEntries;
    allMatEntriesRef.current = allMatEntries;
    fadeMatEntriesRef.current = fadeMatEntries;
    onCalibrationReport?.({
      bulbCenter,
      emissiveAdjustedMaterials: adjustedReport,
      meshCount,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bulbCenter, scene, onCalibrationReport]);

  // 根据「黑白 / 橙白」配色与「负向 3D 视觉失真 (negativeVD)」实时切换材质并支持无损瞬时还原
  useEffect(() => {
    const entries = allMatEntriesRef.current;
    const vdPlasticGrey = new THREE.Color('#70757e');
    const vdMapTint = new THREE.Color('#eceff4');
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const mat = entry.material;

      if (entry.originalMap && !negativeVD) {
        if (
          entry.originalMap.minFilter !== entry.originalMapMinFilter ||
          entry.originalMap.magFilter !== entry.originalMapMagFilter ||
          entry.originalMap.anisotropy !== entry.originalMapAnisotropy
        ) {
          entry.originalMap.minFilter = entry.originalMapMinFilter;
          entry.originalMap.magFilter = entry.originalMapMagFilter;
          entry.originalMap.anisotropy = entry.originalMapAnisotropy;
          entry.originalMap.needsUpdate = true;
        }
      }

      if (entry.isBlackBase && colorVariant === 'orange-white') {
        mat.map = null;
        mat.normalMap = null;
        mat.roughnessMap = null;
        mat.metalnessMap = null;
        mat.bumpMap = null;
        mat.aoMap = null;
        mat.color.set('#f46224');
        mat.roughness = 0.14;
        mat.metalness = 0.08;
        mat.envMapIntensity = 1.45;
        if (mat instanceof THREE.MeshPhysicalMaterial) {
          mat.clearcoat = 0.85;
          mat.clearcoatRoughness = 0.08;
          mat.sheen = entry.originalSheen;
          mat.transmission = entry.originalTransmission;
        }
      } else {
        mat.map = entry.originalMap;
        mat.normalMap = entry.originalNormalMap;
        mat.roughnessMap = entry.originalRoughnessMap;
        mat.metalnessMap = entry.originalMetalnessMap;
        mat.bumpMap = entry.originalBumpMap;
        mat.aoMap = entry.originalAoMap;
        mat.color.copy(entry.originalColor);
        mat.roughness = entry.originalRoughness;
        mat.metalness = entry.originalMetalness;
        mat.envMapIntensity = entry.originalEnvMapIntensity;
        if (mat instanceof THREE.MeshPhysicalMaterial) {
          mat.clearcoat = entry.originalClearcoat;
          mat.clearcoatRoughness = entry.originalClearcoatRoughness;
          mat.sheen = entry.originalSheen;
          mat.transmission = entry.originalTransmission;
        }
      }

      if (entry.isLed) {
        mat.emissive.copy(entry.originalEmissive);
      }

      if (negativeVD) {
        // 材质退化 + 贴图发糊 + 关闭环境反射：剥离法线/粗糙度等微表面贴图，退化为粗糙低清塑料
        mat.normalMap = null;
        mat.roughnessMap = null;
        mat.metalnessMap = null;
        mat.bumpMap = null;
        mat.aoMap = null;

        const hasDiffuseMap = !(entry.isBlackBase && colorVariant === 'orange-white') && Boolean(entry.originalMap);
        if (hasDiffuseMap && entry.originalMap) {
          const degradedMap = getDegradedBlurredTexture(entry.originalMap);
          if (degradedMap === entry.originalMap) {
            entry.originalMap.minFilter = THREE.NearestMipmapNearestFilter;
            entry.originalMap.magFilter = THREE.NearestFilter;
            entry.originalMap.anisotropy = 1;
            entry.originalMap.needsUpdate = true;
          }
          mat.map = degradedMap;
        }

        if (entry.isBlackBase && colorVariant === 'orange-white') {
          mat.color.set('#c96e4b');
        } else if (hasDiffuseMap) {
          // 保留纹理亮部与发糊细节，避免纯暗乘法把灯罩/底座压成纯黑剪影
          mat.color.copy(vdMapTint);
        } else {
          // 无漫反射贴图的深色表面抬升为发灰粗糙廉价塑料质感，暴露生硬塑料漫反射与宽高光
          mat.color.copy(entry.originalColor).lerp(vdPlasticGrey, 0.62);
        }

        mat.roughness = entry.isBlackBase ? 0.56 : 0.72;
        mat.metalness = 0;
        mat.envMapIntensity = 0;
        if (mat instanceof THREE.MeshPhysicalMaterial) {
          mat.clearcoat = 0;
          mat.clearcoatRoughness = 0.7;
          mat.sheen = 0;
          mat.transmission = 0;
        }
        if (entry.isLed) {
          mat.emissive.set('#e4e6e0');
        }
      }

      mat.needsUpdate = true;
    }
    lightingDirtyRef.current = true;
    invalidate();
  }, [colorVariant, negativeVD, invalidate, scene]);

  useFrame((_, delta) => {
    const outer = outerGroupRef.current;
    const pivot = pivotGroupRef.current;

    // 快速路径 1：隐藏且过渡已完全收束，跳过 Math.exp 与一切场景/材质写入
    if (
      !visible &&
      prevVisibleRef.current === false &&
      revealProgressRef.current <= 0.002 &&
      revealDelayRef.current <= 0 &&
      (!rootGroupRef.current || !rootGroupRef.current.visible) &&
      (!outer || !outer.visible) &&
      (!tabletopFxGroupRef.current || !tabletopFxGroupRef.current.visible) &&
      (!spotLightRef.current || !spotLightRef.current.castShadow)
    ) {
      revealProgressRef.current = 0;
      mountBakeFramesRef.current = 0;
      return;
    }

    // 快速路径 2：显示且所有动画均已收束；若位姿/灯光未脏且（居中模式下）相机未动，直接返回
    const targetPlacementGoal = placementMode === 'tabletop' ? 1 : 0;
    const targetAnimGoal = tuning.lampOn ? 1 : 0;
    const targetPowerGoal = tuning.lampOn ? 1 : 0;
    const targetYawGoal = centerGestureRef?.current.targetYaw ?? 0;
    const targetPitchGoal =
      placementMode === 'center' ? (centerGestureRef?.current.targetPitch ?? 0) : 0;
    const targetScaleGoal =
      placementMode === 'center' ? (centerGestureRef?.current.targetScale ?? 1) : 1;
    const targetOneToOneGoal = isOneToOne ? 1 : 0;
    const lastPose = lastPoseStateRef.current;
    const isTabletopSettled =
      placementMode === 'tabletop' &&
      placementProgressRef.current === 1 &&
      revealProgressRef.current >= 1;
    const cameraUnchanged =
      isTabletopSettled ||
      (Math.abs(camera.position.x - lastPose.camPosX) < 1e-7 &&
        Math.abs(camera.position.y - lastPose.camPosY) < 1e-7 &&
        Math.abs(camera.position.z - lastPose.camPosZ) < 1e-7 &&
        Math.abs(camera.quaternion.x - lastPose.camQuatX) < 1e-7 &&
        Math.abs(camera.quaternion.y - lastPose.camQuatY) < 1e-7 &&
        Math.abs(camera.quaternion.z - lastPose.camQuatZ) < 1e-7 &&
        Math.abs(camera.quaternion.w - lastPose.camQuatW) < 1e-7);

    if (
      visible &&
      prevVisibleRef.current === true &&
      mountBakeFramesRef.current === 0 &&
      revealDelayRef.current <= 0 &&
      revealProgressRef.current >= 1 &&
      prevPlacementModeRef.current === placementMode &&
      placementProgressRef.current === targetPlacementGoal &&
      !(placementMode === 'tabletop' && !hasBakedForTabletopRef.current) &&
      landingBakeFramesRef.current === 0 &&
      !isLandingBake &&
      animProgressRef.current === targetAnimGoal &&
      !isToggleAnimating &&
      lampPowerRef.current === targetPowerGoal &&
      smoothCenterYawRef.current === targetYawGoal &&
      smoothCenterPitchRef.current === targetPitchGoal &&
      smoothCenterScaleRef.current === targetScaleGoal &&
      oneToOneBlendRef.current === targetOneToOneGoal &&
      !poseDirtyRef.current &&
      !lightingDirtyRef.current &&
      cameraUnchanged &&
      outer &&
      pivot &&
      outer.visible &&
      (!rootGroupRef.current || rootGroupRef.current.visible)
    ) {
      return;
    }

    const dt = Math.min(delta, 0.05);
    let gestureAlpha: number | null = null;
    const getGestureAlpha = () => {
      if (gestureAlpha === null) {
        gestureAlpha = 1 - Math.exp(-10.0 * dt);
      }
      return gestureAlpha;
    };
    let needsNextFrame = false;

    if (mountBakeFramesRef.current > 0) {
      mountBakeFramesRef.current -= 1;
      if (mountBakeFramesRef.current > 0) {
        needsNextFrame = true;
      }
    }

    // -1. 进入/退出 3D 模式的平滑渐显放大动画（微延迟错峰避开主窗口起手帧，零卡顿）
    if (prevVisibleRef.current !== visible) {
      prevVisibleRef.current = visible;
      poseDirtyRef.current = true;
      lightingDirtyRef.current = true;
      if (visible) {
        revealDelayRef.current = REVEAL_IN_DELAY_SEC;
      } else {
        revealDelayRef.current = 0;
      }
    }

    if (visible) {
      if (revealDelayRef.current > 0) {
        revealDelayRef.current = Math.max(0, revealDelayRef.current - dt);
      } else if (revealProgressRef.current < 1) {
        revealProgressRef.current = Math.min(
          1,
          revealProgressRef.current + dt / REVEAL_IN_DURATION_SEC
        );
      }
      if (revealDelayRef.current > 0 || revealProgressRef.current < 1) {
        needsNextFrame = true;
      }
    } else if (revealProgressRef.current > 0) {
      revealProgressRef.current = Math.max(
        0,
        revealProgressRef.current - dt / REVEAL_OUT_DURATION_SEC
      );
      if (revealProgressRef.current > 0) {
        needsNextFrame = true;
      }
    }

    const rawReveal = revealProgressRef.current;
    const easedReveal = 1 - Math.pow(1 - rawReveal, 3);
    if (!outer || !pivot) {
      if (needsNextFrame) invalidate();
      return;
    }

    const isVisibleNow = rawReveal > 0.002;
    if (rootGroupRef.current && rootGroupRef.current.visible !== isVisibleNow) {
      rootGroupRef.current.visible = isVisibleNow;
    }
    if (outer.visible !== isVisibleNow) {
      outer.visible = isVisibleNow;
    }
    // 采用纯缩放+微浮入场替代修改 material.transparent，彻底消除进出 3D 时的着色器二次编译卡顿
    void lastFadeOpacityRef;
    void fadeMatEntriesRef;

    if (!isVisibleNow) {
      if (tabletopFxGroupRef.current && tabletopFxGroupRef.current.visible) {
        tabletopFxGroupRef.current.visible = false;
      }
      if (spotLightRef.current && spotLightRef.current.castShadow) {
        spotLightRef.current.castShadow = false;
      }
      lastPose.spotComputedForPower = false;
      if (needsNextFrame) invalidate();
      return;
    }

    // 切换模式时将累计偏航角归一化到 [-π, π]，避免桌面试摆多圈旋转后切回居中时倒转数圈
    if (prevPlacementModeRef.current !== placementMode) {
      prevPlacementModeRef.current = placementMode;
      poseDirtyRef.current = true;
      const twoPi = Math.PI * 2;
      smoothCenterYawRef.current =
        ((((smoothCenterYawRef.current + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI;
      if (placementMode === 'tabletop') {
        hasBakedForTabletopRef.current = false;
      }
    }

    // 0. 居中悬空 <-> 桌面试摆的双向衔接动画
    const goingToTabletop = placementMode === 'tabletop';
    const targetPlacement = goingToTabletop ? 1 : 0;
    const placeStep =
      dt / (goingToTabletop ? PLACE_TO_TABLE_DURATION_SEC : PLACE_TO_CENTER_DURATION_SEC);
    if (Math.abs(placementProgressRef.current - targetPlacement) > 1e-4) {
      if (placementProgressRef.current < targetPlacement) {
        placementProgressRef.current = Math.min(
          placementProgressRef.current + placeStep,
          targetPlacement
        );
      } else {
        placementProgressRef.current = Math.max(
          placementProgressRef.current - placeStep,
          targetPlacement
        );
      }
    } else {
      placementProgressRef.current = targetPlacement;
    }
    if (Math.abs(placementProgressRef.current - targetPlacement) > 1e-4) {
      needsNextFrame = true;
    }
    const rawPlaceT = placementProgressRef.current;
    const placeT =
      rawPlaceT < 0.5
        ? 4 * rawPlaceT * rawPlaceT * rawPlaceT
        : 1 - Math.pow(-2 * rawPlaceT + 2, 3) / 2;
    const tabletopFxFade = THREE.MathUtils.smoothstep(placeT, 0.72, 1.0) * easedReveal;
    if (tabletopFxGroupRef.current) {
      const fxVisible = !negativeVD && tabletopFxFade > 0.005;
      if (tabletopFxGroupRef.current.visible !== fxVisible) {
        tabletopFxGroupRef.current.visible = fxVisible;
      }
    }
    // 台灯落稳桌面后原地唤醒 ContactShadows 烘焙 2 帧（不改变 key、不销毁重建 FBO，杜绝落地卡顿）
    if (goingToTabletop && rawPlaceT >= 0.97 && !hasBakedForTabletopRef.current) {
      hasBakedForTabletopRef.current = true;
      landingBakeFramesRef.current = 3;
      setIsLandingBake(true);
      needsNextFrame = true;
    } else if (landingBakeFramesRef.current > 0) {
      landingBakeFramesRef.current -= 1;
      needsNextFrame = true;
      if (landingBakeFramesRef.current === 0) {
        setIsLandingBake(false);
      }
    } else if (isLandingBake) {
      needsNextFrame = true;
    }

    // 1. 仅绕灯头水平圆轴（Lamp_ShadePivot.rotation.z）做 0° ↔ 45° 单轴倾仰开关灯动画
    const targetProgress = tuning.lampOn ? 1 : 0;
    const step = dt / TOGGLE_ANIM_DURATION_SEC;
    if (Math.abs(animProgressRef.current - targetProgress) > 1e-4) {
      if (animProgressRef.current < targetProgress) {
        animProgressRef.current = Math.min(animProgressRef.current + step, targetProgress);
      } else {
        animProgressRef.current = Math.max(animProgressRef.current - step, targetProgress);
      }
    } else {
      animProgressRef.current = targetProgress;
      if (isToggleAnimating) {
        setIsToggleAnimating(false);
      }
    }
    if (Math.abs(animProgressRef.current - targetProgress) > 1e-4 || isToggleAnimating) {
      needsNextFrame = true;
    }

    const progress = animProgressRef.current;
    const easedProgress = progress * progress * (3 - 2 * progress);

    const shadeChanged =
      poseDirtyRef.current || Math.abs(easedProgress - lastPose.easedProgress) > 1e-6;
    if (shadeChanged && shadePivotNode) {
      shadePivotNode.rotation.z = THREE.MathUtils.lerp(
        SHADE_OFF_ANGLE_RAD,
        SHADE_ON_ANGLE_RAD,
        easedProgress
      );
    }

    if (poseDirtyRef.current && baseNode) {
      baseNode.rotation.set(0, -Math.PI, 0);
    }

    let targetPower = 0;
    if (tuning.lampOn) {
      const ramp = THREE.MathUtils.clamp((progress - 0.65) / 0.35, 0, 1);
      targetPower = ramp * ramp * (3 - 2 * ramp);
    } else {
      const ramp = THREE.MathUtils.clamp((progress - 0.85) / 0.15, 0, 1);
      targetPower = ramp * ramp * (3 - 2 * ramp);
    }

    if (Math.abs(lampPowerRef.current - targetPower) < 1e-4) {
      lampPowerRef.current = targetPower;
    } else {
      const powerAlpha = 1 - Math.exp(-16.0 * dt);
      lampPowerRef.current = THREE.MathUtils.lerp(lampPowerRef.current, targetPower, powerAlpha);
      if (Math.abs(lampPowerRef.current - targetPower) < 1e-4) {
        lampPowerRef.current = targetPower;
      } else {
        needsNextFrame = true;
      }
    }
    const power = lampPowerRef.current * easedReveal;

    const lightingChanged =
      lightingDirtyRef.current ||
      Math.abs(power - lastPowerAppliedRef.current) > 1e-5 ||
      Math.abs(tabletopFxFade - lastFxFadeAppliedRef.current) > 1e-5 ||
      lastBulbIntensityRef.current !== tuning.bulbEmissiveIntensity ||
      lastPointIntensityTuningRef.current !== tuning.pointLightIntensity ||
      lastWarmGlowOpacityTuningRef.current !== tuning.warmGlowOpacity ||
      lastReflectionOpacityTuningRef.current !== tuning.reflectionOpacity ||
      lastReflectionRoughnessTuningRef.current !== tuning.reflectionRoughness;

    if (lightingChanged) {
      lightingDirtyRef.current = false;
      lastPowerAppliedRef.current = power;
      lastFxFadeAppliedRef.current = tabletopFxFade;
      lastBulbIntensityRef.current = tuning.bulbEmissiveIntensity;
      lastPointIntensityTuningRef.current = tuning.pointLightIntensity;
      lastWarmGlowOpacityTuningRef.current = tuning.warmGlowOpacity;
      lastReflectionOpacityTuningRef.current = tuning.reflectionOpacity;
      lastReflectionRoughnessTuningRef.current = tuning.reflectionRoughness;

      const entries = emissiveEntriesRef.current;
      // 负向 VD 彻底关闭暖光漫射与点光/聚光照明，并移除接触阴影
      const vdLightMul = negativeVD ? 0 : 1;
      const vdBulbMul = negativeVD ? 0.35 : 1;
      const vdShadowMul = negativeVD ? 0 : 1;
      for (let i = 0; i < entries.length; i++) {
        entries[i].material.emissiveIntensity = tuning.bulbEmissiveIntensity * power * vdBulbMul;
      }

      if (pointLightRef.current) {
        pointLightRef.current.intensity = tuning.pointLightIntensity * power * vdLightMul;
      }

      if (spotLightRef.current) {
        spotLightRef.current.intensity = tuning.pointLightIntensity * 14.0 * power * vdLightMul;
        const needSpotShadow = power > 0.01 && !negativeVD;
        if (spotLightRef.current.castShadow !== needSpotShadow) {
          spotLightRef.current.castShadow = needSpotShadow;
        }
      }

      if (baseContactAoMatRef.current) {
        // 底座正下方紧凑轻柔的接触阴影，避免过暗或范围过大；负向失真态完全关闭接触阴影
        const aoOpacity = THREE.MathUtils.lerp(0.34, 0.22, power);
        baseContactAoMatRef.current.opacity = aoOpacity * tabletopFxFade * vdShadowMul;
      }

      if (shadowPlaneMatRef.current) {
        // 环境光与台灯自身聚光灯投影（严格限制在茶几台面范围内）
        const baseShadowOpacity = THREE.MathUtils.lerp(0.24, 0.16, power);
        shadowPlaneMatRef.current.opacity = baseShadowOpacity * tabletopFxFade * vdShadowMul;
      }

      if (warmGlowMatRef.current) {
        warmGlowMatRef.current.opacity = negativeVD
          ? 0
          : tuning.warmGlowOpacity * power * tabletopFxFade;
        warmGlowMatRef.current.color.set('#ffffff');
      }

      if (reflectionMatRef.current) {
        reflectionMatRef.current.opacity = negativeVD
          ? 0
          : tuning.reflectionOpacity * (0.4 + 0.6 * power) * tabletopFxFade;
        reflectionMatRef.current.roughness = tuning.reflectionRoughness;
      }
    }

    // 2. 平滑插值「页面居中悬空 <-> 茶几桌面」世界位姿、1:1 比例与入场放大动画
    const targetYaw = centerGestureRef?.current.targetYaw ?? 0;
    const targetPitch =
      placementMode === 'center' ? (centerGestureRef?.current.targetPitch ?? 0) : 0;
    // 桌面试摆模式下锁定真实物理比例 1.0，仅居中查看允许放大缩小
    const targetScale =
      placementMode === 'center' ? (centerGestureRef?.current.targetScale ?? 1) : 1;

    if (Math.abs(smoothCenterYawRef.current - targetYaw) < 1e-4) {
      smoothCenterYawRef.current = targetYaw;
    } else {
      smoothCenterYawRef.current = THREE.MathUtils.lerp(
        smoothCenterYawRef.current,
        targetYaw,
        getGestureAlpha()
      );
      if (Math.abs(smoothCenterYawRef.current - targetYaw) < 1e-4) {
        smoothCenterYawRef.current = targetYaw;
      } else {
        needsNextFrame = true;
      }
    }

    if (Math.abs(smoothCenterPitchRef.current - targetPitch) < 1e-4) {
      smoothCenterPitchRef.current = targetPitch;
    } else {
      smoothCenterPitchRef.current = THREE.MathUtils.lerp(
        smoothCenterPitchRef.current,
        targetPitch,
        getGestureAlpha()
      );
      if (Math.abs(smoothCenterPitchRef.current - targetPitch) < 1e-4) {
        smoothCenterPitchRef.current = targetPitch;
      } else {
        needsNextFrame = true;
      }
    }

    if (Math.abs(smoothCenterScaleRef.current - targetScale) < 1e-4) {
      smoothCenterScaleRef.current = targetScale;
    } else {
      smoothCenterScaleRef.current = THREE.MathUtils.lerp(
        smoothCenterScaleRef.current,
        targetScale,
        getGestureAlpha()
      );
      if (Math.abs(smoothCenterScaleRef.current - targetScale) < 1e-4) {
        smoothCenterScaleRef.current = targetScale;
      } else {
        needsNextFrame = true;
      }
    }

    const targetOneToOne = isOneToOne ? 1 : 0;
    if (Math.abs(oneToOneBlendRef.current - targetOneToOne) < 1e-4) {
      oneToOneBlendRef.current = targetOneToOne;
    } else {
      oneToOneBlendRef.current = THREE.MathUtils.lerp(
        oneToOneBlendRef.current,
        targetOneToOne,
        1 - Math.exp(-6.5 * dt)
      );
      if (Math.abs(oneToOneBlendRef.current - targetOneToOne) < 1e-4) {
        oneToOneBlendRef.current = targetOneToOne;
      } else {
        needsNextFrame = true;
      }
    }
    const oneToOneT = oneToOneBlendRef.current;

    const isSettledInTabletopNow = placeT >= 1 - 1e-6 && easedReveal >= 1 - 1e-6;
    const camChanged =
      !isSettledInTabletopNow &&
      (Math.abs(camera.position.x - lastPose.camPosX) >= 1e-7 ||
        Math.abs(camera.position.y - lastPose.camPosY) >= 1e-7 ||
        Math.abs(camera.position.z - lastPose.camPosZ) >= 1e-7 ||
        Math.abs(camera.quaternion.x - lastPose.camQuatX) >= 1e-7 ||
        Math.abs(camera.quaternion.y - lastPose.camQuatY) >= 1e-7 ||
        Math.abs(camera.quaternion.z - lastPose.camQuatZ) >= 1e-7 ||
        Math.abs(camera.quaternion.w - lastPose.camQuatW) >= 1e-7);

    const poseChanged =
      poseDirtyRef.current ||
      camChanged ||
      Math.abs(placeT - lastPose.placeT) > 1e-6 ||
      Math.abs(easedReveal - lastPose.easedReveal) > 1e-6 ||
      Math.abs(oneToOneT - lastPose.oneToOneT) > 1e-6 ||
      Math.abs(smoothCenterYawRef.current - lastPose.yaw) > 1e-6 ||
      Math.abs(smoothCenterPitchRef.current - lastPose.pitch) > 1e-6 ||
      Math.abs(smoothCenterScaleRef.current - lastPose.scale) > 1e-6 ||
      lastPose.posX !== tuning.position[0] ||
      lastPose.posY !== tuning.position[1] ||
      lastPose.posZ !== tuning.position[2] ||
      lastPose.tuningScale !== tuning.scale ||
      lastPose.negativeVD !== negativeVD;

    if (poseChanged) {
      // 负向 VD 桌面模式使台灯下沉 (-6mm) 并斜倾 (~6.5°)，让底座半截真实陷进茶几木面穿模（零阴影 + 明显空间穿插感）
      const vdSinkY = negativeVD ? -0.006 : 0;
      tabletopPosRef.current.set(tuning.position[0], tuning.position[1] + vdSinkY, tuning.position[2]);
      if (isSettledInTabletopNow) {
        outer.position.copy(tabletopPosRef.current);
      } else {
        camForwardRef.current.set(0, 0, -1).applyQuaternion(camera.quaternion);
        camUpRef.current.set(0, 1, 0).applyQuaternion(camera.quaternion);

        const centerViewDist = THREE.MathUtils.lerp(2.55, 1.58, oneToOneT);
        const centerUpOffset = THREE.MathUtils.lerp(0.045, 0.01, oneToOneT);
        centerPosRef.current
          .copy(camera.position)
          .addScaledVector(camForwardRef.current, centerViewDist)
          .addScaledVector(camUpRef.current, centerUpOffset);

        // 居中 <-> 桌面双向切换均采用纯平滑位移，无抛物线起伏与角度扭转
        outer.position.lerpVectors(centerPosRef.current, tabletopPosRef.current, placeT);
        // 入场时伴随轻微上浮与顺滑缩放（0.02 -> 1.0），零着色器重编译
        outer.position.y -= (1 - easedReveal) * 0.055;
      }

      if (negativeVD && placeT > 0.001) {
        vdTiltEulerRef.current.set(0.045 * placeT, 0, -0.115 * placeT);
        outer.quaternion.setFromEuler(vdTiltEulerRef.current);
      } else {
        outer.quaternion.copy(identityQuatRef.current);
      }
      const revealScale = THREE.MathUtils.lerp(0.02, 1.0, easedReveal);
      const blendedScale =
        THREE.MathUtils.lerp(
          tuning.scale * smoothCenterScaleRef.current,
          tuning.scale,
          placeT
        ) * revealScale;
      outer.scale.setScalar(blendedScale);
      liveScaleRef.current = blendedScale;

      const effectivePitch = smoothCenterPitchRef.current * (1 - placeT);
      yawQuatRef.current.setFromAxisAngle(worldUpRef.current, smoothCenterYawRef.current);
      if (Math.abs(effectivePitch) < 1e-6) {
        pivot.quaternion.copy(yawQuatRef.current);
      } else {
        camRightRef.current.set(1, 0, 0).applyQuaternion(camera.quaternion);
        camRightRef.current.y = 0;
        if (camRightRef.current.lengthSq() > 1e-6) {
          camRightRef.current.normalize();
        } else {
          camRightRef.current.set(1, 0, 0);
        }
        pitchQuatRef.current.setFromAxisAngle(camRightRef.current, effectivePitch);
        pivot.quaternion.multiplyQuaternions(pitchQuatRef.current, yawQuatRef.current);
      }

      if (modelOffsetGroupRef.current) {
        modelOffsetGroupRef.current.position.set(0, -modelVisualCenter[1] * (1 - placeT), 0);
      }
    }

    // 3. 仅在开灯期间且位姿/灯罩/台面发生实际变化时追踪灯芯位置与照射方向，跳过桌面静态帧的 updateMatrixWorld(true)
    const tableYChanged = lastPose.tableY !== resolvedTableBounds.y;
    const needSpotUpdate =
      poseChanged || shadeChanged || tableYChanged || !lastPose.spotComputedForPower;

    if (bulbMesh && power > 0.001) {
      if (needSpotUpdate) {
        outer.updateMatrixWorld(true);
        tempBulbPosRef.current.copy(bulbGeomCenter);
        bulbMesh.localToWorld(tempBulbPosRef.current);
        pivot.worldToLocal(tempBulbPosRef.current);

        if (pointLightRef.current) {
          pointLightRef.current.position.copy(tempBulbPosRef.current);
        }
        if (spotLightRef.current) {
          spotLightRef.current.position.copy(tempBulbPosRef.current);
        }

        let targetX = tempBulbPosRef.current.x;
        let targetZ = tempBulbPosRef.current.z;
        if (shadePivotNode) {
          tempShadeOriginWorldRef.current.set(0, 0, 0);
          tempShadeDownWorldRef.current.set(0, -1, 0);
          shadePivotNode.localToWorld(tempShadeOriginWorldRef.current);
          shadePivotNode.localToWorld(tempShadeDownWorldRef.current);
          pivot.worldToLocal(tempShadeOriginWorldRef.current);
          pivot.worldToLocal(tempShadeDownWorldRef.current);
          tempBeamDirPivotRef.current
            .subVectors(tempShadeDownWorldRef.current, tempShadeOriginWorldRef.current)
            .normalize();

          if (tempBeamDirPivotRef.current.y < -0.08 && tempBulbPosRef.current.y > 0.02) {
            const hitT = (0.002 - tempBulbPosRef.current.y) / tempBeamDirPivotRef.current.y;
            const clampedT = THREE.MathUtils.clamp(hitT, 0, 0.9);
            targetX = tempBulbPosRef.current.x + tempBeamDirPivotRef.current.x * clampedT;
            targetZ = tempBulbPosRef.current.z + tempBeamDirPivotRef.current.z * clampedT;
          }
        }

        if (spotTargetRef.current && spotLightRef.current) {
          spotTargetRef.current.position.set(targetX, 0.002, targetZ);
          spotLightRef.current.target = spotTargetRef.current;
          spotTargetRef.current.updateMatrixWorld();
        }

        if (warmGlowMeshRef.current) {
          tempGlowWorldRef.current.set(targetX, 0.002, targetZ);
          pivot.localToWorld(tempGlowWorldRef.current);
          warmGlowMeshRef.current.position.set(
            tempGlowWorldRef.current.x,
            resolvedTableBounds.y + 0.002,
            tempGlowWorldRef.current.z
          );
        }
        lastPose.spotComputedForPower = true;
      }
    } else {
      lastPose.spotComputedForPower = false;
    }

    poseDirtyRef.current = false;
    lastPose.placeT = placeT;
    lastPose.easedReveal = easedReveal;
    lastPose.easedProgress = easedProgress;
    lastPose.oneToOneT = oneToOneT;
    lastPose.yaw = smoothCenterYawRef.current;
    lastPose.pitch = smoothCenterPitchRef.current;
    lastPose.scale = smoothCenterScaleRef.current;
    lastPose.posX = tuning.position[0];
    lastPose.posY = tuning.position[1];
    lastPose.posZ = tuning.position[2];
    lastPose.tuningScale = tuning.scale;
    lastPose.tableY = resolvedTableBounds.y;
    lastPose.negativeVD = negativeVD;
    if (!isSettledInTabletopNow) {
      lastPose.camPosX = camera.position.x;
      lastPose.camPosY = camera.position.y;
      lastPose.camPosZ = camera.position.z;
      lastPose.camQuatX = camera.quaternion.x;
      lastPose.camQuatY = camera.quaternion.y;
      lastPose.camQuatZ = camera.quaternion.z;
      lastPose.camQuatW = camera.quaternion.w;
    }

    if (needsNextFrame) {
      invalidate();
    }
  });

  const glowDiameter = tuning.warmGlowRadius * 2;
  const initialOffsetY = placementMode === 'tabletop' ? 0 : -modelVisualCenter[1];
  const tableCenterX = (resolvedTableBounds.minX + resolvedTableBounds.maxX) * 0.5;
  const tableCenterZ = (resolvedTableBounds.minZ + resolvedTableBounds.maxZ) * 0.5;
  const tableWidth = Math.max(resolvedTableBounds.maxX - resolvedTableBounds.minX, 0.2);
  const tableDepth = Math.max(resolvedTableBounds.maxZ - resolvedTableBounds.minZ, 0.2);
  const tableY = resolvedTableBounds.y;
  const contactShadowScale = Math.min(tableWidth, tableDepth, 0.68);
  const baseAoDiameter = 0.21 * tuning.scale;

  const handleLampPointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleLampClick = (e: ThreeEvent<MouseEvent>) => {
    if (!onToggleLamp || !visible) return;
    const down = pointerDownPosRef.current;
    if (down) {
      const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (dist > 6) return;
    }
    e.stopPropagation();
    onToggleLamp();
    invalidate();
  };

  return (
    <group ref={rootGroupRef} visible={visible}>
      <group ref={outerGroupRef} visible={visible}>
        <group ref={pivotGroupRef}>
          <group ref={modelOffsetGroupRef} position={[0, initialOffsetY, 0]}>
            {/* 台灯本体模型（单击台灯本身也可触发单轴开关灯倾仰动画） */}
            <primitive
              object={scene}
              onPointerDown={handleLampPointerDown}
              onClick={handleLampClick}
            />

            {/* 纯白固定 3D 包围边框（仅居中查看模式支持拖拽缩放）与固定尺寸标注胶囊 */}
            <LampBoundsOverlay
              lampScene={scene}
              baseNode={baseNode}
              showBounds={showBounds}
              showDimensions={showDimensions}
              canScale={placementMode === 'center'}
              baseScale={tuning.scale}
              gestureRef={centerGestureRef}
              liveScaleRef={liveScaleRef}
              isScalingBoundsRef={isScalingBoundsRef}
            />
          </group>

          {/* 灯罩内部柔和漫射补光（点亮灯罩内壁与灯杆） */}
          <pointLight
            ref={pointLightRef}
            position={[bulbCenter[0], bulbCenter[1] + initialOffsetY, bulbCenter[2]]}
            color="#ffc978"
            intensity={tuning.lampOn ? tuning.pointLightIntensity : 0}
            distance={2.2}
            decay={2}
          />

          {/* 跟随灯罩倾角与台灯朝向的真实聚光灯（投射台灯灯杆/底座在自身灯光下的柔和阴影） */}
          <spotLight
            ref={spotLightRef}
            position={[bulbCenter[0], bulbCenter[1] + initialOffsetY, bulbCenter[2]]}
            color="#ffd28a"
            intensity={tuning.lampOn ? tuning.pointLightIntensity * 14.0 : 0}
            distance={3.0}
            angle={0.96}
            penumbra={0.88}
            decay={1.8}
            castShadow={tuning.lampOn && visible}
            shadow-mapSize-width={512}
            shadow-mapSize-height={512}
            shadow-radius={6}
            shadow-bias={-0.001}
            shadow-normalBias={0.015}
          />
          <object3D ref={spotTargetRef} position={[glowAnchorXZ[0], 0.002, glowAnchorXZ[1]]} />
        </group>
      </group>

      {/* 桌面光学融合层：对齐世界坐标茶几台面并施加四向裁剪平面，严格限制灯光与阴影在桌面内 */}
      <group ref={tabletopFxGroupRef} visible={visible && placementMode === 'tabletop' && !negativeVD}>
        {/* 1. 底座正下方紧凑轻柔的接触阴影（缩小范围并降低浓度） */}
        <mesh
          position={[tuning.position[0], tableY + 0.0012, tuning.position[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[baseAoDiameter, baseAoDiameter, 1]}
          renderOrder={1}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            ref={baseContactAoMatRef}
            map={baseContactAoTexture}
            transparent
            opacity={0.34}
            depthWrite={false}
            clippingPlanes={tabletopClippingPlanes}
          />
        </mesh>

        {/* 2. 落地后原地唤醒重烘焙的柔和 ContactShadows（固定 key 不重建 FBO，避免落桌瞬间掉帧） */}
        <ContactShadows
          position={[tuning.position[0], tableY + 0.0014, tuning.position[2]]}
          opacity={negativeVD ? 0 : 0.3}
          scale={contactShadowScale}
          blur={2.2}
          far={0.38}
          near={0.002}
          resolution={256}
          frames={isToggleAnimating || isLandingBake ? Infinity : 2}
          color="#18110b"
        />

        {/* 3. 接收客厅主光与台灯聚光灯投影的柔和接影平面（精确匹配茶几尺寸并裁切） */}
        <mesh
          position={[tableCenterX, tableY + 0.0016, tableCenterZ]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
          renderOrder={2}
        >
          <planeGeometry args={[tableWidth, tableDepth]} />
          <shadowMaterial
            ref={shadowPlaneMatRef}
            transparent
            opacity={0.24}
            depthWrite={false}
            clippingPlanes={tabletopClippingPlanes}
          />
        </mesh>

        {/* 4. 随灯罩真实出光方向落位的暖黄桌面光斑（经四向裁剪平面严格限制在桌面边缘内） */}
        <mesh
          ref={warmGlowMeshRef}
          position={[tuning.position[0], tableY + 0.002, tuning.position[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[glowDiameter, glowDiameter, 1]}
          renderOrder={3}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            ref={warmGlowMatRef}
            map={warmGlowTexture}
            transparent
            opacity={tuning.lampOn ? tuning.warmGlowOpacity : 0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            clippingPlanes={tabletopClippingPlanes}
          />
        </mesh>

        {/* 5. 桌面木质微弱高光反射层（严格匹配茶几台面范围） */}
        <mesh
          position={[tableCenterX, tableY + 0.0028, tableCenterZ]}
          rotation={[-Math.PI / 2, 0, 0]}
          renderOrder={4}
        >
          <planeGeometry args={[tableWidth, tableDepth]} />
          <meshPhysicalMaterial
            ref={reflectionMatRef}
            color="#241e18"
            transparent
            opacity={tuning.reflectionOpacity}
            alphaMap={reflectionAlphaMap}
            roughness={tuning.reflectionRoughness}
            clearcoat={0.6}
            clearcoatRoughness={0.18}
            metalness={0.05}
            envMapIntensity={1.15}
            depthWrite={false}
            clippingPlanes={tabletopClippingPlanes}
          />
        </mesh>
      </group>
    </group>
  );
}
