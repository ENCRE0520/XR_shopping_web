import { useState } from 'react';
import { STAGE_ASSETS } from '../config/stageConfig';

interface ImageBackdropProps {
  /** 可选覆盖背景图地址，默认使用 stageConfig 中的 room-placeholder.jpg */
  src?: string;
}

/**
 * 底层 Layer 0 静态图片占位背景（?stage=image 默认启用）
 *
 * 随时替换 public/assets/room-placeholder.jpg 即可 1 秒更新背景；
 * 若图片加载失败则平滑回退到纯色背景，避免异常白屏。
 */
export function ImageBackdrop({ src = STAGE_ASSETS.backdropImage }: ImageBackdropProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className="fixed inset-0 z-0 h-full w-full overflow-hidden select-none"
      style={{ backgroundColor: STAGE_ASSETS.fallbackSolidColor }}
      aria-label="空间背景占位舞台"
    >
      {!hasError && (
        <img
          src={src}
          alt="XR Living Room Backdrop"
          draggable={false}
          decoding="async"
          fetchPriority="high"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover object-center"
        />
      )}
    </div>
  );
}
