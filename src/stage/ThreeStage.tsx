import {
  Component,
  lazy,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, useEnvironment, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  computeAutoDemoCamera,
  computeAutoDemoLampPose,
} from '../config/autoDemoTimeline';
import {
  DEFAULT_LAMP_TUNING,
  DEFAULT_SCENE_META,
  DESIGN_CANVAS,
  DRACO_DECODER_PATH,
  keyLightSphericalToPosition,
  normalizeSceneMeta,
  OVERVIEW_VIEW_BOUNDS,
  STAGE_ASSETS,
  TABLETOP_CAMERA_PRESET,
  type CameraPresetConfig,
  type CameraViewBoundsDeg,
  type CameraViewMode,
  type LampColorVariant,
  type LampPlacementMode,
  type LampStageTuningConfig,
  type ModelQuality,
  type RawSceneMetaJson,
  type SceneMetaConfig,
} from '../config/stageConfig';
import { useSpatialLighting } from '../config/lightingContext';
import type { SpatialUiDomRefs } from '../ui/SpatialViewport';

const DebugLightingPanel = lazy(() =>
  import('./DebugLightingPanel').then((m) => ({ default: m.DebugLightingPanel }))
);
import { DepthOfFieldBackgroundPass } from './DepthOfFieldBackgroundPass';
import {
  type CenterLampGestureState,
  type LampCalibrationReport,
  LampStageGroup,
  type TabletopSurfaceBounds,
} from './LampStageGroup';
import { extendGltfWithKtx2, primeKtx2Support } from './gltfLoaders';

/** 视角跟随的最大轻微转头角度（模拟人眼看向屏幕边缘时头部不自觉的微小旋转） */
const HEAD_FOLLOW_MAX_YAW_RAD = THREE.MathUtils.degToRad(2.4);
const HEAD_FOLLOW_MAX_PITCH_RAD = THREE.MathUtils.degToRad(1.5);
/** 自动演示/录制期间结合分阶段头部姿态与视线随动，形成自然的“眼动先于头动”联动 */
const HEAD_FOLLOW_DEMO_MAX_YAW_RAD = THREE.MathUtils.degToRad(4.2);
const HEAD_FOLLOW_DEMO_MAX_PITCH_RAD = THREE.MathUtils.degToRad(2.4);

/** 滚轮同步变焦范围（1.0 为原始 50mm 全景构图，禁止缩小到 1.0 以下以免露出房间缺失墙面的裁剪缺口） */
const ZOOM_MIN = 1.0;
const ZOOM_MAX = 1.85;

const WORLD_UP = new THREE.Vector3(0, 1, 0);

/** 右键绕桌面中心公转的安全角度范围（弧度），防止穿墙或穿透桌面/顶棚 */
function getDeskOrbitBoundsRad(cameraView: CameraViewMode): {
  maxAzimuth: number;
  minElevation: number;
  maxElevation: number;
} {
  if (cameraView === 'tabletop') {
    return {
      maxAzimuth: THREE.MathUtils.degToRad(55),
      minElevation: THREE.MathUtils.degToRad(-13),
      maxElevation: THREE.MathUtils.degToRad(34),
    };
  }
  return {
    maxAzimuth: THREE.MathUtils.degToRad(32),
    minElevation: THREE.MathUtils.degToRad(-6),
    maxElevation: THREE.MathUtils.degToRad(24),
  };
}

/**
 * 根据当前光学变焦倍率与画幅纵横比，动态计算四向安全转向限位（弧度）：
 * - 1.0x 原始焦距下严格使用机位预设的防穿帮限位；
 * - 放大变焦（zoom > 1）时视场角收窄，自动释放对应收窄幅度的平移余量，确保画面四角始终留在房间实体墙内。
 */
function computeDynamicViewBoundsRad(
  bounds: CameraViewBoundsDeg,
  baseFovDeg: number,
  aspect: number,
  zoom: number
): { minYaw: number; maxYaw: number; minPitch: number; maxPitch: number } {
  const safeZoom = Math.max(zoom, 1);
  const safeAspect = Math.max(aspect, 0.5);
  const baseHalfTanV = Math.tan(THREE.MathUtils.degToRad(baseFovDeg * 0.5));
  const curHalfTanV = baseHalfTanV / safeZoom;

  const extraPitch = Math.max(0, Math.atan(baseHalfTanV) - Math.atan(curHalfTanV));
  const extraYaw = Math.max(
    0,
    Math.atan(baseHalfTanV * safeAspect) - Math.atan(curHalfTanV * safeAspect)
  );

  return {
    minYaw: -(THREE.MathUtils.degToRad(bounds.maxRightDeg) + extraYaw),
    maxYaw: THREE.MathUtils.degToRad(bounds.maxLeftDeg) + extraYaw,
    minPitch: -(THREE.MathUtils.degToRad(bounds.maxDownDeg) + extraPitch),
    maxPitch: THREE.MathUtils.degToRad(bounds.maxUpDeg) + extraPitch,
  };
}

interface FirstPersonInputState {
  targetDragYaw: number;
  targetDragPitch: number;
  targetOrbitAzimuth: number;
  targetOrbitElevation: number;
  targetZoom: number;
  isDragging: boolean;
}

function epsilon(value: number): number {
  return Math.abs(value) < 1e-10 ? 0 : value;
}

function getRelativeObjectCSSMatrix(matrix: THREE.Matrix4): string {
  const e = matrix.elements;
  // 通过 S = diag(1, -1, 1, 1) 共轭变换 (S * M * S)，将 Three.js (+Y up) 局部矩阵精确映射至 CSS (+Y down)
  return (
    'matrix3d(' +
    epsilon(e[0]) + ',' + epsilon(-e[1]) + ',' + epsilon(e[2]) + ',' + epsilon(e[3]) + ',' +
    epsilon(-e[4]) + ',' + epsilon(e[5]) + ',' + epsilon(-e[6]) + ',' + epsilon(-e[7]) + ',' +
    epsilon(e[8]) + ',' + epsilon(-e[9]) + ',' + epsilon(e[10]) + ',' + epsilon(e[11]) + ',' +
    epsilon(e[12]) + ',' + epsilon(-e[13]) + ',' + epsilon(e[14]) + ',' + epsilon(e[15]) +
    ')'
  );
}

function computePresetOrientation(
  position: [number, number, number],
  target: [number, number, number]
): { yaw: number; pitch: number; forward: THREE.Vector3 } {
  const dir = new THREE.Vector3(
    target[0] - position[0],
    target[1] - position[1],
    target[2] - position[2]
  ).normalize();
  // 必须使用 PerspectiveCamera（而非普通 Object3D），使 lookAt 将 -Z 轴（相机视线方向）朝向 target
  const dummy = new THREE.PerspectiveCamera();
  dummy.position.set(...position);
  dummy.lookAt(...target);
  const euler = new THREE.Euler().setFromQuaternion(dummy.quaternion, 'YXZ');
  return { yaw: euler.y, pitch: euler.x, forward: dir };
}

class ThreeErrorBoundary extends Component<
  { fallback: ReactNode; resetKey?: string; onError?: () => void; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: {
    fallback: ReactNode;
    resetKey?: string;
    onError?: () => void;
    children: ReactNode;
  }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onError?.();
  }

  componentDidUpdate(prevProps: { resetKey?: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * 2D 点在三角形内判定（允许极小边界容差，用于共面重叠三角形精确包含检测）
 */
function pointInTri2D(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number
): boolean {
  const v0x = cx - ax;
  const v0y = cy - ay;
  const v1x = bx - ax;
  const v1y = by - ay;
  const v2x = px - ax;
  const v2y = py - ay;

  const dot00 = v0x * v0x + v0y * v0y;
  const dot01 = v0x * v1x + v0y * v1y;
  const dot02 = v0x * v2x + v0y * v2y;
  const dot11 = v1x * v1x + v1y * v1y;
  const dot12 = v1x * v2x + v1y * v2y;

  const denom = dot00 * dot11 - dot01 * dot01;
  if (Math.abs(denom) < 1e-10) return false;
  const invDenom = 1 / denom;
  const u = (dot11 * dot02 - dot01 * dot12) * invDenom;
  const v = (dot00 * dot12 - dot01 * dot02) * invDenom;
  // 严格内部判定（正容差），绝不向外扩张边界，防止把紧邻主墙/天花板边的细长三角形误判为重叠而删除
  const eps = 1e-4;
  return u > eps && v > eps && u + v < 1 - eps;
}

/**
 * 精确检测并清除烘焙模型中与主墙面/顶棚共面重叠的寄生面片（彻底根治 Z-fighting 马赛克闪烁）
 * 1. 快速扫描所有不透明烘焙网格，先按规范化法向分桶，再按平面距离 d 排序切分 6mm 共面薄层；
 * 2. 在每个含大型建筑面（area >= 0.15㎡）的共面薄层上建立平面 2D 坐标系 (U, V)：
 *    - 若任意三角形（含小面积窄条/细分面片，下限 0.0002㎡）完全落入某块更大正面主墙的 2D 覆盖范围内，
 *      或是背对相机的重叠背面，则直接退化其索引移除（不改动主墙顶点，零破洞、零连带变形）；
 *    - 若两个正面大面部分重叠且分属不同网格，则将次要面片沿远离相机方向退让 6mm。
 */
function separateCoplanarOverlappingPlanes(
  scene: THREE.Object3D,
  cameraOrigin: THREE.Vector3
): void {
  if (scene.userData.__coplanarSeparated) return;
  scene.userData.__coplanarSeparated = true;

  interface PlaneTri {
    mesh: THREE.Mesh;
    posAttr: THREE.BufferAttribute;
    indexAttr: THREE.BufferAttribute | null;
    triIndex: number;
    i0: number;
    i1: number;
    i2: number;
    ax: number;
    ay: number;
    az: number;
    bx: number;
    by: number;
    bz: number;
    cx: number;
    cy: number;
    cz: number;
    d: number;
    area: number;
    facesCamera: boolean;
    removed: boolean;
  }

  interface NormalBucket {
    nx: number;
    ny: number;
    nz: number;
    tris: PlaneTri[];
  }

  const normalBuckets = new Map<string, NormalBucket>();
  const modifiedPositions = new Set<THREE.BufferGeometry>();
  const modifiedIndices = new Set<THREE.BufferGeometry>();
  let removedCovered = 0;
  let removedBackfaces = 0;
  let pushedPartial = 0;

  const degenerateTriangle = (tri: PlaneTri) => {
    if (tri.removed) return;
    tri.removed = true;
    if (tri.indexAttr) {
      const idxArr = tri.indexAttr.array as Uint16Array | Uint32Array;
      const base = tri.triIndex * 3;
      idxArr[base] = 0;
      idxArr[base + 1] = 0;
      idxArr[base + 2] = 0;
      modifiedIndices.add(tri.mesh.geometry);
    } else {
      const posArr = tri.posAttr.array as Float32Array;
      const b0 = tri.i0 * 3;
      const b1 = tri.i1 * 3;
      const b2 = tri.i2 * 3;
      posArr[b1] = posArr[b0];
      posArr[b1 + 1] = posArr[b0 + 1];
      posArr[b1 + 2] = posArr[b0 + 2];
      posArr[b2] = posArr[b0];
      posArr[b2 + 1] = posArr[b0 + 1];
      posArr[b2 + 2] = posArr[b0 + 2];
      modifiedPositions.add(tri.mesh.geometry);
    }
  };

  scene.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    if (mesh.name.toLowerCase().includes('glass')) return;

    const geom = mesh.geometry;
    const posAttr = geom.getAttribute('position');
    if (!(posAttr instanceof THREE.BufferAttribute)) return;

    const posArr = posAttr.array as Float32Array;
    const indexAttr = geom.getIndex();
    const idxArr = indexAttr ? (indexAttr.array as Uint16Array | Uint32Array) : null;
    const triCount = idxArr ? Math.floor(idxArr.length / 3) : Math.floor(posAttr.count / 3);

    for (let t = 0; t < triCount; t++) {
      const base = t * 3;
      const i0 = idxArr ? idxArr[base] : base;
      const i1 = idxArr ? idxArr[base + 1] : base + 1;
      const i2 = idxArr ? idxArr[base + 2] : base + 2;

      const b0 = i0 * 3;
      const b1 = i1 * 3;
      const b2 = i2 * 3;

      const ax = posArr[b0];
      const ay = posArr[b0 + 1];
      const az = posArr[b0 + 2];
      const bx = posArr[b1];
      const by = posArr[b1 + 1];
      const bz = posArr[b1 + 2];
      const cx = posArr[b2];
      const cy = posArr[b2 + 1];
      const cz = posArr[b2 + 2];

      const e1x = bx - ax;
      const e1y = by - ay;
      const e1z = bz - az;
      const e2x = cx - ax;
      const e2y = cy - ay;
      const e2z = cz - az;

      const crx = e1y * e2z - e1z * e2y;
      const cry = e1z * e2x - e1x * e2z;
      const crz = e1x * e2y - e1y * e2x;
      const len = Math.sqrt(crx * crx + cry * cry + crz * crz);
      const area = len * 0.5;
      // 保留低至 0.0002㎡（约 1.4cm × 1.4cm）的细分墙面与百叶条，避免小面片漏检
      if (area < 0.0002) continue;

      const invLen = 1 / len;
      const rawNx = crx * invLen;
      const rawNy = cry * invLen;
      const rawNz = crz * invLen;

      // 仅针对轴对齐或近似平坦建筑墙/顶/地平面（排除曲面家具的高频细碎面）
      const maxAxis = Math.max(Math.abs(rawNx), Math.abs(rawNy), Math.abs(rawNz));
      if (maxAxis < 0.985 && area < 0.02) continue;

      let sign: 1 | -1 = 1;
      if (Math.abs(rawNx) > 0.05) {
        sign = rawNx >= 0 ? 1 : -1;
      } else if (Math.abs(rawNy) > 0.05) {
        sign = rawNy >= 0 ? 1 : -1;
      } else {
        sign = rawNz >= 0 ? 1 : -1;
      }

      const cnx = rawNx * sign;
      const cny = rawNy * sign;
      const cnz = rawNz * sign;
      const d = cnx * ax + cny * ay + cnz * az;

      const mx = (ax + bx + cx) / 3;
      const my = (ay + by + cy) / 3;
      const mz = (az + bz + cz) / 3;
      const facesCamera =
        (cameraOrigin.x - mx) * rawNx +
          (cameraOrigin.y - my) * rawNy +
          (cameraOrigin.z - mz) * rawNz >=
        0;

      const normalKey = `${Math.round(cnx * 20)}_${Math.round(cny * 20)}_${Math.round(cnz * 20)}`;
      let bucket = normalBuckets.get(normalKey);
      if (!bucket) {
        bucket = { nx: cnx, ny: cny, nz: cnz, tris: [] };
        normalBuckets.set(normalKey, bucket);
      }

      bucket.tris.push({
        mesh,
        posAttr,
        indexAttr,
        triIndex: t,
        i0,
        i1,
        i2,
        ax,
        ay,
        az,
        bx,
        by,
        bz,
        cx,
        cy,
        cz,
        d,
        area,
        facesCamera,
        removed: false,
      });
    }
  });

  const processSlab = (
    allTris: PlaneTri[],
    slabStart: number,
    slabEnd: number,
    nx: number,
    ny: number,
    nz: number
  ) => {
    const slabLen = slabEnd - slabStart;
    if (slabLen < 2) return;

    // 至少包含一块大型建筑墙/顶面（>= 0.15㎡）才执行共面清理，避免误伤小装饰物
    let hasMajorWall = false;
    for (let i = slabStart; i < slabEnd; i++) {
      if (allTris[i].area >= 0.15) {
        hasMajorWall = true;
        break;
      }
    }
    if (!hasMajorWall) return;

    // 在当前平面上建立正交 2D 基向量 (U, V)
    let ux: number, uy: number, uz: number;
    if (Math.abs(ny) < 0.9) {
      ux = nz;
      uy = 0;
      uz = -nx;
    } else {
      ux = 0;
      uy = -nz;
      uz = ny;
    }
    const uLen = Math.hypot(ux, uy, uz) || 1;
    ux /= uLen;
    uy /= uLen;
    uz /= uLen;
    const vx = ny * uz - nz * uy;
    const vy = nz * ux - nx * uz;
    const vz = nx * uy - ny * ux;

    interface Tri2D {
      tri: PlaneTri;
      au: number;
      av: number;
      bu: number;
      bv: number;
      cu: number;
      cv: number;
      mu: number;
      mv: number;
      minU: number;
      maxU: number;
      minV: number;
      maxV: number;
    }

    const projected: Tri2D[] = new Array(slabLen);
    for (let k = 0; k < slabLen; k++) {
      const tri = allTris[slabStart + k];
      const au = tri.ax * ux + tri.ay * uy + tri.az * uz;
      const av = tri.ax * vx + tri.ay * vy + tri.az * vz;
      const bu = tri.bx * ux + tri.by * uy + tri.bz * uz;
      const bv = tri.bx * vx + tri.by * vy + tri.bz * vz;
      const cu = tri.cx * ux + tri.cy * uy + tri.cz * uz;
      const cv = tri.cx * vx + tri.cy * vy + tri.cz * vz;
      projected[k] = {
        tri,
        au,
        av,
        bu,
        bv,
        cu,
        cv,
        mu: (au + bu + cu) / 3,
        mv: (av + bv + cv) / 3,
        minU: Math.min(au, bu, cu),
        maxU: Math.max(au, bu, cu),
        minV: Math.min(av, bv, cv),
        maxV: Math.max(av, bv, cv),
      };
    }

    // 正面大墙优先排在前面作为主墙基准
    projected.sort((a, b) => {
      if (a.tri.facesCamera !== b.tri.facesCamera) return a.tri.facesCamera ? -1 : 1;
      return b.tri.area - a.tri.area;
    });

    const sharesExactlyOneEdge = (a: PlaneTri, b: PlaneTri): boolean => {
      if (a.mesh !== b.mesh) return false;
      let shared = 0;
      if (a.i0 === b.i0 || a.i0 === b.i1 || a.i0 === b.i2) shared += 1;
      if (a.i1 === b.i0 || a.i1 === b.i1 || a.i1 === b.i2) shared += 1;
      if (a.i2 === b.i0 || a.i2 === b.i1 || a.i2 === b.i2) shared += 1;
      return shared === 2;
    };

    const majorWalls = projected.filter((p) => p.tri.area >= 0.08);
    const pointCoveredByWall = (
      pu: number,
      pv: number,
      candidate: Tri2D,
      requireLarger: boolean
    ): boolean => {
      for (let j = 0; j < majorWalls.length; j++) {
        const w = majorWalls[j];
        if (w.tri === candidate.tri || w.tri.removed) continue;
        // 同一网格内共享一条边的相邻三角形属于正常拼接面（如天花板筒灯周围的扇形细长面），直接跳过
        if (sharesExactlyOneEdge(w.tri, candidate.tri)) continue;
        if (Math.abs(w.tri.d - candidate.tri.d) > 0.006) continue;
        if (requireLarger && w.tri.area < candidate.tri.area * 0.95) continue;
        if (pu < w.minU || pu > w.maxU || pv < w.minV || pv > w.maxV) {
          continue;
        }
        if (pointInTri2D(pu, pv, w.au, w.av, w.bu, w.bv, w.cu, w.cv)) {
          return true;
        }
      }
      return false;
    };

    const verticesToPushByMesh = new Map<
      THREE.Mesh,
      { posAttr: THREE.BufferAttribute; indices: Set<number>; cx: number; cy: number; cz: number; count: number }
    >();

    for (let i = 0; i < projected.length; i++) {
      const item = projected[i];
      if (item.tri.removed) continue;

      // 情况 1：背对相机的重叠背面三角形（只要中心落入任意共面主墙内，直接退化清除）
      if (!item.tri.facesCamera) {
        if (pointCoveredByWall(item.mu, item.mv, item, false)) {
          degenerateTriangle(item.tri);
          removedBackfaces += 1;
          continue;
        }
      }

      // 情况 2：共面寄生面片（如嵌入白墙内部的黑色矩形/细分面片），三个内缩顶点及中心均被更大主墙覆盖 -> 直接清除
      if (pointCoveredByWall(item.mu, item.mv, item, true)) {
        const shrink = 0.92;
        const aiu = item.mu + (item.au - item.mu) * shrink;
        const aiv = item.mv + (item.av - item.mv) * shrink;
        const biu = item.mu + (item.bu - item.mu) * shrink;
        const biv = item.mv + (item.bv - item.mv) * shrink;
        const ciu = item.mu + (item.cu - item.mu) * shrink;
        const civ = item.mv + (item.cv - item.mv) * shrink;

        const allCovered =
          pointCoveredByWall(aiu, aiv, item, true) &&
          pointCoveredByWall(biu, biv, item, true) &&
          pointCoveredByWall(ciu, civ, item, true);

        if (allCovered) {
          degenerateTriangle(item.tri);
          removedCovered += 1;
          continue;
        }

        // 部分重叠的跨网格大面：记录顶点，整体沿远离相机方向退让 6mm
        let entry = verticesToPushByMesh.get(item.tri.mesh);
        if (!entry) {
          entry = {
            posAttr: item.tri.posAttr,
            indices: new Set<number>(),
            cx: 0,
            cy: 0,
            cz: 0,
            count: 0,
          };
          verticesToPushByMesh.set(item.tri.mesh, entry);
        }
        entry.indices.add(item.tri.i0);
        entry.indices.add(item.tri.i1);
        entry.indices.add(item.tri.i2);
        entry.cx += (item.tri.ax + item.tri.bx + item.tri.cx) / 3;
        entry.cy += (item.tri.ay + item.tri.by + item.tri.cy) / 3;
        entry.cz += (item.tri.az + item.tri.bz + item.tri.cz) / 3;
        entry.count += 1;
      }
    }

    verticesToPushByMesh.forEach((entry, mesh) => {
      const mx = entry.cx / entry.count;
      const my = entry.cy / entry.count;
      const mz = entry.cz / entry.count;
      const dot =
        (mx - cameraOrigin.x) * nx +
        (my - cameraOrigin.y) * ny +
        (mz - cameraOrigin.z) * nz;
      const awaySign = dot >= 0 ? 1 : -1;
      const offsetDist = 0.006 * awaySign;
      const ox = nx * offsetDist;
      const oy = ny * offsetDist;
      const oz = nz * offsetDist;

      entry.indices.forEach((vIdx) => {
        entry.posAttr.setXYZ(
          vIdx,
          entry.posAttr.getX(vIdx) + ox,
          entry.posAttr.getY(vIdx) + oy,
          entry.posAttr.getZ(vIdx) + oz
        );
      });
      modifiedPositions.add(mesh.geometry);
      pushedPartial += 1;
    });
  };

  normalBuckets.forEach((bucket) => {
    const { tris, nx, ny, nz } = bucket;
    if (tris.length < 2) return;
    tris.sort((a, b) => a.d - b.d);

    let slabStart = 0;
    for (let i = 1; i <= tris.length; i++) {
      if (i === tris.length || tris[i].d - tris[i - 1].d > 0.006) {
        if (i - slabStart >= 2) {
          processSlab(tris, slabStart, i, nx, ny, nz);
        }
        slabStart = i;
      }
    }
  });

  modifiedIndices.forEach((geom) => {
    const idx = geom.getIndex();
    if (idx) idx.needsUpdate = true;
  });
  modifiedPositions.forEach((geom) => {
    const pos = geom.getAttribute('position');
    if (pos) pos.needsUpdate = true;
    geom.computeBoundingBox();
    geom.computeBoundingSphere();
  });

  if (removedCovered > 0 || removedBackfaces > 0 || pushedPartial > 0) {
    console.info(
      `[XR Room Cleanup] 清除共面寄生面: ${removedCovered}, 清除重叠背面: ${removedBackfaces}, 退让部分重叠组: ${pushedPartial}`
    );
  }
}

/**
 * 1. Baked Unlit 客厅环境模型加载位（room.glb）
 * - 使用本地 Draco 解码器（/draco/）
 * - 烘焙 Unlit 材质强制关闭 toneMapped 并保持 SRGBColorSpace，同时开启各向异性过滤消除斜视角纹理闪烁
 * - Room_Glass 半透明 PBR 玻璃自动补全顶点法线并设置透明渲染属性
 * - 自动检测并清理共面重叠墙体/顶棚面片，消除 Z-fighting 闪烁
 */
/**
 * 通过包围盒预过滤 + 粗步进二分射线扫描实测客厅茶几上表面的精确世界坐标矩形边界（内缩 8mm 防止光影溢出台面边缘）
 * 相比逐 1cm 全场景暴力扫描，射线量与参与网格数减少约 90%+，并按锚点缓存结果。
 */
function detectTabletopSurfaceBounds(
  roomScene: THREE.Object3D,
  anchor: [number, number, number]
): TabletopSurfaceBounds {
  const [ax, ay, az] = anchor;
  const cacheKey = `${ax.toFixed(3)}_${ay.toFixed(3)}_${az.toFixed(3)}`;
  const cacheMap = roomScene.userData.__tabletopBoundsCache as
    | Record<string, TabletopSurfaceBounds>
    | undefined;
  if (cacheMap && cacheMap[cacheKey]) {
    return cacheMap[cacheKey];
  }

  const maxScan = 1.4;
  const scanRegion = new THREE.Box3(
    new THREE.Vector3(ax - maxScan - 0.15, ay - 0.12, az - maxScan - 0.15),
    new THREE.Vector3(ax + maxScan + 0.15, ay + 0.15, az + maxScan + 0.15)
  );
  const meshWorldBox = new THREE.Box3();
  const meshes: THREE.Mesh[] = [];

  roomScene.updateMatrixWorld(true);
  roomScene.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    if (mesh.name.toLowerCase().includes('glass')) return;
    const geom = mesh.geometry;
    if (!geom.boundingBox) {
      geom.computeBoundingBox();
    }
    if (geom.boundingBox) {
      meshWorldBox.copy(geom.boundingBox).applyMatrix4(mesh.matrixWorld);
      if (!meshWorldBox.intersectsBox(scanRegion)) return;
    }
    meshes.push(mesh);
  });

  const raycaster = new THREE.Raycaster();
  const origin = new THREE.Vector3();
  const down = new THREE.Vector3(0, -1, 0);

  const isOnTable = (x: number, z: number): boolean => {
    origin.set(x, ay + 0.14, z);
    raycaster.set(origin, down);
    raycaster.far = 0.25;
    const hits = raycaster.intersectObjects(meshes, false);
    for (let i = 0; i < hits.length; i++) {
      if (Math.abs(hits[i].point.y - ay) < 0.025) return true;
    }
    return false;
  };

  let result: TabletopSurfaceBounds;
  if (!isOnTable(ax, az)) {
    result = { minX: ax - 0.34, maxX: ax + 0.34, minZ: az - 0.48, maxZ: az + 0.48, y: ay };
  } else {
    const coarseStep = 0.08;
    const scanEdge = (dirX: number, dirZ: number, baseX: number, baseZ: number): number => {
      let lastValid = 0;
      let firstMiss = maxScan;
      let misses = 0;
      for (let d = coarseStep; d <= maxScan; d += coarseStep) {
        if (isOnTable(baseX + dirX * d, baseZ + dirZ * d)) {
          lastValid = d;
          misses = 0;
        } else {
          if (misses === 0) firstMiss = d;
          misses += 1;
          if (misses >= 2) break;
        }
      }
      // 粗扫描定位出界区间后，用 4 次二分逼近至 < 5mm 精度
      let lo = lastValid;
      let hi = Math.min(firstMiss, maxScan);
      for (let iter = 0; iter < 4 && hi - lo > 0.005; iter++) {
        const mid = (lo + hi) * 0.5;
        if (isOnTable(baseX + dirX * mid, baseZ + dirZ * mid)) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      return lo;
    };

    const offsets = [-0.12, 0, 0.12];
    const minXDist = Math.min(...offsets.map((oz) => scanEdge(-1, 0, ax, az + oz)));
    const maxXDist = Math.min(...offsets.map((oz) => scanEdge(1, 0, ax, az + oz)));
    const minZDist = Math.min(...offsets.map((ox) => scanEdge(0, -1, ax + ox, az)));
    const maxZDist = Math.min(...offsets.map((ox) => scanEdge(0, 1, ax + ox, az)));

    const inset = 0.008;
    result = {
      minX: ax - Math.max(minXDist - inset, 0.14),
      maxX: ax + Math.max(maxXDist - inset, 0.14),
      minZ: az - Math.max(minZDist - inset, 0.14),
      maxZ: az + Math.max(maxZDist - inset, 0.14),
      y: ay,
    };
  }

  if (!roomScene.userData.__tabletopBoundsCache) {
    roomScene.userData.__tabletopBoundsCache = {};
  }
  (roomScene.userData.__tabletopBoundsCache as Record<string, TabletopSurfaceBounds>)[cacheKey] =
    result;
  return result;
}

function disposeObject3DResources(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const renderable = obj as THREE.Object3D & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (renderable.geometry instanceof THREE.BufferGeometry) {
      geometries.add(renderable.geometry);
    }
    const rawMat = renderable.material;
    if (!rawMat) return;
    const mats = Array.isArray(rawMat) ? rawMat : [rawMat];
    for (let i = 0; i < mats.length; i++) {
      const mat = mats[i];
      if (!mat) continue;
      materials.add(mat);
      const matRecord = mat as unknown as Record<string, unknown>;
      for (const key of Object.keys(matRecord)) {
        const val = matRecord[key];
        if (val instanceof THREE.Texture) {
          textures.add(val);
        }
      }
    }
  });

  textures.forEach((tex) => tex.dispose());
  materials.forEach((mat) => mat.dispose());
  geometries.forEach((geom) => geom.dispose());
}

function BakedRoomModel({
  url,
  cameraOrigin,
  tableAnchor,
  bgDirtyRef,
  onTabletopBoundsDetected,
  onReady,
}: {
  url: string;
  cameraOrigin: [number, number, number];
  tableAnchor: [number, number, number];
  bgDirtyRef?: MutableRefObject<boolean>;
  onTabletopBoundsDetected?: (bounds: TabletopSurfaceBounds) => void;
  onReady?: () => void;
}) {
  const { scene } = useGLTF(url, DRACO_DECODER_PATH, true, extendGltfWithKtx2);
  const { gl, invalidate } = useThree();
  const activeSceneRef = useRef<{ url: string; scene: THREE.Object3D } | null>(null);

  useEffect(() => {
    const entry = { url, scene };
    activeSceneRef.current = entry;
    return () => {
      if (activeSceneRef.current === entry) {
        activeSceneRef.current = null;
      }
      queueMicrotask(() => {
        const current = activeSceneRef.current;
        if (current && current.url === entry.url && current.scene === entry.scene) {
          return;
        }
        useGLTF.clear(entry.url);
        disposeObject3DResources(entry.scene);
      });
    };
  }, [scene, url]);

  useEffect(() => {
    separateCoplanarOverlappingPlanes(scene, new THREE.Vector3(...cameraOrigin));
    const maxAnisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 8);

    scene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const isGlass = mesh.name.toLowerCase().includes('glass');
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

      if (isGlass && !mesh.geometry.attributes.normal) {
        mesh.geometry.computeVertexNormals();
      }

      materials.forEach((mat) => {
        if (!mat) return;
        const isPbrGlass =
          isGlass ||
          mat instanceof THREE.MeshStandardMaterial ||
          mat instanceof THREE.MeshPhysicalMaterial;

        if (isPbrGlass) {
          mat.transparent = true;
          mat.depthWrite = false;
          mesh.renderOrder = 10;
          mat.needsUpdate = true;
          return;
        }

        // Unlit 烘焙材质：跳过二次色调映射，开启各向异性过滤防止斜视角墙面纹理摩尔纹闪烁
        mat.toneMapped = false;
        mat.polygonOffset = false;

        if ('map' in mat && mat.map instanceof THREE.Texture) {
          mat.map.colorSpace = THREE.SRGBColorSpace;
          mat.map.anisotropy = maxAnisotropy;
          mat.map.needsUpdate = true;
        }
        if ('emissiveMap' in mat && mat.emissiveMap instanceof THREE.Texture) {
          mat.emissiveMap.colorSpace = THREE.SRGBColorSpace;
          mat.emissiveMap.anisotropy = maxAnisotropy;
          mat.emissiveMap.needsUpdate = true;
        }
        mat.needsUpdate = true;
      });
    });

    if (bgDirtyRef) {
      bgDirtyRef.current = true;
    }
    onTabletopBoundsDetected?.(detectTabletopSurfaceBounds(scene, tableAnchor));
    onReady?.();
    invalidate();
  }, [bgDirtyRef, cameraOrigin, gl, invalidate, scene, tableAnchor, onTabletopBoundsDetected, onReady]);

  return <primitive object={scene} />;
}

/**
 * 2. 对齐客厅主窗方向的实时平行光（为台灯及桌面阴影提供 2048×2048 高精度软阴影）
 * - 自动将光源 Target 对齐至台灯底座坐标，并将正交阴影视锥体紧缩在台灯周边，杜绝阴影锯齿与条纹伪影
 */
function KeyDirectionalLight({
  anchor,
  azimuthDeg,
  elevationDeg,
  color,
  intensity = 1.45,
  castShadow = true,
}: {
  anchor: [number, number, number];
  azimuthDeg: number;
  elevationDeg: number;
  color: THREE.Color;
  intensity?: number;
  castShadow?: boolean;
}) {
  const lightRef = useRef<THREE.DirectionalLight>(null);
  const { scene, invalidate } = useThree();

  const position = useMemo(
    () => keyLightSphericalToPosition(anchor, azimuthDeg, elevationDeg),
    [anchor, azimuthDeg, elevationDeg]
  );

  useEffect(() => {
    const light = lightRef.current;
    if (!light) return;
    if (!light.target.parent) {
      scene.add(light.target);
    }
    light.target.position.set(anchor[0], anchor[1], anchor[2]);
    light.target.updateMatrixWorld();
    light.shadow.camera.updateProjectionMatrix();
    invalidate();
  }, [anchor, azimuthDeg, castShadow, color, elevationDeg, invalidate, position, scene]);

  return (
    <directionalLight
      ref={lightRef}
      castShadow={castShadow}
      color={color}
      position={position}
      intensity={intensity}
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-radius={7}
      shadow-bias={-0.0008}
      shadow-normalBias={0.02}
      shadow-camera-left={-1.25}
      shadow-camera-right={1.25}
      shadow-camera-top={1.25}
      shadow-camera-bottom={-1.25}
      shadow-camera-near={0.5}
      shadow-camera-far={14}
    />
  );
}

function CanvasInvalidator({
  invalidateRef,
  targetDpr,
}: {
  invalidateRef: MutableRefObject<(() => void) | null>;
  targetDpr: number;
}) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidateRef.current = invalidate;
    return () => {
      invalidateRef.current = null;
    };
  }, [invalidate, invalidateRef]);

  useEffect(() => {
    gl.setPixelRatio(targetDpr);
    invalidate();
  }, [gl, invalidate, targetDpr]);

  return null;
}

function EnvironmentReadyNotifier({
  bgDirtyRef,
}: {
  bgDirtyRef: MutableRefObject<boolean>;
}) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    bgDirtyRef.current = true;
    invalidate();
  }, [bgDirtyRef, invalidate]);
  return null;
}

/**
 * 3. 第一人称空间摄像机控制器 + 3D 空间锚定 UI 投影同步器
 * - 以摄像机自身起点为旋转中心（YXZ 欧拉角原地转向），按住背景拖拽时场景与空间 UI 同步旋转倾斜；
 * - 滚轮沿视线方向前后移动镜头时，空间 UI 锚定在 3D 空间中随距离同步产生近大远小与透视位移；
 * - 切换「全景 / 桌面」机位时保持恒定焦距（FOV 不变）并平滑过渡基础位置、朝向与 UI 锚点；
 * - 开启「跟随」后，未拖拽时镜头随鼠标方向轻微转动（仅作用于 3D 背景，保持悬浮 UI 稳定易读）；
 * - 桌面摆件查看模式（lockCamera = true）下，镜头固定在茶几视角，场景静止不动，拖拽仅旋转模型自身。
 */
function SpatialCameraRig({
  meta,
  cameraView,
  headFollow,
  lockCamera,
  keepUiFlat,
  autoDemoActive = false,
  activePreset,
  resetSignal = 0,
  inputRef,
  spatialUiRefs,
}: {
  meta: SceneMetaConfig;
  cameraView: CameraViewMode;
  headFollow: boolean;
  lockCamera: boolean;
  keepUiFlat: boolean;
  autoDemoActive?: boolean;
  activePreset: CameraPresetConfig;
  resetSignal?: number;
  inputRef: MutableRefObject<FirstPersonInputState>;
  spatialUiRefs: RefObject<SpatialUiDomRefs>;
}) {
  const { camera, size, invalidate } = useThree();
  const { setSceneLightAngle } = useSpatialLighting();

  const presetGoal = useMemo(() => {
    const orient = computePresetOrientation(activePreset.position, activePreset.target);
    return {
      position: new THREE.Vector3(...activePreset.position),
      yaw: orient.yaw,
      pitch: orient.pitch,
    };
  }, [activePreset.position, activePreset.target]);

  // 将空间 UI 固定锚定在场景最前方木桌正上方的 3D 世界坐标中（与木桌处于同一深度平面），
  // 同时为 Tab Bar / 底部工具栏建立更靠前 0.08m 的平行前景平面（按透视距离等比微缩以保证默认正面视角 1:1 严丝合缝），
  // 从而在右键切换相机视角时呈现出自然贴近且清晰的 Z 轴立体分层，同时不破坏毛玻璃 backdrop-filter。
  const uiWorldAnchor = useMemo(() => {
    const overviewPos = new THREE.Vector3(...meta.camera.position);
    const orient = computePresetOrientation(meta.camera.position, meta.camera.target);
    const overviewQuat = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(orient.pitch, orient.yaw, 0, 'YXZ')
    );
    const tableCenterX = TABLETOP_CAMERA_PRESET.target[0];
    const anchorDist = Math.max(
      (tableCenterX - overviewPos.x) / Math.max(orient.forward.x, 0.1),
      1.5
    );
    const tabForwardOffsetM = 0.08;
    const foregroundDist = Math.max(anchorDist - tabForwardOffsetM, 0.8);
    const anchorPos = overviewPos.clone().addScaledVector(orient.forward, anchorDist);
    const foregroundAnchorPos = overviewPos
      .clone()
      .addScaledVector(orient.forward, foregroundDist);
    const foregroundScaleRatio = foregroundDist / anchorDist;
    const tabletopAnchorDist = Math.max(
      new THREE.Vector3(...TABLETOP_CAMERA_PRESET.position).distanceTo(
        new THREE.Vector3(...TABLETOP_CAMERA_PRESET.target)
      ),
      1.2
    );
    const tabletopForegroundDist = Math.max(tabletopAnchorDist - tabForwardOffsetM, 0.8);
    const tabletopForegroundScaleRatio = tabletopForegroundDist / tabletopAnchorDist;
    return {
      overviewPos,
      overviewQuat,
      anchorPos,
      anchorDist,
      foregroundAnchorPos,
      foregroundScaleRatio,
      tabletopAnchorDist,
      tabletopForegroundDist,
      tabletopForegroundScaleRatio,
    };
  }, [meta.camera.position, meta.camera.target]);

  const initializedRef = useRef(false);
  const lastViewRef = useRef<CameraViewMode>(cameraView);
  const lastAngleRef = useRef<number>(135);
  const lastUiTransformRef = useRef<string>('');
  const lastForegroundTransformRef = useRef<string>('');

  // 当前平滑后的机位基础位姿（不含用户拖拽偏移与跟随偏移）
  const basePosRef = useRef(presetGoal.position.clone());
  const baseYawRef = useRef(presetGoal.yaw);
  const basePitchRef = useRef(presetGoal.pitch);

  // 当前平滑后的用户左键原地视角旋转角、右键绕桌面中心公转角与光学变焦倍率
  const smoothDragYawRef = useRef(0);
  const smoothDragPitchRef = useRef(0);
  const smoothOrbitAzimuthRef = useRef(0);
  const smoothOrbitElevationRef = useRef(0);
  const smoothZoomRef = useRef(1);

  // 桌面中心公转枢轴点（茶几焦点中心）
  const deskPivotRef = useRef(new THREE.Vector3(...TABLETOP_CAMERA_PRESET.target));

  // 鼠标轻微转头跟随状态
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerSmoothRef = useRef({ x: 0, y: 0 });

  // 复用临时矩阵与向量，零 GC 分配
  const baseEulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const baseQuatRef = useRef(new THREE.Quaternion());
  const orbitYawQuatRef = useRef(new THREE.Quaternion());
  const orbitPitchQuatRef = useRef(new THREE.Quaternion());
  const totalOrbitQuatRef = useRef(new THREE.Quaternion());
  const orbitedRightRef = useRef(new THREE.Vector3());
  const orbitedBaseQuatRef = useRef(new THREE.Quaternion());
  const orbitedBaseEulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const renderCameraEulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const renderCameraQuatRef = useRef(new THREE.Quaternion());
  const camPosRef = useRef(new THREE.Vector3());
  const baseForwardRef = useRef(new THREE.Vector3());
  const activeAnchorPosRef = useRef(new THREE.Vector3());
  const activeFgAnchorPosRef = useRef(new THREE.Vector3());
  const uiPosPxRef = useRef(new THREE.Vector3());
  const uiScaleRef = useRef(new THREE.Vector3(1, 1, 1));
  const uiMatrixPxRef = useRef(new THREE.Matrix4());
  const tempVecRef = useRef(new THREE.Vector3());
  const tempQuatRef = useRef(new THREE.Quaternion());

  const lightPosVec = useMemo(
    () => new THREE.Vector3(...meta.keyLight.position),
    [meta.keyLight.position]
  );

  // 仅在开启「跟随」且未锁定镜头时监听全局指针位置，避免空闲态常驻全局 pointermove 监听
  useEffect(() => {
    if (!headFollow || lockCamera) {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
      invalidate();
      return;
    }

    let pendingInvalidateRafId: number | null = null;
    const scheduleInvalidate = () => {
      if (pendingInvalidateRafId !== null) return;
      pendingInvalidateRafId = window.requestAnimationFrame(() => {
        pendingInvalidateRafId = null;
        invalidate();
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerTargetRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTargetRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
      scheduleInvalidate();
    };

    const handlePointerLeave = () => {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
      scheduleInvalidate();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      if (pendingInvalidateRafId !== null) {
        window.cancelAnimationFrame(pendingInvalidateRafId);
        pendingInvalidateRafId = null;
      }
    };
  }, [headFollow, invalidate, lockCamera]);

  useEffect(() => {
    invalidate();
  }, [activePreset, autoDemoActive, cameraView, headFollow, invalidate, keepUiFlat, lockCamera, resetSignal]);

  // 首次初始化固定 FOV 与基础位姿；切换机位时将用户拖拽/推拉平滑归零，过渡到新机位
  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      lastViewRef.current = cameraView;
      basePosRef.current.copy(presetGoal.position);
      baseYawRef.current = presetGoal.yaw;
      basePitchRef.current = presetGoal.pitch;
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = meta.camera.fov;
        camera.near = Math.max(meta.camera.near, 0.2);
        camera.far = Math.min(meta.camera.far, 35);
        camera.updateProjectionMatrix();
      }
      invalidate();
      return;
    }

    if (lastViewRef.current !== cameraView) {
      lastViewRef.current = cameraView;
      inputRef.current.targetDragYaw = 0;
      inputRef.current.targetDragPitch = 0;
      inputRef.current.targetOrbitAzimuth = 0;
      inputRef.current.targetOrbitElevation = 0;
      inputRef.current.targetZoom = 1;
    }
    invalidate();
  }, [camera, cameraView, inputRef, invalidate, meta.camera.far, meta.camera.fov, meta.camera.near, presetGoal]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    // 桌面试摆与全景视角切换时采用柔和的电影级运镜阻尼；自动演示时放缓头部惯性阻尼，呈现自然的“眼动先于头动”滞后感
    const presetAlpha = 1 - Math.exp(-3.4 * dt);
    const inputAlpha = 1 - Math.exp(-(autoDemoActive ? 3.6 : 10.0) * dt);
    const followAlpha = 1 - Math.exp(-(autoDemoActive ? 2.7 : 4.8) * dt);
    let isMoving = false;

    // 1. 平滑过渡机位基础位置与基础朝向（到达收敛阈值后精确吸附，彻底消除静止期残差导致景深缓存失效）
    if (basePosRef.current.distanceToSquared(presetGoal.position) < 1e-10) {
      basePosRef.current.copy(presetGoal.position);
    } else {
      basePosRef.current.lerp(presetGoal.position, presetAlpha);
      if (basePosRef.current.distanceToSquared(presetGoal.position) < 1e-10) {
        basePosRef.current.copy(presetGoal.position);
      } else {
        isMoving = true;
      }
    }

    if (Math.abs(baseYawRef.current - presetGoal.yaw) < 1e-5) {
      baseYawRef.current = presetGoal.yaw;
    } else {
      baseYawRef.current = THREE.MathUtils.lerp(baseYawRef.current, presetGoal.yaw, presetAlpha);
      if (Math.abs(baseYawRef.current - presetGoal.yaw) < 1e-5) {
        baseYawRef.current = presetGoal.yaw;
      } else {
        isMoving = true;
      }
    }

    if (Math.abs(basePitchRef.current - presetGoal.pitch) < 1e-5) {
      basePitchRef.current = presetGoal.pitch;
    } else {
      basePitchRef.current = THREE.MathUtils.lerp(
        basePitchRef.current,
        presetGoal.pitch,
        presetAlpha
      );
      if (Math.abs(basePitchRef.current - presetGoal.pitch) < 1e-5) {
        basePitchRef.current = presetGoal.pitch;
      } else {
        isMoving = true;
      }
    }

    if (lockCamera) {
      inputRef.current.targetDragYaw = 0;
      inputRef.current.targetDragPitch = 0;
      inputRef.current.targetZoom = 1;
    }

    // 2. 平滑阻尼用户的左键原地拖拽旋转、右键绕桌面中心公转与光学变焦倍率（桌面试摆锁定时仍允许右键绕桌面中心公转调整相机）
    const goalDragYaw = lockCamera ? 0 : inputRef.current.targetDragYaw;
    const goalDragPitch = lockCamera ? 0 : inputRef.current.targetDragPitch;
    const goalOrbitAzimuth = inputRef.current.targetOrbitAzimuth;
    const goalOrbitElevation = inputRef.current.targetOrbitElevation;
    const goalZoom = lockCamera ? 1 : inputRef.current.targetZoom;

    if (Math.abs(smoothDragYawRef.current - goalDragYaw) < 1e-5) {
      smoothDragYawRef.current = goalDragYaw;
    } else {
      smoothDragYawRef.current = THREE.MathUtils.lerp(
        smoothDragYawRef.current,
        goalDragYaw,
        inputAlpha
      );
      if (Math.abs(smoothDragYawRef.current - goalDragYaw) < 1e-5) {
        smoothDragYawRef.current = goalDragYaw;
      } else {
        isMoving = true;
      }
    }

    if (Math.abs(smoothDragPitchRef.current - goalDragPitch) < 1e-5) {
      smoothDragPitchRef.current = goalDragPitch;
    } else {
      smoothDragPitchRef.current = THREE.MathUtils.lerp(
        smoothDragPitchRef.current,
        goalDragPitch,
        inputAlpha
      );
      if (Math.abs(smoothDragPitchRef.current - goalDragPitch) < 1e-5) {
        smoothDragPitchRef.current = goalDragPitch;
      } else {
        isMoving = true;
      }
    }

    if (Math.abs(smoothOrbitAzimuthRef.current - goalOrbitAzimuth) < 1e-5) {
      smoothOrbitAzimuthRef.current = goalOrbitAzimuth;
    } else {
      smoothOrbitAzimuthRef.current = THREE.MathUtils.lerp(
        smoothOrbitAzimuthRef.current,
        goalOrbitAzimuth,
        inputAlpha
      );
      if (Math.abs(smoothOrbitAzimuthRef.current - goalOrbitAzimuth) < 1e-5) {
        smoothOrbitAzimuthRef.current = goalOrbitAzimuth;
      } else {
        isMoving = true;
      }
    }

    if (Math.abs(smoothOrbitElevationRef.current - goalOrbitElevation) < 1e-5) {
      smoothOrbitElevationRef.current = goalOrbitElevation;
    } else {
      smoothOrbitElevationRef.current = THREE.MathUtils.lerp(
        smoothOrbitElevationRef.current,
        goalOrbitElevation,
        inputAlpha
      );
      if (Math.abs(smoothOrbitElevationRef.current - goalOrbitElevation) < 1e-5) {
        smoothOrbitElevationRef.current = goalOrbitElevation;
      } else {
        isMoving = true;
      }
    }

    if (Math.abs(smoothZoomRef.current - goalZoom) < 1e-5) {
      smoothZoomRef.current = goalZoom;
    } else {
      smoothZoomRef.current = THREE.MathUtils.lerp(smoothZoomRef.current, goalZoom, inputAlpha);
      if (Math.abs(smoothZoomRef.current - goalZoom) < 1e-5) {
        smoothZoomRef.current = goalZoom;
      } else {
        isMoving = true;
      }
    }

    // 3. 平滑阻尼「跟随」模式的鼠标轻度转头偏移（自动演示/录制期间跟随模拟空间光标，桌面摆件模式下锁定镜头不晃动）
    const demoCursor = spatialUiRefs.current?.demoCursorNorm;
    const followSourceX = autoDemoActive && demoCursor ? demoCursor.x : pointerTargetRef.current.x;
    const followSourceY = autoDemoActive && demoCursor ? demoCursor.y : pointerTargetRef.current.y;
    const targetFollowX =
      !lockCamera && headFollow && !inputRef.current.isDragging ? followSourceX : 0;
    const targetFollowY =
      !lockCamera && headFollow && !inputRef.current.isDragging ? followSourceY : 0;

    if (Math.abs(pointerSmoothRef.current.x - targetFollowX) < 1e-5) {
      pointerSmoothRef.current.x = targetFollowX;
    } else {
      pointerSmoothRef.current.x = THREE.MathUtils.lerp(
        pointerSmoothRef.current.x,
        targetFollowX,
        followAlpha
      );
      if (Math.abs(pointerSmoothRef.current.x - targetFollowX) < 1e-5) {
        pointerSmoothRef.current.x = targetFollowX;
      } else {
        isMoving = true;
      }
    }

    if (Math.abs(pointerSmoothRef.current.y - targetFollowY) < 1e-5) {
      pointerSmoothRef.current.y = targetFollowY;
    } else {
      pointerSmoothRef.current.y = THREE.MathUtils.lerp(
        pointerSmoothRef.current.y,
        targetFollowY,
        followAlpha
      );
      if (Math.abs(pointerSmoothRef.current.y - targetFollowY) < 1e-5) {
        pointerSmoothRef.current.y = targetFollowY;
      } else {
        isMoving = true;
      }
    }

    // 4. 计算当前机位基准方向，并叠加右键以桌面中心为枢轴的公转（同时改变相机位置与朝向）
    baseEulerRef.current.set(basePitchRef.current, baseYawRef.current, 0, 'YXZ');
    baseQuatRef.current.setFromEuler(baseEulerRef.current);

    const orbitAzimuth = smoothOrbitAzimuthRef.current;
    const orbitElevation = smoothOrbitElevationRef.current;
    if (Math.abs(orbitAzimuth) > 1e-6 || Math.abs(orbitElevation) > 1e-6) {
      orbitYawQuatRef.current.setFromAxisAngle(WORLD_UP, orbitAzimuth);
      orbitedRightRef.current
        .set(1, 0, 0)
        .applyQuaternion(baseQuatRef.current)
        .applyQuaternion(orbitYawQuatRef.current);
      orbitedRightRef.current.y = 0;
      if (orbitedRightRef.current.lengthSq() < 1e-6) {
        orbitedRightRef.current.set(0, 0, 1);
      } else {
        orbitedRightRef.current.normalize();
      }
      orbitPitchQuatRef.current.setFromAxisAngle(orbitedRightRef.current, -orbitElevation);
      totalOrbitQuatRef.current.copy(orbitPitchQuatRef.current).multiply(orbitYawQuatRef.current);

      camPosRef.current
        .copy(basePosRef.current)
        .sub(deskPivotRef.current)
        .applyQuaternion(totalOrbitQuatRef.current)
        .add(deskPivotRef.current);
      orbitedBaseQuatRef.current.copy(totalOrbitQuatRef.current).multiply(baseQuatRef.current);
      orbitedBaseEulerRef.current.setFromQuaternion(orbitedBaseQuatRef.current, 'YXZ');
    } else {
      camPosRef.current.copy(basePosRef.current);
      orbitedBaseEulerRef.current.set(basePitchRef.current, baseYawRef.current, 0, 'YXZ');
    }

    // 5. 计算随当前变焦倍率动态收放的四向安全角度限位（同时约束左键原地转向与「跟随」，防止露出房间裁剪缺口）
    const currentZoom = smoothZoomRef.current;
    const aspect = size.width / Math.max(size.height, 1);
    const bounds = computeDynamicViewBoundsRad(
      activePreset.viewBounds,
      meta.camera.fov,
      aspect,
      currentZoom
    );

    // 缩回低倍率时自动把目标拖拽角收回安全包络内
    inputRef.current.targetDragYaw = THREE.MathUtils.clamp(
      inputRef.current.targetDragYaw,
      bounds.minYaw,
      bounds.maxYaw
    );
    inputRef.current.targetDragPitch = THREE.MathUtils.clamp(
      inputRef.current.targetDragPitch,
      bounds.minPitch,
      bounds.maxPitch
    );
    if (
      !lockCamera &&
      (Math.abs(smoothDragYawRef.current - inputRef.current.targetDragYaw) >= 1e-5 ||
        Math.abs(smoothDragPitchRef.current - inputRef.current.targetDragPitch) >= 1e-5)
    ) {
      isMoving = true;
    }

    const followMaxYaw = autoDemoActive ? HEAD_FOLLOW_DEMO_MAX_YAW_RAD : HEAD_FOLLOW_MAX_YAW_RAD;
    const followMaxPitch = autoDemoActive
      ? HEAD_FOLLOW_DEMO_MAX_PITCH_RAD
      : HEAD_FOLLOW_MAX_PITCH_RAD;
    const followYaw = -pointerSmoothRef.current.x * followMaxYaw;
    const followPitch = -pointerSmoothRef.current.y * followMaxPitch;
    const clampedOffsetYaw = THREE.MathUtils.clamp(
      smoothDragYawRef.current + followYaw,
      bounds.minYaw,
      bounds.maxYaw
    );
    const clampedOffsetPitch = THREE.MathUtils.clamp(
      smoothDragPitchRef.current + followPitch,
      bounds.minPitch,
      bounds.maxPitch
    );
    const finalYaw = orbitedBaseEulerRef.current.y + clampedOffsetYaw;
    const finalPitch = orbitedBaseEulerRef.current.x + clampedOffsetPitch;
    renderCameraEulerRef.current.set(finalPitch, finalYaw, 0, 'YXZ');
    renderCameraQuatRef.current.setFromEuler(renderCameraEulerRef.current);

    const baseHalfTan = Math.tan(THREE.MathUtils.degToRad(meta.camera.fov * 0.5));
    const nextFovDeg = THREE.MathUtils.radToDeg(2 * Math.atan(baseHalfTan / currentZoom));

    camera.position.copy(camPosRef.current);
    camera.quaternion.copy(renderCameraQuatRef.current);
    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - nextFovDeg) > 1e-4) {
      camera.fov = nextFovDeg;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();

    // 6. 将主窗口平面（z = 0）与靠前 Tab/工具栏前景平面（z = +0.08m）分别按当前变焦焦距投影到相机局部空间
    const uiEl = spatialUiRefs.current?.objectEl;
    const fgEl = spatialUiRefs.current?.foregroundEl;
    if (uiEl || fgEl) {
      const useBasePoseAnchor = cameraView === 'tabletop';
      const refCamPos = useBasePoseAnchor ? basePosRef.current : uiWorldAnchor.overviewPos;
      const refCamQuat = useBasePoseAnchor ? baseQuatRef.current : uiWorldAnchor.overviewQuat;
      const activeAnchorDist = useBasePoseAnchor
        ? uiWorldAnchor.tabletopAnchorDist
        : uiWorldAnchor.anchorDist;
      const activeFgScaleRatio = useBasePoseAnchor
        ? uiWorldAnchor.tabletopForegroundScaleRatio
        : uiWorldAnchor.foregroundScaleRatio;

      // pixelsPerMeter 固定以基准焦距计算（保证 UI 世界物理尺寸恒定），fovPx 随当前变焦倍率同步放大/缩小
      const baseFovPx = size.height / (2 * baseHalfTan);
      const fovPx = baseFovPx * currentZoom;
      const pixelsPerMeter = baseFovPx / activeAnchorDist;
      const baseScale = Math.min(
        size.width / DESIGN_CANVAS.width,
        size.height / DESIGN_CANVAS.height
      );

      const isAnchorNeutral =
        keepUiFlat ||
        (Math.abs(currentZoom - 1) < 1e-4 &&
          camPosRef.current.distanceToSquared(refCamPos) < 1e-6 &&
          1 - Math.abs(renderCameraQuatRef.current.dot(refCamQuat)) < 1e-7);

      if (isAnchorNeutral) {
        const neutralTransform = `scale(${baseScale}) translate(-50%, -50%)`;
        if (uiEl && neutralTransform !== lastUiTransformRef.current) {
          lastUiTransformRef.current = neutralTransform;
          uiEl.style.transform = neutralTransform;
        }
        if (fgEl && neutralTransform !== lastForegroundTransformRef.current) {
          lastForegroundTransformRef.current = neutralTransform;
          fgEl.style.transform = neutralTransform;
        }
      } else {
        if (useBasePoseAnchor) {
          baseForwardRef.current.set(0, 0, -1).applyQuaternion(baseQuatRef.current);
          activeAnchorPosRef.current
            .copy(basePosRef.current)
            .addScaledVector(baseForwardRef.current, activeAnchorDist);
          activeFgAnchorPosRef.current
            .copy(basePosRef.current)
            .addScaledVector(baseForwardRef.current, uiWorldAnchor.tabletopForegroundDist);
        } else {
          activeAnchorPosRef.current.copy(uiWorldAnchor.anchorPos);
          activeFgAnchorPosRef.current.copy(uiWorldAnchor.foregroundAnchorPos);
        }

        if (uiEl) {
          uiPosPxRef.current
            .copy(activeAnchorPosRef.current)
            .sub(camPosRef.current)
            .multiplyScalar(pixelsPerMeter);

          tempQuatRef.current.copy(renderCameraQuatRef.current).invert();
          uiPosPxRef.current.applyQuaternion(tempQuatRef.current);
          tempQuatRef.current.multiply(refCamQuat);
          uiScaleRef.current.set(baseScale, baseScale, baseScale);
          uiMatrixPxRef.current.compose(
            uiPosPxRef.current,
            tempQuatRef.current,
            uiScaleRef.current
          );

          const nextTransform = `perspective(${fovPx}px) translateZ(${fovPx}px) ${getRelativeObjectCSSMatrix(
            uiMatrixPxRef.current
          )} translate(-50%, -50%)`;
          if (nextTransform !== lastUiTransformRef.current) {
            lastUiTransformRef.current = nextTransform;
            uiEl.style.transform = nextTransform;
          }
        }

        if (fgEl) {
          uiPosPxRef.current
            .copy(activeFgAnchorPosRef.current)
            .sub(camPosRef.current)
            .multiplyScalar(pixelsPerMeter);

          tempQuatRef.current.copy(renderCameraQuatRef.current).invert();
          uiPosPxRef.current.applyQuaternion(tempQuatRef.current);
          tempQuatRef.current.multiply(refCamQuat);
          const fgScale = baseScale * activeFgScaleRatio;
          uiScaleRef.current.set(fgScale, fgScale, fgScale);
          uiMatrixPxRef.current.compose(
            uiPosPxRef.current,
            tempQuatRef.current,
            uiScaleRef.current
          );

          const nextFgTransform = `perspective(${fovPx}px) translateZ(${fovPx}px) ${getRelativeObjectCSSMatrix(
            uiMatrixPxRef.current
          )} translate(-50%, -50%)`;
          if (nextFgTransform !== lastForegroundTransformRef.current) {
            lastForegroundTransformRef.current = nextFgTransform;
            fgEl.style.transform = nextFgTransform;
          }
        }
      }
    }

    // 8. 同步 3D 主光相对当前视角的屏幕角度，驱动顶层玻璃高光描边（阈值 2.0° 避免运镜期间 60Hz 触发全局 CSS 重绘）
    tempQuatRef.current.copy(camera.quaternion).invert();
    tempVecRef.current.copy(lightPosVec).applyQuaternion(tempQuatRef.current);
    const nextAngle =
      (Math.atan2(tempVecRef.current.x, tempVecRef.current.y) * 180) / Math.PI + 180;
    if (Math.abs(nextAngle - lastAngleRef.current) > 2.0) {
      lastAngleRef.current = nextAngle;
      setSceneLightAngle(nextAngle);
    }

    if (isMoving) {
      invalidate();
    }
  });

  return null;
}

/**
 * 4. 模型缺失时的 3D 舞台安全占位预览
 */
function Empty3DPlaceholder({ meta }: { meta: SceneMetaConfig }) {
  return (
    <group position={meta.product.position}>
      <gridHelper
        args={[10, 20, '#6b7280', '#374151']}
        position={[0, -meta.product.position[1], 0]}
      />
      <mesh castShadow position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.14, 0.22, 0.24, 32]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.35} metalness={0.1} />
      </mesh>
      <mesh castShadow position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.2, 16]} />
        <meshStandardMaterial color="#9ca3af" roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 0.01, 0]}>
        <cylinderGeometry args={[0.12, 0.13, 0.02, 24]} />
        <meshStandardMaterial color="#4b5563" roughness={0.3} metalness={0.7} />
      </mesh>
    </group>
  );
}

interface ThreeStageProps {
  quality: ModelQuality;
  cameraView: CameraViewMode;
  headFollow: boolean;
  debug?: boolean;
  negativeVD?: boolean;
  showProduct?: boolean;
  lampPlacement?: LampPlacementMode;
  lampColorVariant?: LampColorVariant;
  isOneToOne?: boolean;
  showBounds?: boolean;
  showDimensions?: boolean;
  isLampOn?: boolean;
  onSetLampOn?: (on: boolean) => void;
  modelResetSignal?: number;
  spatialUiRefs: RefObject<SpatialUiDomRefs>;
  autoDemoActive?: boolean;
  autoDemoStartMs?: number | null;
  onSceneReadyChange?: (ready: boolean) => void;
}

/**
 * 底层 Layer 0 真 3D 空间舞台
 * - 居中展示模式（进入 3D 模式默认）：台灯悬空呈现于页面开放中央区域，拖拽/滚轮手势顺滑旋转与缩放台灯；
 * - 放桌面模式：台灯落位于客厅茶几桌面并锁定桌面视角，拖拽时场景与镜头均保持不动，仅旋转台灯模型自身。
 */
export function ThreeStage({
  quality,
  cameraView,
  headFollow,
  debug = false,
  negativeVD = false,
  showProduct = false,
  lampPlacement = 'center',
  lampColorVariant = 'black-white',
  isOneToOne = false,
  showBounds = false,
  showDimensions = false,
  isLampOn = false,
  onSetLampOn,
  modelResetSignal = 0,
  spatialUiRefs,
  autoDemoActive = false,
  autoDemoStartMs = null,
  onSceneReadyChange,
}: ThreeStageProps) {
  const assets = STAGE_ASSETS.models[quality];
  const containerRef = useRef<HTMLDivElement>(null);
  const roomGroupRef = useRef<THREE.Group>(null);
  const lampGroupRef = useRef<THREE.Group>(null);
  const invalidateRef = useRef<(() => void) | null>(null);
  const bgDirtyRef = useRef<boolean>(true);
  const requestRender = useCallback(() => {
    invalidateRef.current?.();
  }, []);
  const pointerRenderRafRef = useRef<number | null>(null);
  const schedulePointerRender = useCallback(() => {
    if (pointerRenderRafRef.current !== null) return;
    pointerRenderRafRef.current = window.requestAnimationFrame(() => {
      pointerRenderRafRef.current = null;
      requestRender();
    });
  }, [requestRender]);

  useEffect(() => {
    return () => {
      if (pointerRenderRafRef.current !== null) {
        window.cancelAnimationFrame(pointerRenderRafRef.current);
        pointerRenderRafRef.current = null;
      }
    };
  }, []);
  const [isDraggingUi, setIsDraggingUi] = useState(false);
  const [lampTuning, setLampTuning] = useState<LampStageTuningConfig>(() => ({
    ...DEFAULT_LAMP_TUNING,
    position: [...DEFAULT_LAMP_TUNING.position],
    lampOn: isLampOn,
  }));
  const [calibrationReport, setCalibrationReport] = useState<LampCalibrationReport | null>(null);
  const [tabletopBounds, setTabletopBounds] = useState<TabletopSurfaceBounds | null>(null);
  const isTabletopModelInspect = showProduct && lampPlacement === 'tabletop';
  const isCenterModelInspect = showProduct && lampPlacement === 'center';
  const isModelInspect = isCenterModelInspect || isTabletopModelInspect;

  useEffect(() => {
    setLampTuning((prev) => (prev.lampOn === isLampOn ? prev : { ...prev, lampOn: isLampOn }));
    requestRender();
  }, [isLampOn, requestRender]);

  const handleDebugTuningChange = useCallback(
    (next: LampStageTuningConfig) => {
      setLampTuning(next);
      if (next.lampOn !== isLampOn) {
        onSetLampOn?.(next.lampOn);
      }
      requestRender();
    },
    [isLampOn, onSetLampOn, requestRender]
  );

  const handleToggleLampFromMesh = useCallback(() => {
    onSetLampOn?.(!lampTuning.lampOn);
    requestRender();
  }, [lampTuning.lampOn, onSetLampOn, requestRender]);

  const centerGestureRef = useRef<CenterLampGestureState>({
    targetYaw: 0,
    targetPitch: 0,
    targetScale: 1,
  });
  const isScalingBoundsRef = useRef<boolean>(false);

  useEffect(() => {
    centerGestureRef.current.targetYaw = 0;
    centerGestureRef.current.targetPitch = 0;
    centerGestureRef.current.targetScale = 1;
    requestRender();
  }, [modelResetSignal, lampPlacement, showProduct, requestRender]);

  // 自动演示录屏模式：全程按统一时间轴平滑驱动第一人称观察镜头（环顾客厅 + 呼吸微动 + 桌面试摆绕看）
  // 并在 3D 商品预览阶段同步驱动台灯水平旋转、俯仰倾角与推近缩放，确保 8 组正交对比视频轨迹 100% 一致
  useEffect(() => {
    if (!autoDemoActive || autoDemoStartMs === null) {
      return;
    }
    let rafId = 0;
    const step = () => {
      const elapsedMs = performance.now() - autoDemoStartMs;
      const camPose = computeAutoDemoCamera(elapsedMs);
      inputRef.current.targetDragYaw = camPose.dragYaw;
      inputRef.current.targetDragPitch = camPose.dragPitch;
      inputRef.current.targetOrbitAzimuth = camPose.orbitAzimuth;
      inputRef.current.targetOrbitElevation = camPose.orbitElevation;

      if (showProduct) {
        const lampPose = computeAutoDemoLampPose(elapsedMs);
        centerGestureRef.current.targetYaw = lampPose.yaw;
        centerGestureRef.current.targetPitch = lampPose.pitch;
        centerGestureRef.current.targetScale = lampPose.scale;
      }

      requestRender();
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      inputRef.current.targetDragYaw = 0;
      inputRef.current.targetDragPitch = 0;
      inputRef.current.targetOrbitAzimuth = 0;
      inputRef.current.targetOrbitElevation = 0;
      requestRender();
    };
  }, [autoDemoActive, showProduct, autoDemoStartMs, requestRender]);

  useEffect(() => {
    centerGestureRef.current.targetScale = 1;
    requestRender();
  }, [isOneToOne, requestRender]);

  const inputRef = useRef<FirstPersonInputState>({
    targetDragYaw: 0,
    targetDragPitch: 0,
    targetOrbitAzimuth: 0,
    targetOrbitElevation: 0,
    targetZoom: 1,
    isDragging: false,
  });
  const dragPointerRef = useRef<{
    pointerId: number | null;
    dragMode: 'look' | 'orbit' | 'model-center' | 'model-tabletop' | null;
    lastX: number;
    lastY: number;
  }>({
    pointerId: null,
    dragMode: null,
    lastX: 0,
    lastY: 0,
  });

  // 立即并行预加载客厅与台灯 GLB，消除 4 次串行 HEAD 探测造成的首屏瀑布流延迟
  useEffect(() => {
    useGLTF.preload(assets.roomGlb, DRACO_DECODER_PATH, true, extendGltfWithKtx2);
    useGLTF.preload(assets.productGlb, DRACO_DECODER_PATH, true, extendGltfWithKtx2);
  }, [assets.roomGlb, assets.productGlb]);

  // 切换画质（high <-> low）或退出 3D 卸载舞台时清理旧客厅 GLB 与 HDR 环境贴图缓存（兼容 StrictMode）
  const activeStageAssetsRef = useRef<{ roomGlb: string; envHdr: string } | null>(null);
  useEffect(() => {
    const current = { roomGlb: assets.roomGlb, envHdr: assets.envHdr };
    activeStageAssetsRef.current = current;
    return () => {
      if (activeStageAssetsRef.current === current) {
        activeStageAssetsRef.current = null;
      }
      queueMicrotask(() => {
        const active = activeStageAssetsRef.current;
        if (!active || active.roomGlb !== current.roomGlb) {
          useGLTF.clear(current.roomGlb);
        }
        if ((!active || active.envHdr !== current.envHdr) && current.envHdr) {
          try {
            useEnvironment.clear({ files: current.envHdr });
          } catch {
            // 忽略非标准扩展名清理异常
          }
        }
      });
    };
  }, [assets.roomGlb, assets.envHdr]);

  const [sceneMeta, setSceneMeta] = useState<SceneMetaConfig>(DEFAULT_SCENE_META);
  const [roomFailed, setRoomFailed] = useState(false);
  const [productFailed, setProductFailed] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  useEffect(() => {
    if (!modelReady) {
      onSceneReadyChange?.(false);
      return;
    }
    let cancelled = false;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (!cancelled) {
          onSceneReadyChange?.(true);
        }
      });
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [modelReady, onSceneReadyChange]);
  const handleModelReady = useCallback(() => {
    setModelReady(true);
    requestRender();
  }, [requestRender]);
  const handleRoomLoadError = useCallback(() => {
    setRoomFailed(true);
    setModelReady(true);
    bgDirtyRef.current = true;
    requestRender();
  }, [requestRender]);
  const handleProductLoadError = useCallback(() => {
    setProductFailed(true);
    requestRender();
  }, [requestRender]);

  useEffect(() => {
    let active = true;
    setModelReady(false);
    setRoomFailed(false);
    setProductFailed(false);
    bgDirtyRef.current = true;
    requestRender();

    async function loadSceneMeta() {
      try {
        const res = await fetch(assets.sceneMetaJson);
        const contentType = res.headers.get('content-type') ?? '';
        if (res.ok && !contentType.includes('text/html')) {
          const parsed = (await res.json()) as RawSceneMetaJson;
          if (active) {
            setSceneMeta(normalizeSceneMeta(parsed));
            requestRender();
          }
          return;
        }
      } catch {
        // 忽略格式异常，保持默认 sceneMeta
      }
      if (active) {
        setSceneMeta(DEFAULT_SCENE_META);
        requestRender();
      }
    }

    loadSceneMeta();
    return () => {
      active = false;
    };
  }, [assets, requestRender]);

  const isVisualDistorted = Boolean(negativeVD && showProduct);
  const resolvedDpr = useMemo(() => {
    const deviceRatio = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    return Math.min(Math.max(deviceRatio, 1), 2);
  }, []);

  useEffect(() => {
    requestRender();
  }, [
    quality,
    negativeVD,
    cameraView,
    headFollow,
    showProduct,
    lampPlacement,
    lampColorVariant,
    isOneToOne,
    showBounds,
    showDimensions,
    isLampOn,
    modelResetSignal,
    requestRender,
  ]);

  const activePreset = useMemo<CameraPresetConfig>(() => {
    if (cameraView === 'tabletop') {
      return {
        ...TABLETOP_CAMERA_PRESET,
        fov: sceneMeta.camera.fov,
      };
    }
    return {
      position: sceneMeta.camera.position,
      target: sceneMeta.camera.target,
      fov: sceneMeta.camera.fov,
      orbitLimits: sceneMeta.camera.orbitLimits,
      viewBounds: OVERVIEW_VIEW_BOUNDS,
    };
  }, [sceneMeta.camera, cameraView]);

  // 拖拽手势：
  // - 右键拖拽（含普通预览与 3D 商品预览）：以桌面中心为圆心公转调整相机位置与观察角度；
  // - 左键拖拽：
  //   - 桌面 3D 查看模式：原地旋转台灯模型；
  //   - 居中 3D 展示模式：顺滑旋转页面中央台灯（360° 水平旋转 + 俯仰倾角）；
  //   - 客厅/桌面预览模式：第一人称原地调整相机视角（相机位置不变）。
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (isScalingBoundsRef.current) return;
    let dragMode: 'look' | 'orbit' | 'model-center' | 'model-tabletop' | null = null;
    if (e.button === 0) {
      if (isCenterModelInspect) {
        dragMode = 'model-center';
      } else if (isTabletopModelInspect) {
        dragMode = 'model-tabletop';
      } else {
        dragMode = 'look';
      }
    } else if (e.button === 2) {
      dragMode = 'orbit';
    }
    if (!dragMode) return;

    dragPointerRef.current = {
      pointerId: e.pointerId,
      dragMode,
      lastX: e.clientX,
      lastY: e.clientY,
    };
    if (dragMode === 'look' || dragMode === 'orbit') {
      inputRef.current.isDragging = true;
    }
    setIsDraggingUi(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (isScalingBoundsRef.current || dragPointerRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragPointerRef.current.lastX;
    const dy = e.clientY - dragPointerRef.current.lastY;
    dragPointerRef.current.lastX = e.clientX;
    dragPointerRef.current.lastY = e.clientY;

    const mode = dragPointerRef.current.dragMode;
    if (mode === 'model-center') {
      centerGestureRef.current.targetYaw += dx * 0.0085;
      centerGestureRef.current.targetPitch = THREE.MathUtils.clamp(
        centerGestureRef.current.targetPitch + dy * 0.007,
        -1.05,
        1.05
      );
      schedulePointerRender();
      return;
    }

    if (mode === 'model-tabletop') {
      centerGestureRef.current.targetYaw += dx * 0.0085;
      schedulePointerRender();
      return;
    }

    if (mode === 'orbit') {
      const orbitBounds = getDeskOrbitBoundsRad(cameraView);
      const orbitSensitivity = 0.0042;
      inputRef.current.targetOrbitAzimuth = THREE.MathUtils.clamp(
        inputRef.current.targetOrbitAzimuth - dx * orbitSensitivity,
        -orbitBounds.maxAzimuth,
        orbitBounds.maxAzimuth
      );
      inputRef.current.targetOrbitElevation = THREE.MathUtils.clamp(
        inputRef.current.targetOrbitElevation + dy * orbitSensitivity,
        orbitBounds.minElevation,
        orbitBounds.maxElevation
      );
      schedulePointerRender();
      return;
    }

    if (mode === 'look') {
      const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
      const bounds = computeDynamicViewBoundsRad(
        activePreset.viewBounds,
        activePreset.fov,
        aspect,
        inputRef.current.targetZoom
      );

      const sensitivity = 0.0022;
      inputRef.current.targetDragYaw = THREE.MathUtils.clamp(
        inputRef.current.targetDragYaw + dx * sensitivity,
        bounds.minYaw,
        bounds.maxYaw
      );
      inputRef.current.targetDragPitch = THREE.MathUtils.clamp(
        inputRef.current.targetDragPitch + dy * sensitivity,
        bounds.minPitch,
        bounds.maxPitch
      );
      schedulePointerRender();
    }
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragPointerRef.current.pointerId !== e.pointerId) return;
    dragPointerRef.current.pointerId = null;
    dragPointerRef.current.dragMode = null;
    inputRef.current.isDragging = false;
    setIsDraggingUi(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (pointerRenderRafRef.current !== null) {
      window.cancelAnimationFrame(pointerRenderRafRef.current);
      pointerRenderRafRef.current = null;
    }
    requestRender();
  };

  // 双击背景空白处平滑复位当前机位（含原地视角与绕桌公转）或台灯旋转姿态
  const handleDoubleClick = () => {
    if (isModelInspect) {
      centerGestureRef.current.targetYaw = 0;
      centerGestureRef.current.targetPitch = 0;
      centerGestureRef.current.targetScale = 1;
      requestRender();
      return;
    }
    inputRef.current.targetDragYaw = 0;
    inputRef.current.targetDragPitch = 0;
    inputRef.current.targetOrbitAzimuth = 0;
    inputRef.current.targetOrbitElevation = 0;
    inputRef.current.targetZoom = 1;
    requestRender();
  };

  // 滚轮缩放：居中 3D 模式缩放台灯；桌面 3D 模式保持镜头不动；全景模式缩放客厅镜头
  useEffect(() => {
    if (isTabletopModelInspect) return;
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomFactor = Math.exp(-e.deltaY * 0.0012);
      if (isCenterModelInspect) {
        centerGestureRef.current.targetScale = THREE.MathUtils.clamp(
          centerGestureRef.current.targetScale * zoomFactor,
          0.6,
          1.65
        );
        requestRender();
        return;
      }
      inputRef.current.targetZoom = THREE.MathUtils.clamp(
        inputRef.current.targetZoom * zoomFactor,
        ZOOM_MIN,
        ZOOM_MAX
      );
      requestRender();
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, [isCenterModelInspect, isTabletopModelInspect, requestRender]);

  const lightColor = useMemo(() => {
    if (isVisualDistorted) {
      // 负向 3D 失真态使用生硬冷平光，与暖色烘焙客厅产生光影割裂
      return new THREE.Color('#e8edf4');
    }
    const [r, g, b] = sceneMeta.keyLight.colorLinear;
    return new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);
  }, [isVisualDistorted, sceneMeta.keyLight.colorLinear]);

  const allModelsFailed = roomFailed && productFailed;
  const keyLightAnchor: [number, number, number] =
    showProduct && lampPlacement === 'center'
      ? [-6.97, 1.11, -1.88]
      : lampTuning.position;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={handleDoubleClick}
      onContextMenu={(e) => e.preventDefault()}
      className={`fixed inset-0 z-0 h-full w-full touch-none ${
        modelReady ? 'bg-white' : 'bg-transparent'
      } ${isDraggingUi ? 'cursor-grabbing' : 'cursor-grab'}`}
    >
      <ThreeErrorBoundary
        resetKey={quality}
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-white text-neutral-600 text-sm">
            3D 舞台初始化降级为安全模式（请检查 public/models/ 资产格式）
          </div>
        }
      >
        <div
          className="h-full w-full transition-opacity duration-200 ease-out"
          style={{ opacity: modelReady ? 1 : 0 }}
        >
        <Canvas
          frameloop="demand"
          shadows="percentage"
          dpr={[1, 2]}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.28,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          camera={{
            position: activePreset.position,
            fov: sceneMeta.camera.fov,
            near: Math.max(sceneMeta.camera.near, 0.2),
            far: Math.min(sceneMeta.camera.far, 35),
          }}
          onCreated={({ gl }) => {
            primeKtx2Support(gl);
            requestRender();
          }}
        >
          <CanvasInvalidator invalidateRef={invalidateRef} targetDpr={resolvedDpr} />

          <SpatialCameraRig
            meta={sceneMeta}
            cameraView={cameraView}
            headFollow={headFollow}
            lockCamera={isTabletopModelInspect}
            keepUiFlat={false}
            autoDemoActive={autoDemoActive}
            activePreset={activePreset}
            resetSignal={modelResetSignal}
            inputRef={inputRef}
            spatialUiRefs={spatialUiRefs}
          />

          {/* 打开 3D 模型时启用背景摄像头景深虚化，保持前景台灯锐利清晰；负向 VD 时前景切换低分生硬渲染 */}
          <DepthOfFieldBackgroundPass
            enabled={showProduct}
            negativeVD={isVisualDistorted}
            placementMode={lampPlacement}
            roomGroupRef={roomGroupRef}
            lampGroupRef={lampGroupRef}
            bgDirtyRef={bgDirtyRef}
          />

          {/* 柔和环境补充光、天光/木面反射半球补光、正面无阴影柔光补光与主平行光（仅作用于 PBR 台灯，不影响烘焙客厅） */}
          <ambientLight
            intensity={isVisualDistorted ? 1.2 : 0.62}
            color={isVisualDistorted ? '#edf1f7' : '#ffffff'}
          />
          <hemisphereLight
            args={
              isVisualDistorted
                ? ['#e4e8ee', '#cfd5dc', 0.06]
                : ['#ffffff', '#e6dfd5', 0.75]
            }
          />
          <directionalLight
            position={[-10.5, 2.2, 0.8]}
            intensity={isVisualDistorted ? 0.16 : 0.9}
            color={isVisualDistorted ? '#e6ecf2' : '#fffcf7'}
          />
          <KeyDirectionalLight
            anchor={keyLightAnchor}
            azimuthDeg={lampTuning.keyLightAzimuthDeg}
            elevationDeg={lampTuning.keyLightElevationDeg}
            color={lightColor}
            intensity={isVisualDistorted ? 1.55 : 1.45}
            castShadow={
              ((showProduct && lampPlacement === 'tabletop') || allModelsFailed) &&
              !isVisualDistorted
            }
          />

          {/* HDR 客厅环境贴图（独立错误边界，负向 VD 时关闭环境光反射以呈现光影割裂的塑料感） */}
          <ThreeErrorBoundary resetKey={assets.envHdr} fallback={null}>
            <Suspense fallback={null}>
              <Environment
                key={assets.envHdr}
                files={assets.envHdr}
                environmentIntensity={
                  isVisualDistorted ? 0 : lampTuning.environmentIntensity
                }
              />
              <EnvironmentReadyNotifier bgDirtyRef={bgDirtyRef} />
            </Suspense>
          </ThreeErrorBoundary>

          {/* Cycles 烘焙客厅（room.glb） */}
          <group ref={roomGroupRef}>
            {!roomFailed && (
              <ThreeErrorBoundary
                resetKey={assets.roomGlb}
                fallback={null}
                onError={handleRoomLoadError}
              >
                <Suspense fallback={null}>
                  <BakedRoomModel
                    key={assets.roomGlb}
                    url={assets.roomGlb}
                    cameraOrigin={sceneMeta.camera.position}
                    tableAnchor={DEFAULT_LAMP_TUNING.position}
                    bgDirtyRef={bgDirtyRef}
                    onTabletopBoundsDetected={setTabletopBounds}
                    onReady={handleModelReady}
                  />
                </Suspense>
              </ThreeErrorBoundary>
            )}
          </group>

          {/* 主角 3D 台灯：常驻预挂载以避免点击 3D 时编译着色器掉帧，通过 visible 驱动平滑渐显放大入场 */}
          <group ref={lampGroupRef}>
            {!productFailed && (
              <ThreeErrorBoundary
                resetKey={assets.productGlb}
                fallback={null}
                onError={handleProductLoadError}
              >
                <Suspense fallback={null}>
                  <LampStageGroup
                    key={assets.productGlb}
                    url={assets.productGlb}
                    visible={showProduct}
                    negativeVD={isVisualDistorted}
                    tuning={lampTuning}
                    placementMode={lampPlacement}
                    colorVariant={lampColorVariant}
                    isOneToOne={isOneToOne}
                    showBounds={showBounds}
                    showDimensions={showDimensions}
                    isLampOn={isLampOn}
                    resetSignal={modelResetSignal}
                    tabletopBounds={tabletopBounds}
                    centerGestureRef={centerGestureRef}
                    isScalingBoundsRef={isScalingBoundsRef}
                    onToggleLamp={handleToggleLampFromMesh}
                    onCalibrationReport={setCalibrationReport}
                  />
                </Suspense>
              </ThreeErrorBoundary>
            )}
          </group>

          {/* 模型均加载失败时显示安全的 3D 占位几何体 */}
          {allModelsFailed && <Empty3DPlaceholder meta={sceneMeta} />}
        </Canvas>
        </div>
      </ThreeErrorBoundary>

      {/* 模型首次下载解码期间的轻量化加载提示 */}
      {!roomFailed && !modelReady && (
        <div className="pointer-events-none fixed bottom-4 right-4 z-10 flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-[11px] text-white/80 backdrop-blur-md">
          <span className="h-2 w-2 animate-pulse rounded-full bg-white/80" />
          <span>正在加载{quality === 'high' ? '高质' : '低质'}场景…</span>
        </div>
      )}

      {/* 默认完全隐藏，仅在 URL 包含 ?debug=1 时按需动态加载极简光影调试浮窗 */}
      {debug && (
        <Suspense fallback={null}>
          <DebugLightingPanel
            tuning={lampTuning}
            calibrationReport={calibrationReport}
            onChange={handleDebugTuningChange}
            onReset={() => {
              onSetLampOn?.(DEFAULT_LAMP_TUNING.lampOn);
              setLampTuning({
                ...DEFAULT_LAMP_TUNING,
                position: [...DEFAULT_LAMP_TUNING.position],
              });
              requestRender();
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
