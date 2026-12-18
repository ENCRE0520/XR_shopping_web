import { type MutableRefObject, type RefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { LampPlacementMode } from '../config/stageConfig';

interface DepthOfFieldBackgroundPassProps {
  enabled: boolean;
  negativeVD?: boolean;
  placementMode: LampPlacementMode;
  roomGroupRef: RefObject<THREE.Group>;
  lampGroupRef: RefObject<THREE.Group>;
  bgDirtyRef?: MutableRefObject<boolean>;
}

const FULLSCREEN_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * 4-tap 双线性盒式降采样着色器（在 1.0x -> 0.5x 与 0.5x -> 0.25x 阶段先做抗锯齿滤波，消除直接跨分辨率采样产生的块状闪烁）
 */
const DOWNSAMPLE_FRAGMENT = /* glsl */ `
  uniform sampler2D tInput;
  uniform vec2 uTexelSize;
  varying vec2 vUv;

  void main() {
    vec2 o = uTexelSize * 0.5;
    vec4 c0 = texture2D(tInput, clamp(vUv + vec2(-o.x, -o.y), vec2(0.001), vec2(0.999)));
    vec4 c1 = texture2D(tInput, clamp(vUv + vec2( o.x, -o.y), vec2(0.001), vec2(0.999)));
    vec4 c2 = texture2D(tInput, clamp(vUv + vec2(-o.x,  o.y), vec2(0.001), vec2(0.999)));
    vec4 c3 = texture2D(tInput, clamp(vUv + vec2( o.x,  o.y), vec2(0.001), vec2(0.999)));
    gl_FragColor = (c0 + c1 + c2 + c3) * 0.25;
  }
`;

/**
 * 轻量 9-tap 高斯分离模糊着色器（配合前置降采样做平滑柔焦）
 */
const SEPARABLE_BLUR_FRAGMENT = /* glsl */ `
  uniform sampler2D tInput;
  uniform vec2 uDirection;
  uniform vec2 uTexelSize;
  uniform float uSpread;
  varying vec2 vUv;

  void main() {
    vec2 stepUv = uDirection * uTexelSize * uSpread;

    vec4 sum = texture2D(tInput, vUv) * 0.227027;

    sum += texture2D(tInput, clamp(vUv + stepUv * 1.0, vec2(0.001), vec2(0.999))) * 0.1945946;
    sum += texture2D(tInput, clamp(vUv - stepUv * 1.0, vec2(0.001), vec2(0.999))) * 0.1945946;

    sum += texture2D(tInput, clamp(vUv + stepUv * 2.0, vec2(0.001), vec2(0.999))) * 0.1216216;
    sum += texture2D(tInput, clamp(vUv - stepUv * 2.0, vec2(0.001), vec2(0.999))) * 0.1216216;

    sum += texture2D(tInput, clamp(vUv + stepUv * 3.0, vec2(0.001), vec2(0.999))) * 0.054054;
    sum += texture2D(tInput, clamp(vUv - stepUv * 3.0, vec2(0.001), vec2(0.999))) * 0.054054;

    sum += texture2D(tInput, clamp(vUv + stepUv * 4.0, vec2(0.001), vec2(0.999))) * 0.016216;
    sum += texture2D(tInput, clamp(vUv - stepUv * 4.0, vec2(0.001), vec2(0.999))) * 0.016216;

    gl_FragColor = sum;
  }
`;

/**
 * 自然渐进的光学景深合成着色器：
 * - 仅对焦点后方的远景做平滑渐进虚化，焦点平面与前景保持 100% 锐利（uMinBlur = 0.0）；
 * - 使用 0.5x 与 0.25x 两级预滤波模糊纹理，避免跨分辨率欠采样与边缘重影。
 */
const DOF_COMPOSITE_FRAGMENT = /* glsl */ `
  #include <packing>
  uniform sampler2D tSharp;
  uniform sampler2D tBlurLight;
  uniform sampler2D tBlurMedium;
  uniform sampler2D tDepth;
  uniform float uNear;
  uniform float uFar;
  uniform float uFocusDist;
  uniform float uFocusRange;
  uniform float uMinBlur;
  uniform float uDofAmount;
  varying vec2 vUv;

  float getLinearDepth(vec2 uv) {
    float fragCoordZ = texture2D(tDepth, uv).x;
    float viewZ = perspectiveDepthToViewZ(fragCoordZ, uNear, uFar);
    return -viewZ;
  }

  void main() {
    vec4 sharp = texture2D(tSharp, vUv);
    vec4 blurLight = texture2D(tBlurLight, vUv);
    vec4 blurMedium = texture2D(tBlurMedium, vUv);

    float linearDepth = getLinearDepth(vUv);
    float behindFocus = max(linearDepth - uFocusDist, 0.0);
    float depthFactor = smoothstep(0.35, uFocusRange, behindFocus);
    float coc = clamp(mix(uMinBlur, 1.0, depthFactor) * uDofAmount, 0.0, 1.0);

    vec4 stage1 = mix(sharp, blurLight, smoothstep(0.0, 0.52, coc));
    vec4 finalColor = mix(stage1, blurMedium, smoothstep(0.38, 1.0, coc));

    gl_FragColor = finalColor;
    #include <colorspace_fragment>
  }
`;

const DEFAULT_SUBTLE_DOF = 0.0;
const PREVIEW_3D_DOF = 0.85;

/**
 * 摄像头光学景深后处理通道（仅在打开 3D 商品预览时作用于背景客厅，保持前景 3D 台灯与 UI 完全锐利）
 * - 默认背景浏览态（enabled = false）：直通原生 MSAA 主缓冲渲染，确保零模糊与最佳抗锯齿清晰度；
 * - 打开 3D 模型后：启用 4x MSAA 离屏缓冲 + 0.5x/0.25x 预滤波渐进景深虚化。
 */
/**
 * 负向 3D 失真模式的前景粗锯齿合成着色器（无抗锯齿 + 最近邻采样 + 桌面模式实时深度裁切穿模）
 */
const LAMP_LOWRES_COMPOSITE_FRAGMENT = /* glsl */ `
  #include <packing>
  uniform sampler2D tLamp;
  uniform sampler2D tLampDepth;
  uniform sampler2D tRoomDepth;
  uniform float uNear;
  uniform float uFar;
  uniform float uOccludeByRoomDepth;
  varying vec2 vUv;

  float getLinearDepthFromTex(sampler2D depthTex, vec2 uv) {
    float fragCoordZ = texture2D(depthTex, uv).x;
    float viewZ = perspectiveDepthToViewZ(fragCoordZ, uNear, uFar);
    return -viewZ;
  }

  void main() {
    vec4 texel = texture2D(tLamp, vUv);
    if (texel.a < 0.25) discard;
    if (uOccludeByRoomDepth > 0.5) {
      float lampDist = getLinearDepthFromTex(tLampDepth, vUv);
      float roomDist = getLinearDepthFromTex(tRoomDepth, vUv);
      if (lampDist > roomDist + 0.001) discard;
    }
    gl_FragColor = vec4(texel.rgb, texel.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function DepthOfFieldBackgroundPass({
  enabled,
  negativeVD = false,
  placementMode,
  roomGroupRef,
  lampGroupRef,
  bgDirtyRef,
}: DepthOfFieldBackgroundPassProps) {
  const { gl, scene, camera, size, invalidate } = useThree();
  const dofAmountRef = useRef(enabled ? PREVIEW_3D_DOF : DEFAULT_SUBTLE_DOF);
  const modeBlendRef = useRef(placementMode === 'tabletop' ? 1 : 0);
  const bgCacheRef = useRef({
    dirty: true,
    camPos: new THREE.Vector3(NaN, NaN, NaN),
    camQuat: new THREE.Quaternion(NaN, NaN, NaN, NaN),
    fov: -1,
    roomChildCount: -1,
    motionFrame: 0,
    needsSettleBlur: false,
  });

  const postResources = useMemo(() => {
    const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeom = new THREE.PlaneGeometry(2, 2);

    const downsampleMat = new THREE.ShaderMaterial({
      toneMapped: false,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tInput: { value: null as THREE.Texture | null },
        uTexelSize: { value: new THREE.Vector2(1, 1) },
      },
      vertexShader: FULLSCREEN_VERTEX,
      fragmentShader: DOWNSAMPLE_FRAGMENT,
    });
    const downsampleScene = new THREE.Scene();
    const downsampleQuad = new THREE.Mesh(quadGeom, downsampleMat);
    downsampleQuad.frustumCulled = false;
    downsampleScene.add(downsampleQuad);

    const blurMat = new THREE.ShaderMaterial({
      toneMapped: false,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tInput: { value: null as THREE.Texture | null },
        uDirection: { value: new THREE.Vector2(1, 0) },
        uTexelSize: { value: new THREE.Vector2(1, 1) },
        uSpread: { value: 1.0 },
      },
      vertexShader: FULLSCREEN_VERTEX,
      fragmentShader: SEPARABLE_BLUR_FRAGMENT,
    });
    const blurScene = new THREE.Scene();
    const blurQuad = new THREE.Mesh(quadGeom, blurMat);
    blurQuad.frustumCulled = false;
    blurScene.add(blurQuad);

    const compositeMat = new THREE.ShaderMaterial({
      toneMapped: false,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tSharp: { value: null as THREE.Texture | null },
        tBlurLight: { value: null as THREE.Texture | null },
        tBlurMedium: { value: null as THREE.Texture | null },
        tDepth: { value: null as THREE.DepthTexture | null },
        uNear: { value: 0.2 },
        uFar: { value: 35.0 },
        uFocusDist: { value: 2.2 },
        uFocusRange: { value: 4.6 },
        uMinBlur: { value: 0.0 },
        uDofAmount: { value: DEFAULT_SUBTLE_DOF },
      },
      vertexShader: FULLSCREEN_VERTEX,
      fragmentShader: DOF_COMPOSITE_FRAGMENT,
    });
    const compositeScene = new THREE.Scene();
    const compositeQuad = new THREE.Mesh(quadGeom, compositeMat);
    compositeQuad.frustumCulled = false;
    compositeScene.add(compositeQuad);

    const lampCompositeMat = new THREE.ShaderMaterial({
      toneMapped: true,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tLamp: { value: null as THREE.Texture | null },
        tLampDepth: { value: null as THREE.DepthTexture | null },
        tRoomDepth: { value: null as THREE.DepthTexture | null },
        uNear: { value: 0.2 },
        uFar: { value: 35.0 },
        uOccludeByRoomDepth: { value: 0.0 },
      },
      vertexShader: FULLSCREEN_VERTEX,
      fragmentShader: LAMP_LOWRES_COMPOSITE_FRAGMENT,
    });
    const lampCompositeScene = new THREE.Scene();
    const lampCompositeQuad = new THREE.Mesh(quadGeom, lampCompositeMat);
    lampCompositeQuad.frustumCulled = false;
    lampCompositeScene.add(lampCompositeQuad);

    const tempClearColor = new THREE.Color();

    return {
      postCamera,
      quadGeom,
      downsampleMat,
      downsampleScene,
      blurMat,
      blurScene,
      compositeMat,
      compositeScene,
      lampCompositeMat,
      lampCompositeScene,
      tempClearColor,
    };
  }, []);

  const targetsRef = useRef<{
    roomRT: THREE.WebGLRenderTarget;
    halfA: THREE.WebGLRenderTarget;
    halfLight: THREE.WebGLRenderTarget;
    quarterA: THREE.WebGLRenderTarget;
    quarterMedium: THREE.WebGLRenderTarget;
    lampLowResRT: THREE.WebGLRenderTarget;
  } | null>(null);

  useEffect(() => {
    const dpr = gl.getPixelRatio();
    const w = Math.max(1, Math.floor(size.width * dpr));
    const h = Math.max(1, Math.floor(size.height * dpr));
    // 降采样柔焦金字塔无需超过 960px / 480px 宽度即可保持同等光学虚化质量，显著降低高分屏显存带宽
    const halfScale = Math.min(0.5, 960 / Math.max(w, 1));
    const hw = Math.max(1, Math.floor(w * halfScale));
    const hh = Math.max(1, Math.floor(h * halfScale));
    const qw = Math.max(1, Math.floor(hw * 0.5));
    const qh = Math.max(1, Math.floor(hh * 0.5));
    bgCacheRef.current.dirty = true;

    const prev = targetsRef.current;

    const depthTexture = new THREE.DepthTexture(w, h);
    depthTexture.type = THREE.UnsignedIntType;

    // 烘焙客厅为 SDR Unlit 场景，使用 8-bit UnsignedByteType 相比 HalfFloatType 显存与带宽直接减半且画质一致
    const rtOpts: THREE.RenderTargetOptions = {
      type: THREE.UnsignedByteType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: false,
    };

    const msaaSamples = gl.capabilities.isWebGL2
      ? Math.min(2, gl.capabilities.maxSamples || 0)
      : 0;

    const roomRT = new THREE.WebGLRenderTarget(w, h, {
      ...rtOpts,
      samples: msaaSamples,
      depthBuffer: true,
      depthTexture,
    });
    const halfA = new THREE.WebGLRenderTarget(hw, hh, rtOpts);
    const halfLight = new THREE.WebGLRenderTarget(hw, hh, rtOpts);
    const quarterA = new THREE.WebGLRenderTarget(qw, qh, rtOpts);
    const quarterMedium = new THREE.WebGLRenderTarget(qw, qh, rtOpts);
    // 负向失真前景离屏缓冲：按 ~0.54× CSS 像素渲染且关闭 MSAA 与双线性滤波，附带深度纹理实现桌面试摆真实穿模裁切
    const lw = Math.max(1, Math.floor(size.width * 0.54));
    const lh = Math.max(1, Math.floor(size.height * 0.54));
    const lampDepthTexture = new THREE.DepthTexture(lw, lh);
    lampDepthTexture.type = THREE.UnsignedIntType;
    const lampLowResRT = new THREE.WebGLRenderTarget(lw, lh, {
      type: THREE.HalfFloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
      depthTexture: lampDepthTexture,
      samples: 0,
    });

    targetsRef.current = { roomRT, halfA, halfLight, quarterA, quarterMedium, lampLowResRT };

    if (prev) {
      prev.roomRT.depthTexture?.dispose();
      prev.roomRT.dispose();
      prev.halfA.dispose();
      prev.halfLight.dispose();
      prev.quarterA.dispose();
      prev.quarterMedium.dispose();
      prev.lampLowResRT.depthTexture?.dispose();
      prev.lampLowResRT.dispose();
    }
    invalidate();
  }, [gl, invalidate, size.height, size.width]);

  // 空闲挂入时预编译景深后处理着色器，彻底消除首次点击「3D」时的主线程 GLSL 编译卡顿
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      gl.compile(postResources.downsampleScene, postResources.postCamera);
      gl.compile(postResources.blurScene, postResources.postCamera);
      gl.compile(postResources.compositeScene, postResources.postCamera);
      gl.compile(postResources.lampCompositeScene, postResources.postCamera);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [gl, postResources]);

  useEffect(() => {
    invalidate();
  }, [enabled, invalidate, negativeVD, placementMode]);

  useEffect(() => {
    return () => {
      const prev = targetsRef.current;
      if (prev) {
        prev.roomRT.depthTexture?.dispose();
        prev.roomRT.dispose();
        prev.halfA.dispose();
        prev.halfLight.dispose();
        prev.quarterA.dispose();
        prev.quarterMedium.dispose();
        prev.lampLowResRT.depthTexture?.dispose();
        prev.lampLowResRT.dispose();
        targetsRef.current = null;
      }
      postResources.quadGeom.dispose();
      postResources.downsampleMat.dispose();
      postResources.blurMat.dispose();
      postResources.compositeMat.dispose();
      postResources.lampCompositeMat.dispose();
    };
  }, [postResources]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-6.5 * dt);
    const modeAlpha = 1 - Math.exp(-4.5 * dt);
    const targetDof = enabled ? PREVIEW_3D_DOF : DEFAULT_SUBTLE_DOF;
    let dofMoving = false;
    if (Math.abs(dofAmountRef.current - targetDof) < 2e-3) {
      dofAmountRef.current = targetDof;
    } else {
      dofAmountRef.current = THREE.MathUtils.lerp(dofAmountRef.current, targetDof, alpha);
      if (Math.abs(dofAmountRef.current - targetDof) < 2e-3) {
        dofAmountRef.current = targetDof;
      } else {
        dofMoving = true;
      }
    }

    const targetModeBlend = placementMode === 'tabletop' ? 1 : 0;
    let modeMoving = false;
    if (Math.abs(modeBlendRef.current - targetModeBlend) < 1e-4) {
      modeBlendRef.current = targetModeBlend;
    } else {
      modeBlendRef.current = THREE.MathUtils.lerp(
        modeBlendRef.current,
        targetModeBlend,
        modeAlpha
      );
      if (Math.abs(modeBlendRef.current - targetModeBlend) < 1e-4) {
        modeBlendRef.current = targetModeBlend;
      } else {
        modeMoving = true;
      }
    }

    const targets = targetsRef.current;
    const roomGroup = roomGroupRef.current;
    const lampGroup = lampGroupRef.current;

    // 景深关闭且归零时，直通原生 MSAA 主帧缓冲渲染，保证背景 3D 客厅零模糊、零锯齿
    if (!targets || !roomGroup || (!enabled && dofAmountRef.current <= 1e-4)) {
      bgCacheRef.current.dirty = true;
      gl.setRenderTarget(null);
      gl.clear(true, true, true);
      gl.render(scene, camera);
      if (dofMoving || modeMoving) {
        invalidate();
      }
      return;
    }

    const { roomRT, halfA, halfLight, quarterA, quarterMedium, lampLowResRT } = targets;
    const {
      postCamera,
      downsampleMat,
      downsampleScene,
      blurMat,
      blurScene,
      compositeMat,
      compositeScene,
      lampCompositeMat,
      lampCompositeScene,
      tempClearColor,
    } = postResources;

    const runQuarterBlur = () => {
      downsampleMat.uniforms.tInput.value = halfLight.texture;
      downsampleMat.uniforms.uTexelSize.value.set(1 / halfLight.width, 1 / halfLight.height);
      gl.setRenderTarget(quarterMedium);
      gl.render(downsampleScene, postCamera);

      blurMat.uniforms.tInput.value = quarterMedium.texture;
      blurMat.uniforms.uTexelSize.value.set(1 / quarterA.width, 1 / quarterA.height);
      blurMat.uniforms.uDirection.value.set(1, 0);
      blurMat.uniforms.uSpread.value = 1.15;
      gl.setRenderTarget(quarterA);
      gl.render(blurScene, postCamera);

      blurMat.uniforms.tInput.value = quarterA.texture;
      blurMat.uniforms.uDirection.value.set(0, 1);
      blurMat.uniforms.uSpread.value = 1.15;
      gl.setRenderTarget(quarterMedium);
      gl.render(blurScene, postCamera);
    };

    const prevRoomVisible = roomGroup.visible;
    const prevLampVisible = lampGroup ? lampGroup.visible : true;
    const persp = camera as THREE.PerspectiveCamera;
    const cache = bgCacheRef.current;
    if (bgDirtyRef?.current) {
      bgDirtyRef.current = false;
      cache.dirty = true;
    }
    const camMoved =
      cache.dirty ||
      cache.roomChildCount !== roomGroup.children.length ||
      cache.camPos.distanceToSquared(camera.position) > 1e-8 ||
      1 - Math.abs(cache.camQuat.dot(camera.quaternion)) > 1e-8 ||
      Math.abs(cache.fov - (persp.fov ?? 22.9)) > 1e-4;

    if (camMoved) {
      const isFirstOrDirty = cache.dirty || cache.roomChildCount !== roomGroup.children.length;
      cache.dirty = false;
      cache.camPos.copy(camera.position);
      cache.camQuat.copy(camera.quaternion);
      cache.fov = persp.fov ?? 22.9;
      cache.roomChildCount = roomGroup.children.length;
      cache.motionFrame = (cache.motionFrame + 1) & 1;

      // Pass 1：使用 WebGL2 MSAA 渲染客厅背景与深度纹理
      roomGroup.visible = true;
      if (lampGroup) lampGroup.visible = false;
      gl.setRenderTarget(roomRT);
      gl.clear(true, true, true);
      gl.render(scene, camera);

      // Pass 2：先 4-tap 抗锯齿降采样到 0.5x，再执行平滑 9-tap 高斯柔焦（halfLight）
      downsampleMat.uniforms.tInput.value = roomRT.texture;
      downsampleMat.uniforms.uTexelSize.value.set(1 / roomRT.width, 1 / roomRT.height);
      gl.setRenderTarget(halfLight);
      gl.render(downsampleScene, postCamera);

      blurMat.uniforms.tInput.value = halfLight.texture;
      blurMat.uniforms.uTexelSize.value.set(1 / halfA.width, 1 / halfA.height);
      blurMat.uniforms.uDirection.value.set(1, 0);
      blurMat.uniforms.uSpread.value = 0.85;
      gl.setRenderTarget(halfA);
      gl.render(blurScene, postCamera);

      blurMat.uniforms.tInput.value = halfA.texture;
      blurMat.uniforms.uDirection.value.set(0, 1);
      blurMat.uniforms.uSpread.value = 0.85;
      gl.setRenderTarget(halfLight);
      gl.render(blurScene, postCamera);

      // Pass 3：4-tap 降采样至 0.25x 并执行远景高斯模糊（quarterMedium）
      if (isFirstOrDirty || cache.motionFrame === 0) {
        cache.needsSettleBlur = false;
        runQuarterBlur();
      } else {
        cache.needsSettleBlur = true;
      }
    } else if (cache.needsSettleBlur) {
      cache.needsSettleBlur = false;
      runQuarterBlur();
    }

    // Pass 4：基于相机真实深度平滑合成背景景深
    const tTable = modeBlendRef.current;
    compositeMat.uniforms.tSharp.value = roomRT.texture;
    compositeMat.uniforms.tBlurLight.value = halfLight.texture;
    compositeMat.uniforms.tBlurMedium.value = quarterMedium.texture;
    compositeMat.uniforms.tDepth.value = roomRT.depthTexture;
    compositeMat.uniforms.uNear.value = persp.near ?? 0.2;
    compositeMat.uniforms.uFar.value = persp.far ?? 35.0;
    compositeMat.uniforms.uFocusDist.value = THREE.MathUtils.lerp(2.2, 2.65, tTable);
    compositeMat.uniforms.uFocusRange.value = THREE.MathUtils.lerp(4.6, 3.8, tTable);
    compositeMat.uniforms.uMinBlur.value = 0.0;
    compositeMat.uniforms.uDofAmount.value = dofAmountRef.current;

    gl.setRenderTarget(null);
    gl.render(compositeScene, postCamera);

    // Pass 5：仅在台灯实际可见时清除深度缓冲并在前景叠加清晰锐利的 3D 台灯与桌面光影
    let hasVisibleLamp = false;
    if (lampGroup && prevLampVisible) {
      for (let i = 0; i < lampGroup.children.length; i++) {
        if (lampGroup.children[i].visible) {
          hasVisibleLamp = true;
          break;
        }
      }
    }

    if (hasVisibleLamp && lampGroup) {
      roomGroup.visible = false;
      lampGroup.visible = true;
      const prevAutoClear = gl.autoClear;
      gl.autoClear = false;
      if (negativeVD) {
        gl.getClearColor(tempClearColor);
        const prevClearAlpha = gl.getClearAlpha();
        gl.setRenderTarget(lampLowResRT);
        gl.setClearColor(0x000000, 0);
        gl.clear(true, true, true);
        gl.render(scene, camera);

        gl.setClearColor(tempClearColor, prevClearAlpha);
        gl.setRenderTarget(null);
        lampCompositeMat.uniforms.tLamp.value = lampLowResRT.texture;
        lampCompositeMat.uniforms.tLampDepth.value = lampLowResRT.depthTexture;
        lampCompositeMat.uniforms.tRoomDepth.value = roomRT.depthTexture;
        lampCompositeMat.uniforms.uNear.value = persp.near ?? 0.2;
        lampCompositeMat.uniforms.uFar.value = persp.far ?? 35.0;
        lampCompositeMat.uniforms.uOccludeByRoomDepth.value =
          placementMode === 'tabletop' ? 1.0 : 0.0;
        gl.render(lampCompositeScene, postCamera);
      } else {
        gl.clearDepth();
        gl.render(scene, camera);
      }
      gl.autoClear = prevAutoClear;
    }

    roomGroup.visible = prevRoomVisible;
    if (lampGroup) lampGroup.visible = prevLampVisible;

    if (dofMoving || modeMoving || cache.needsSettleBlur) {
      invalidate();
    }
  }, 1);

  return null;
}
