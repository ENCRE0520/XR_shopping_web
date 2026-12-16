import type * as THREE from 'three';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import type { GLTFLoader } from 'three-stdlib';

const BASIS_TRANSCODER_PATH = '/basis/';

let sharedKtx2Loader: KTX2Loader | null = null;
let supportDetectedFromRealGl = false;
let supportProbed = false;

interface ProbeExtensionsLike {
  extensions: {
    has: (name: string) => boolean;
    get: (name: string) => unknown;
  };
}

function getSharedKtx2Loader(): KTX2Loader {
  if (!sharedKtx2Loader) {
    sharedKtx2Loader = new KTX2Loader();
    sharedKtx2Loader.setTranscoderPath(BASIS_TRANSCODER_PATH);
  }
  return sharedKtx2Loader;
}

function detectSupportWithProbe(ktx2: KTX2Loader): void {
  if (supportProbed || supportDetectedFromRealGl) return;
  supportProbed = true;

  let canvas: HTMLCanvasElement | null = null;
  let probeGl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
  try {
    canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    probeGl =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ??
      canvas.getContext('webgl', { powerPreference: 'high-performance' });

    if (probeGl) {
      const extCache = new Map<string, unknown>();
      const getExt = (name: string): unknown => {
        if (!extCache.has(name)) {
          extCache.set(name, probeGl!.getExtension(name));
        }
        return extCache.get(name) ?? null;
      };
      const probeRenderer: ProbeExtensionsLike = {
        extensions: {
          has: (name: string) => getExt(name) !== null,
          get: (name: string) => {
            const ext = getExt(name);
            if (name === 'WEBGL_compressed_texture_astc' && ext) {
              const astcExt = ext as { getSupportedProfiles?: () => string[] | null };
              if (typeof astcExt.getSupportedProfiles !== 'function') {
                return { getSupportedProfiles: () => [] };
              }
              const orig = astcExt.getSupportedProfiles.bind(astcExt);
              return {
                getSupportedProfiles: () => orig() ?? [],
              };
            }
            return ext;
          },
        },
      };
      ktx2.detectSupport(probeRenderer as unknown as THREE.WebGLRenderer);
      return;
    }
  } catch {
    // Fallback below if offscreen WebGL2 capability probe fails
  } finally {
    try {
      probeGl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // Ignore cleanup errors
    }
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }

  if (!ktx2.workerConfig) {
    ktx2.workerConfig = {
      astcSupported: false,
      astcHDRSupported: false,
      etc1Supported: false,
      etc2Supported: false,
      dxtSupported: false,
      bptcSupported: false,
      pvrtcSupported: false,
    };
  }
}

/**
 * Configures GPU compressed-texture support on the singleton KTX2Loader using an active WebGLRenderer.
 */
export function primeKtx2Support(gl: THREE.WebGLRenderer): void {
  const ktx2 = getSharedKtx2Loader();
  if (supportDetectedFromRealGl) return;
  try {
    if (!ktx2.transcoderPending) {
      ktx2.detectSupport(gl);
    }
    supportDetectedFromRealGl = true;
  } catch {
    detectSupportWithProbe(ktx2);
  }
}

/**
 * Extends a drei `useGLTF` / `useGLTF.preload` GLTFLoader instance with a singleton KTX2Loader.
 */
export function extendGltfWithKtx2(loader: GLTFLoader, gl?: THREE.WebGLRenderer): void {
  const ktx2 = getSharedKtx2Loader();
  if (gl) {
    primeKtx2Support(gl);
  } else {
    detectSupportWithProbe(ktx2);
  }
  loader.setKTX2Loader(ktx2 as unknown as Parameters<GLTFLoader['setKTX2Loader']>[0]);
}
