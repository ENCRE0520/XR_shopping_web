import { type RefObject, useCallback, useEffect, useState } from 'react';
import type {
  CameraViewMode,
  LampColorVariant,
  LampPlacementMode,
  StageMode,
} from '../config/stageConfig';
import type { SpatialUiDomRefs } from '../ui/SpatialViewport';
import { ImageBackdrop } from './ImageBackdrop';
import { ThreeStage } from './ThreeStage';

interface StageContainerProps {
  mode: StageMode;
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
 * 底层 Layer 0 空间舞台容器
 * 支持在「高质（V2X2）」「低质（V1）」与「静图（原始占位图）」之间切换；
 * 从静图切入 3D 时保留静图垫底，待 3D 首帧渲染就绪后再无缝显现，避免白屏闪跳。
 */
export function StageContainer({
  mode,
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
}: StageContainerProps) {
  const [isThreeReady, setIsThreeReady] = useState(false);

  useEffect(() => {
    if (mode === 'image') {
      setIsThreeReady(false);
    }
  }, [mode]);

  const handleSceneReadyChange = useCallback(
    (ready: boolean) => {
      setIsThreeReady(ready);
      onSceneReadyChange?.(ready);
    },
    [onSceneReadyChange]
  );

  if (mode === 'image') {
    return <ImageBackdrop />;
  }

  return (
    <>
      {!isThreeReady && <ImageBackdrop />}
      <ThreeStage
        quality={mode}
        cameraView={cameraView}
        headFollow={headFollow}
        debug={debug}
        negativeVD={negativeVD}
        showProduct={showProduct}
        lampPlacement={lampPlacement}
        lampColorVariant={lampColorVariant}
        isOneToOne={isOneToOne}
        showBounds={showBounds}
        showDimensions={showDimensions}
        isLampOn={isLampOn}
        onSetLampOn={onSetLampOn}
        modelResetSignal={modelResetSignal}
        spatialUiRefs={spatialUiRefs}
        autoDemoActive={autoDemoActive}
        autoDemoStartMs={autoDemoStartMs}
        onSceneReadyChange={handleSceneReadyChange}
      />
    </>
  );
}
