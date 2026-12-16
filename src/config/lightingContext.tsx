import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';

export interface SpatialLightingState {
  /** 更新 3D 场景中的实时相对光照角度（由 ThreeStage 驱动，直接写入 CSS 变量，零 React 重渲染） */
  setSceneLightAngle: (angleDeg: number) => void;
  /** 更新视口指针/视线偏移（经 rAF 合并写入 CSS 变量，彻底消除鼠标移动触发整棵 React 树重渲染） */
  setGazeOffset: (offset: { x: number; y: number }) => void;
}

const DEFAULT_SPECULAR_ANGLE_DEG = 135;

const SpatialLightingContext = createContext<SpatialLightingState>({
  setSceneLightAngle: () => {},
  setGazeOffset: () => {},
});

export function SpatialLightingProvider({ children }: { children: ReactNode }) {
  const baseAngleRef = useRef<number>(DEFAULT_SPECULAR_ANGLE_DEG);
  const gazeRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastWrittenDegRef = useRef<number>(DEFAULT_SPECULAR_ANGLE_DEG);
  const lastWriteTimeRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);

  const scheduleApply = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = window.requestAnimationFrame((now) => {
      rafIdRef.current = null;
      if (now - lastWriteTimeRef.current < 48) return;
      const nextDeg =
        baseAngleRef.current + gazeRef.current.x * 14 - gazeRef.current.y * 8;
      if (Math.abs(nextDeg - lastWrittenDegRef.current) > 0.8) {
        lastWriteTimeRef.current = now;
        lastWrittenDegRef.current = nextDeg;
        document.documentElement.style.setProperty(
          '--spatial-specular-angle',
          `${nextDeg.toFixed(1)}deg`
        );
      }
    });
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty(
      '--spatial-specular-angle',
      `${DEFAULT_SPECULAR_ANGLE_DEG}deg`
    );
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const setSceneLightAngle = useCallback(
    (angleDeg: number) => {
      if (Math.abs(angleDeg - baseAngleRef.current) < 0.3) return;
      baseAngleRef.current = angleDeg;
      scheduleApply();
    },
    [scheduleApply]
  );

  const setGazeOffset = useCallback(
    (offset: { x: number; y: number }) => {
      if (
        Math.abs(offset.x - gazeRef.current.x) < 0.015 &&
        Math.abs(offset.y - gazeRef.current.y) < 0.015
      ) {
        return;
      }
      gazeRef.current = offset;
      scheduleApply();
    },
    [scheduleApply]
  );

  const value = useMemo<SpatialLightingState>(
    () => ({
      setSceneLightAngle,
      setGazeOffset,
    }),
    [setSceneLightAngle, setGazeOffset]
  );

  return (
    <SpatialLightingContext.Provider value={value}>
      {children}
    </SpatialLightingContext.Provider>
  );
}

export function useSpatialLighting(): SpatialLightingState {
  return useContext(SpatialLightingContext);
}
