import { type MutableRefObject, useEffect, useMemo, useRef, useState } from 'react';
import { type ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { CenterLampGestureState } from './LampStageGroup';

interface LampBoundsOverlayProps {
  /** 台灯根场景，仅在初始挂载时逐顶点计算固定紧凑包围盒（不随开关灯改变） */
  lampScene: THREE.Object3D;
  /** 台灯底座节点（与灯体同步 Y 轴朝向） */
  baseNode: THREE.Object3D | null;
  /** 是否开启纯白外框 */
  showBounds: boolean;
  /** 是否显示宽/深/高固定尺寸标注胶囊 */
  showDimensions: boolean;
  /** 是否允许拖拽边框进行放大缩小（仅居中查看模式下允许，桌面试摆时禁止缩放且圆球缩小消失） */
  canScale: boolean;
  /** 台灯真实物理基础缩放倍率（来自 tuning.scale） */
  baseScale: number;
  /** 共享手势缩放状态 ref */
  gestureRef?: MutableRefObject<CenterLampGestureState>;
  /** 实时读取当前台灯缩放倍率 ref，用于抵消线宽、圆球和标注胶囊的缩放变化 */
  liveScaleRef?: MutableRefObject<number>;
  /** 标记当前是否正在拖拽边框缩放，避免触发背景模型旋转 */
  isScalingBoundsRef?: MutableRefObject<boolean>;
}

const TIGHT_EPSILON = 0.002;
const MIN_SCALE = 0.48;
const MAX_SCALE = 2.1;

/**
 * 绘制精致紧凑的无阴影 visionOS 风格纯白圆角胶囊尺寸标签贴图
 */
function drawDimensionPillCanvas(canvas: HTMLCanvasElement, valueCm: number): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);

  const padX = 16;
  const padY = 16;
  const pillW = w - padX * 2;
  const pillH = h - padY * 2;
  const radius = pillH / 2;

  ctx.beginPath();
  ctx.moveTo(padX + radius, padY);
  ctx.lineTo(padX + pillW - radius, padY);
  ctx.arcTo(padX + pillW, padY, padX + pillW, padY + radius, radius);
  ctx.lineTo(padX + pillW, padY + pillH - radius);
  ctx.arcTo(padX + pillW, padY + pillH, padX + pillW - radius, padY + pillH, radius);
  ctx.lineTo(padX + radius, padY + pillH);
  ctx.arcTo(padX, padY + pillH, padX, padY + pillH - radius, radius);
  ctx.lineTo(padX, padY + radius);
  ctx.arcTo(padX, padY, padX + radius, padY, radius);
  ctx.closePath();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.98)';
  ctx.stroke();

  const numText = valueCm.toFixed(1);
  const unitText = 'cm';
  const numFont =
    '600 46px -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", sans-serif';
  const unitFont =
    '500 34px -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", sans-serif';

  ctx.textBaseline = 'middle';
  ctx.font = numFont;
  const numW = ctx.measureText(numText).width;
  ctx.font = unitFont;
  const unitW = ctx.measureText(unitText).width;
  const gap = 4;
  const startX = (w - (numW + gap + unitW)) / 2;

  ctx.textAlign = 'left';
  ctx.font = numFont;
  ctx.fillStyle = '#1d1d1f';
  ctx.fillText(numText, startX, h / 2 + 1);

  ctx.font = unitFont;
  ctx.fillStyle = 'rgba(29, 29, 31, 0.72)';
  ctx.fillText(unitText, startX + numW + gap, h / 2 + 4);
}

/**
 * 逐顶点在 baseNode 局部坐标系下计算台灯默认态的固定紧凑包围盒（不受开关灯影响）
 */
function computeFixedTightBounds(
  lampScene: THREE.Object3D,
  baseNode: THREE.Object3D | null
): { min: [number, number, number]; max: [number, number, number] } {
  const shadePivot = lampScene.getObjectByName('Lamp_ShadePivot');
  const prevShadeZ = shadePivot ? shadePivot.rotation.z : 0;
  if (shadePivot) {
    shadePivot.rotation.z = 0;
  }

  lampScene.updateMatrixWorld(true);
  const refObj = baseNode ?? lampScene;
  const invRef = new THREE.Matrix4().copy(refObj.matrixWorld).invert();
  const toRefMatrix = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const box = new THREE.Box3();

  lampScene.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    const pos = mesh.geometry?.getAttribute('position');
    if (!pos) return;

    toRefMatrix.multiplyMatrices(invRef, mesh.matrixWorld);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(toRefMatrix);
      box.expandByPoint(v);
    }
  });

  if (shadePivot) {
    shadePivot.rotation.z = prevShadeZ;
    lampScene.updateMatrixWorld(true);
  }

  if (box.isEmpty()) {
    return { min: [-0.08, 0, -0.08], max: [0.08, 0.34, 0.08] };
  }

  return {
    min: [box.min.x, box.min.y, box.min.z],
    max: [box.max.x, box.max.y, box.max.z],
  };
}

interface DimensionPillSpriteProps {
  position: [number, number, number];
  valueCm: number;
  active: boolean;
  liveScaleRef?: MutableRefObject<number>;
}

/**
 * 固定物体尺寸标注胶囊：
 * - 带平滑放大弹出 / 缩小消失弹性动效；
 * - 开启 depthTest={true}，自然被前方 3D 模型遮挡；
 * - 尺寸数值与视觉大小均保持恒定，不随模型缩放变化。
 */
function DimensionPillSprite({
  position,
  valueCm,
  active,
  liveScaleRef,
}: DimensionPillSpriteProps) {
  const invalidate = useThree((s) => s.invalidate);
  const spriteRef = useRef<THREE.Sprite>(null);
  const animScaleRef = useRef(active ? 1 : 0);
  const animVelRef = useRef(0);
  const lastAppliedRef = useRef<{
    active: boolean;
    animScale: number;
    liveScale: number;
  }>({
    active: false,
    animScale: -1,
    liveScale: -1,
  });

  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 360;
    c.height = 128;
    drawDimensionPillCanvas(c, valueCm);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  }, [valueCm]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useEffect(() => {
    invalidate();
  }, [active, invalidate, position, texture, valueCm]);

  useFrame((_, delta) => {
    const sprite = spriteRef.current;
    if (!sprite) return;

    const target = active ? 1 : 0;
    const liveScale = Math.max(liveScaleRef?.current ?? 1, 0.25);
    const isSpringSettled =
      Math.abs(target - animScaleRef.current) < 1e-3 &&
      Math.abs(animVelRef.current) < 1e-3;

    if (
      isSpringSettled &&
      lastAppliedRef.current.active === active &&
      Math.abs(lastAppliedRef.current.animScale - target) < 1e-5 &&
      Math.abs(lastAppliedRef.current.liveScale - liveScale) < 1e-5
    ) {
      return;
    }

    if (
      !active &&
      animScaleRef.current <= 0.001 &&
      Math.abs(animVelRef.current) <= 0.001
    ) {
      animScaleRef.current = 0;
      animVelRef.current = 0;
      if (sprite.visible) {
        sprite.visible = false;
        invalidate();
      }
      lastAppliedRef.current.active = false;
      lastAppliedRef.current.animScale = 0;
      lastAppliedRef.current.liveScale = liveScale;
      return;
    }

    let settled = false;
    if (isSpringSettled) {
      animScaleRef.current = target;
      animVelRef.current = 0;
      settled = true;
    } else {
      const dt = Math.min(delta, 0.05);
      // 阻尼弹簧：出现时带轻微弹性放大，消失时干脆缩小
      const stiffness = active ? 240 : 280;
      const damping = active ? 17 : 26;
      const force = (target - animScaleRef.current) * stiffness;
      animVelRef.current = (animVelRef.current + force * dt) * Math.exp(-damping * dt);
      animScaleRef.current = Math.max(0, animScaleRef.current + animVelRef.current * dt);

      if (Math.abs(target - animScaleRef.current) < 1e-3 && Math.abs(animVelRef.current) < 1e-3) {
        animScaleRef.current = target;
        animVelRef.current = 0;
        settled = true;
      }
    }

    if (!settled) {
      invalidate();
    }

    const s = animScaleRef.current;
    sprite.visible = s > 0.01;
    if (!sprite.visible) {
      lastAppliedRef.current.active = active;
      lastAppliedRef.current.animScale = s;
      lastAppliedRef.current.liveScale = liveScale;
      return;
    }

    const invParentScale = 1 / liveScale;
    sprite.scale.set(0.094 * s * invParentScale, 0.0335 * s * invParentScale, 1);
    lastAppliedRef.current.active = active;
    lastAppliedRef.current.animScale = s;
    lastAppliedRef.current.liveScale = liveScale;
  });

  return (
    <sprite ref={spriteRef} position={position} visible={false} renderOrder={15}>
      <spriteMaterial
        map={texture}
        transparent
        depthTest
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  );
}

interface EdgeDef {
  midpoint: [number, number, number];
  length: number;
  quaternion: THREE.Quaternion;
}

/**
 * 3D 模型固定纯白立体包围边框 + 弹簧动效缩放圆球把手 + 固定尺寸标注胶囊
 * - 外框与尺寸数值永久固定于模型真实物理尺寸，不随开关灯或缩放而改变；
 * - 缩放模型时，白色描边线宽、圆球大小与标注胶囊视觉尺寸均保持恒定；
 * - 按住角点缩放把手时放大并轻微弹跳，切换至桌面试摆时圆球平滑缩小消失；
 * - 尺寸标注带放大/缩小显隐动效，并开启 depthTest 使其自然被台灯模型遮挡。
 */
export function LampBoundsOverlay({
  lampScene,
  baseNode,
  showBounds,
  showDimensions,
  canScale,
  baseScale,
  gestureRef,
  liveScaleRef,
  isScalingBoundsRef,
}: LampBoundsOverlayProps) {
  const { camera, gl, invalidate } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const edgeMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const cornerMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const edgeAnimRef = useRef<{ s: number; v: number }>({ s: showBounds ? 1 : 0, v: 0 });
  const cornerAnimRef = useRef<Array<{ s: number; v: number }>>(
    Array.from({ length: 8 }, () => ({ s: 0, v: 0 }))
  );

  const [hoveredHandle, setHoveredHandle] = useState<number | null>(null);
  const [pressedHandle, setPressedHandle] = useState<number | null>(null);
  const [isDraggingScale, setIsDraggingScale] = useState(false);

  // 共享棱线与角点几何体/材质，避免 40 份重复 GPU 资源分配
  const sharedResources = useMemo(() => {
    const edgeGeom = new THREE.CylinderGeometry(0.0018, 0.0018, 1, 8);
    const edgeHitGeom = new THREE.CylinderGeometry(0.015, 0.015, 1, 6);
    const cornerGeom = new THREE.SphereGeometry(0.0078, 16, 16);
    const cornerHitGeom = new THREE.SphereGeometry(0.028, 10, 10);
    const edgeMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.9,
      toneMapped: false,
      depthWrite: false,
    });
    const cornerMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      toneMapped: false,
    });
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    return { edgeGeom, edgeHitGeom, cornerGeom, cornerHitGeom, edgeMat, cornerMat, hitMat };
  }, []);

  useEffect(() => {
    sharedResources.edgeMat.opacity = isDraggingScale ? 0.98 : 0.9;
  }, [isDraggingScale, sharedResources]);

  useEffect(() => {
    return () => {
      sharedResources.edgeGeom.dispose();
      sharedResources.edgeHitGeom.dispose();
      sharedResources.cornerGeom.dispose();
      sharedResources.cornerHitGeom.dispose();
      sharedResources.edgeMat.dispose();
      sharedResources.cornerMat.dispose();
      sharedResources.hitMat.dispose();
    };
  }, [sharedResources]);

  const dragStateRef = useRef<{
    active: boolean;
    centerScreenX: number;
    centerScreenY: number;
    startDist: number;
    startTargetScale: number;
  }>({
    active: false,
    centerScreenX: 0,
    centerScreenY: 0,
    startDist: 100,
    startTargetScale: 1,
  });

  const tempCenterWorldRef = useRef(new THREE.Vector3());

  // 仅在加载时计算一次固定的紧凑物理包围盒（绝不因开灯/关灯而变化）
  const fixedBounds = useMemo(
    () => computeFixedTightBounds(lampScene, baseNode),
    [baseNode, lampScene]
  );

  // 切入桌面试摆（canScale=false）时立即结束拖拽交互
  useEffect(() => {
    if (!canScale && dragStateRef.current.active) {
      dragStateRef.current.active = false;
      setIsDraggingScale(false);
      setHoveredHandle(null);
      setPressedHandle(null);
      if (isScalingBoundsRef) {
        isScalingBoundsRef.current = false;
      }
    }
  }, [canScale, isScalingBoundsRef]);

  const geometryData = useMemo(() => {
    const minX = fixedBounds.min[0] - TIGHT_EPSILON;
    const minY = fixedBounds.min[1];
    const minZ = fixedBounds.min[2] - TIGHT_EPSILON;
    const maxX = fixedBounds.max[0] + TIGHT_EPSILON;
    const maxY = fixedBounds.max[1] + TIGHT_EPSILON;
    const maxZ = fixedBounds.max[2] + TIGHT_EPSILON;

    // 固定真实物体物理尺寸（不随缩放变动）
    const widthCm = Math.max(fixedBounds.max[0] - fixedBounds.min[0], 0.01) * baseScale * 100;
    const heightCm = Math.max(fixedBounds.max[1] - fixedBounds.min[1], 0.01) * baseScale * 100;
    const depthCm = Math.max(fixedBounds.max[2] - fixedBounds.min[2], 0.01) * baseScale * 100;

    const corners: Array<[number, number, number]> = [
      [minX, minY, minZ],
      [maxX, minY, minZ],
      [maxX, minY, maxZ],
      [minX, minY, maxZ],
      [minX, maxY, minZ],
      [maxX, maxY, minZ],
      [maxX, maxY, maxZ],
      [minX, maxY, maxZ],
    ];

    const edgeDefs: Array<[number, number]> = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ];

    const upAxis = new THREE.Vector3(0, 1, 0);
    const edges: EdgeDef[] = edgeDefs.map(([aIdx, bIdx]) => {
      const a = new THREE.Vector3(...corners[aIdx]);
      const b = new THREE.Vector3(...corners[bIdx]);
      const dir = new THREE.Vector3().subVectors(b, a);
      const length = dir.length();
      const quat = new THREE.Quaternion().setFromUnitVectors(upAxis, dir.clone().normalize());
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      return {
        midpoint: [mid.x, mid.y, mid.z],
        length,
        quaternion: quat,
      };
    });

    const centerLocal = new THREE.Vector3(
      (minX + maxX) * 0.5,
      (minY + maxY) * 0.5,
      (minZ + maxZ) * 0.5
    );

    const widthLabelPos: [number, number, number] = [(minX + maxX) * 0.5, maxY, maxZ];
    const depthLabelPos: [number, number, number] = [maxX, maxY, (minZ + maxZ) * 0.5];
    const heightLabelPos: [number, number, number] = [maxX, (minY + maxY) * 0.5, maxZ];

    return {
      corners,
      edges,
      centerLocal,
      widthCm,
      heightCm,
      depthCm,
      widthLabelPos,
      depthLabelPos,
      heightLabelPos,
    };
  }, [baseScale, fixedBounds]);

  const lastAppliedOverlayRef = useRef<{
    showBounds: boolean;
    canScale: boolean;
    hoveredHandle: number | null;
    pressedHandle: number | null;
    isDraggingScale: boolean;
    liveScale: number;
    rotationY: number;
    geometryData: typeof geometryData | null;
    settled: boolean;
  }>({
    showBounds: false,
    canScale: false,
    hoveredHandle: null,
    pressedHandle: null,
    isDraggingScale: false,
    liveScale: -1,
    rotationY: Number.NaN,
    geometryData: null,
    settled: false,
  });

  // 驱动白色描边弹性展开/收起动效 + 恒定粗细 + 8 个角点圆球弹簧动效
  useFrame((_, delta) => {
    const handlesActive = showBounds && canScale;
    const edgeState = edgeAnimRef.current;
    const liveScale = Math.max(liveScaleRef?.current ?? 1, 0.25);
    const rotationY = baseNode ? baseNode.rotation.y : 0;

    if (!showBounds) {
      let anyActive = edgeState.s > 0.008 || Math.abs(edgeState.v) > 0.001;
      if (!anyActive) {
        for (let i = 0; i < 8; i++) {
          const st = cornerAnimRef.current[i];
          if (st.s > 0.015 || Math.abs(st.v) > 0.001) {
            anyActive = true;
            break;
          }
        }
      }
      if (!anyActive) {
        lastAppliedOverlayRef.current.settled = false;
        return;
      }
    } else {
      const last = lastAppliedOverlayRef.current;
      if (
        last.settled &&
        last.showBounds === showBounds &&
        last.canScale === canScale &&
        last.hoveredHandle === hoveredHandle &&
        last.pressedHandle === pressedHandle &&
        last.isDraggingScale === isDraggingScale &&
        last.geometryData === geometryData &&
        Math.abs(last.liveScale - liveScale) < 1e-5 &&
        Math.abs(last.rotationY - rotationY) < 1e-5
      ) {
        return;
      }
    }

    const dt = Math.min(delta, 0.05);

    if (groupRef.current && baseNode) {
      groupRef.current.rotation.y = rotationY;
    }

    const invScale = 1 / liveScale;

    // 1. 12 条白色立体棱线的平滑展开/收起动效（沿棱线中点向两端顺滑延展并伴随透明度渐显，线宽视觉恒定）
    let allSettled = true;
    const edgeTarget = showBounds ? 1 : 0;
    if (Math.abs(edgeTarget - edgeState.s) < 1e-3 && Math.abs(edgeState.v) < 1e-3) {
      edgeState.s = edgeTarget;
      edgeState.v = 0;
    } else {
      const stiffness = showBounds ? 230 : 280;
      const damping = showBounds ? 20 : 26;
      const force = (edgeTarget - edgeState.s) * stiffness;
      edgeState.v = (edgeState.v + force * dt) * Math.exp(-damping * dt);
      edgeState.s = Math.max(0, edgeState.s + edgeState.v * dt);
      if (Math.abs(edgeTarget - edgeState.s) < 1e-3 && Math.abs(edgeState.v) < 1e-3) {
        edgeState.s = edgeTarget;
        edgeState.v = 0;
      } else {
        allSettled = false;
      }
    }

    const edgeProgress = Math.min(edgeState.s, 1.04);
    const edgesVisible = edgeState.s > 0.008;
    const baseEdgeOpacity = isDraggingScale ? 0.98 : 0.9;
    sharedResources.edgeMat.opacity = baseEdgeOpacity * Math.min(1, edgeState.s * 1.2);
    const thicknessFactor = 0.65 + 0.35 * Math.min(1, edgeState.s);

    for (let i = 0; i < geometryData.edges.length; i++) {
      const edgeMesh = edgeMeshRefs.current[i];
      if (edgeMesh) {
        edgeMesh.visible = edgesVisible;
        if (edgesVisible) {
          edgeMesh.scale.set(
            invScale * thicknessFactor,
            geometryData.edges[i].length * edgeProgress,
            invScale * thicknessFactor
          );
        }
      }
    }

    // 2. 8 个缩放把手圆球的弹簧动画：按压放大弹跳、悬停轻放、切入桌面试摆缩小至 0 消失
    for (let i = 0; i < 8; i++) {
      const state = cornerAnimRef.current[i];
      let target = 0;
      if (handlesActive) {
        if (pressedHandle === i || (isDraggingScale && pressedHandle === null)) {
          target = 1.48;
        } else if (hoveredHandle === i) {
          target = 1.22;
        } else {
          target = 1.0;
        }
      }

      if (Math.abs(target - state.s) < 1e-3 && Math.abs(state.v) < 1e-3) {
        state.s = target;
        state.v = 0;
      } else {
        const stiffness = handlesActive ? 300 : 260;
        const damping = handlesActive ? 15 : 24;
        const force = (target - state.s) * stiffness;
        state.v = (state.v + force * dt) * Math.exp(-damping * dt);
        state.s = Math.max(0, state.s + state.v * dt);
        if (Math.abs(target - state.s) < 1e-3 && Math.abs(state.v) < 1e-3) {
          state.s = target;
          state.v = 0;
        } else {
          allSettled = false;
        }
      }

      const mesh = cornerMeshRefs.current[i];
      if (mesh) {
        mesh.visible = state.s > 0.015;
        if (mesh.visible) {
          mesh.scale.setScalar(state.s * invScale);
        }
      }
    }

    const last = lastAppliedOverlayRef.current;
    last.showBounds = showBounds;
    last.canScale = canScale;
    last.hoveredHandle = hoveredHandle;
    last.pressedHandle = pressedHandle;
    last.isDraggingScale = isDraggingScale;
    last.liveScale = liveScale;
    last.rotationY = rotationY;
    last.geometryData = geometryData;
    last.settled = allSettled;

    if (!allSettled) {
      invalidate();
    }
  });

  useEffect(() => {
    lastAppliedOverlayRef.current.settled = false;
    invalidate();
  }, [
    showBounds,
    showDimensions,
    canScale,
    hoveredHandle,
    pressedHandle,
    isDraggingScale,
    baseScale,
    geometryData,
    invalidate,
  ]);

  useEffect(() => {
    const dom = gl.domElement;
    if (!canScale) {
      dom.style.cursor = '';
      return undefined;
    }
    if (isDraggingScale || (hoveredHandle !== null && showBounds)) {
      dom.style.cursor = 'nwse-resize';
      return () => {
        dom.style.cursor = '';
      };
    }
    return undefined;
  }, [canScale, gl.domElement, hoveredHandle, isDraggingScale, showBounds]);

  useEffect(() => {
    const handleWindowPointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.active || !gestureRef || !canScale) return;
      const dx = e.clientX - dragStateRef.current.centerScreenX;
      const dy = e.clientY - dragStateRef.current.centerScreenY;
      const curDist = Math.max(Math.hypot(dx, dy), 16);
      const ratio = curDist / dragStateRef.current.startDist;
      const nextScale = THREE.MathUtils.clamp(
        dragStateRef.current.startTargetScale * ratio,
        MIN_SCALE,
        MAX_SCALE
      );
      gestureRef.current.targetScale = nextScale;
      invalidate();
    };

    const handleWindowPointerUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      setIsDraggingScale(false);
      setPressedHandle(null);
      if (isScalingBoundsRef) {
        isScalingBoundsRef.current = false;
      }
      invalidate();
    };

    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerup', handleWindowPointerUp);
    window.addEventListener('pointercancel', handleWindowPointerUp);
    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerUp);
      if (isScalingBoundsRef) {
        isScalingBoundsRef.current = false;
      }
    };
  }, [canScale, gestureRef, invalidate, isScalingBoundsRef]);

  const handleStartScaleDrag = (e: ThreeEvent<PointerEvent>, cornerIdx: number | null) => {
    if (!canScale || !showBounds || !gestureRef || !groupRef.current) return;
    e.stopPropagation();

    const rect = gl.domElement.getBoundingClientRect();
    tempCenterWorldRef.current.copy(geometryData.centerLocal);
    groupRef.current.localToWorld(tempCenterWorldRef.current);
    tempCenterWorldRef.current.project(camera);

    const centerScreenX = rect.left + (tempCenterWorldRef.current.x * 0.5 + 0.5) * rect.width;
    const centerScreenY = rect.top + (-tempCenterWorldRef.current.y * 0.5 + 0.5) * rect.height;
    const startDist = Math.max(
      Math.hypot(e.clientX - centerScreenX, e.clientY - centerScreenY),
      28
    );

    dragStateRef.current = {
      active: true,
      centerScreenX,
      centerScreenY,
      startDist,
      startTargetScale: gestureRef.current.targetScale,
    };
    if (isScalingBoundsRef) {
      isScalingBoundsRef.current = true;
    }
    setPressedHandle(cornerIdx);
    setIsDraggingScale(true);
  };

  const effectiveShowDimensions = showBounds && showDimensions;

  return (
    <group ref={groupRef}>
      {/* 纯白立体描边棱线（常驻挂载并默认隐藏，开启/关闭时播放平滑延展与渐显收起动效，共享几何体与材质） */}
      {geometryData.edges.map((edge, idx) => (
        <group key={`edge-${idx}`} position={edge.midpoint} quaternion={edge.quaternion}>
          <mesh
            ref={(el) => {
              edgeMeshRefs.current[idx] = el;
            }}
            geometry={sharedResources.edgeGeom}
            material={sharedResources.edgeMat}
            visible={false}
            scale={[1, edge.length, 1]}
            renderOrder={12}
          />
          {showBounds && canScale && (
            <mesh
              geometry={sharedResources.edgeHitGeom}
              material={sharedResources.hitMat}
              scale={[1, edge.length, 1]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredHandle(100 + idx);
              }}
              onPointerOut={() =>
                setHoveredHandle((prev) => (prev === 100 + idx ? null : prev))
              }
              onPointerDown={(e) => handleStartScaleDrag(e, null)}
            />
          )}
        </group>
      ))}

      {/* 8 个纯白圆球缩放把手（共享几何体与材质，常驻渲染以支持切入桌面试摆时平滑缩小消失） */}
      {geometryData.corners.map((corner, idx) => (
        <group key={`corner-${idx}`} position={corner}>
          <mesh
            ref={(el) => {
              cornerMeshRefs.current[idx] = el;
            }}
            geometry={sharedResources.cornerGeom}
            material={sharedResources.cornerMat}
            visible={false}
            renderOrder={14}
          />
          {showBounds && canScale && (
            <mesh
              geometry={sharedResources.cornerHitGeom}
              material={sharedResources.hitMat}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredHandle(idx);
              }}
              onPointerOut={() => setHoveredHandle((prev) => (prev === idx ? null : prev))}
              onPointerDown={(e) => handleStartScaleDrag(e, idx)}
            />
          )}
        </group>
      ))}

      {/* 3 个固定数值、无阴影、带弹性缩放动效且可被模型遮挡的尺寸标注胶囊（仅在外框开启时显示） */}
      <DimensionPillSprite
        position={geometryData.widthLabelPos}
        valueCm={geometryData.widthCm}
        active={effectiveShowDimensions}
        liveScaleRef={liveScaleRef}
      />
      <DimensionPillSprite
        position={geometryData.depthLabelPos}
        valueCm={geometryData.depthCm}
        active={effectiveShowDimensions}
        liveScaleRef={liveScaleRef}
      />
      <DimensionPillSprite
        position={geometryData.heightLabelPos}
        valueCm={geometryData.heightCm}
        active={effectiveShowDimensions}
        liveScaleRef={liveScaleRef}
      />
    </group>
  );
}
