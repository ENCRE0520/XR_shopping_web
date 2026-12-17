import type { RefObject } from 'react';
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
 * 支持在「高质（V2X2）」「低质（V1）」与「静图（原始占位图）」之间切换，
 * 并透传摄像头视角模式（全景 / 桌面）、台灯呈现模式（居中悬空 / 落桌）、配色、1:1 比例、外框缩放、尺寸标注、开关灯状态、负向 3D 失真开关、调试开关及空间 UI 同步句柄。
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
  if (mode === 'image') {
    return <ImageBackdrop />;
  }

  return (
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
      onSceneReadyChange={onSceneReadyChange}
    />
  );
}
