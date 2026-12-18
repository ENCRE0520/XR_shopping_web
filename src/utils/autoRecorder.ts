import {
  PLATFORM_BRAND_META,
  type ExperimentVideoId,
  type PlatformBrand,
} from '../config/stageConfig';

export type RecordingFileExtension = 'mp4' | 'webm';

export interface RecordingFormat {
  mimeType: string;
  extension: RecordingFileExtension;
}

const PREFERRED_RECORDING_FORMATS: readonly RecordingFormat[] = [
  { mimeType: 'video/mp4;codecs=avc1.640028', extension: 'mp4' },
  { mimeType: 'video/mp4;codecs=avc1.42E01E', extension: 'mp4' },
  { mimeType: 'video/mp4', extension: 'mp4' },
  { mimeType: 'video/webm;codecs=vp9', extension: 'webm' },
  { mimeType: 'video/webm;codecs=vp8', extension: 'webm' },
  { mimeType: 'video/webm', extension: 'webm' },
];

/** 高清 1080p60 录制码率（12 Mbps，兼顾 3D 细节与毛玻璃过渡） */
const RECORDING_VIDEO_BITRATE = 12_000_000;

export function isTabRecordingSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    typeof navigator.mediaDevices?.getDisplayMedia === 'function' &&
    typeof MediaRecorder !== 'undefined'
  );
}

export function pickSupportedRecordingFormat(): RecordingFormat {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return { mimeType: '', extension: 'webm' };
  }
  for (const candidate of PREFERRED_RECORDING_FORMATS) {
    if (MediaRecorder.isTypeSupported(candidate.mimeType)) {
      return candidate;
    }
  }
  return { mimeType: '', extension: 'webm' };
}

interface ExtendedDisplayMediaStreamOptions extends DisplayMediaStreamOptions {
  preferCurrentTab?: boolean;
  selfBrowserSurface?: 'include' | 'exclude';
  surfaceSwitching?: 'include' | 'exclude';
}

/**
 * 请求共享当前浏览器标签页的画面流。
 * Chrome/Edge 支持 preferCurrentTab，可将弹窗直接聚焦到当前标签页。
 */
export async function requestTabCaptureStream(): Promise<MediaStream> {
  if (!isTabRecordingSupported()) {
    throw new Error('当前浏览器不支持标签页自动录制，请使用桌面版 Chrome 或 Edge。');
  }

  const preferredOptions: ExtendedDisplayMediaStreamOptions = {
    video: {
      displaySurface: 'browser',
      frameRate: { ideal: 60, max: 60 },
    } as MediaTrackConstraints,
    audio: false,
    preferCurrentTab: true,
    selfBrowserSurface: 'include',
    surfaceSwitching: 'exclude',
  };

  try {
    return await navigator.mediaDevices.getDisplayMedia(preferredOptions);
  } catch (err) {
    // 若浏览器不支持扩展字段（抛出 TypeError），自动降级到标准参数重试
    if (err instanceof TypeError) {
      return await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 60 } },
        audio: false,
      });
    }
    throw err;
  }
}

export function stopCaptureStream(stream: MediaStream | null): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    try {
      track.stop();
    } catch {
      // ignore track stop error
    }
  }
}

export function formatRecordingFilename(
  videoId: ExperimentVideoId,
  brand: PlatformBrand,
  shortLabel: string,
  extension: RecordingFileExtension,
  code?: string
): string {
  const brandName = PLATFORM_BRAND_META[brand].shortLabel;
  const safeLabel = shortLabel.replace(/[\\/:*?"<>|\s]+/g, '');
  const safeCode = code ? code.replace(/[\\/:*?"<>|\s]+/g, '') : '';
  return safeCode
    ? `${videoId}_${brandName}_${safeLabel}_${safeCode}.${extension}`
    : `${videoId}_${brandName}_${safeLabel}.${extension}`;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatBatchZipFilename(
  completedCount: number,
  totalCount: number,
  date: Date = new Date()
): string {
  const stamp =
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `_${pad2(date.getHours())}${pad2(date.getMinutes())}`;
  const scope =
    completedCount >= totalCount ? `V1-V${totalCount}` : `已录${completedCount}段`;
  return `XR实验视频_${scope}_${stamp}.zip`;
}

export interface BatchRecordedManifestItem {
  filename: string;
  videoId: ExperimentVideoId;
  brand: PlatformBrand;
  shortLabel: string;
  code: string;
  summary: string;
  sizeBytes: number;
}

export function buildBatchManifestText(
  items: readonly BatchRecordedManifestItem[],
  durationSec: number,
  createdAt: Date = new Date()
): string {
  const timeText =
    `${createdAt.getFullYear()}-${pad2(createdAt.getMonth() + 1)}-${pad2(createdAt.getDate())} ` +
    `${pad2(createdAt.getHours())}:${pad2(createdAt.getMinutes())}:${pad2(createdAt.getSeconds())}`;
  const lines: string[] = [
    'XR 空间购物实验视频清单',
    `生成时间：${timeText}`,
    `单段时长：约 ${durationSec} 秒`,
    `包含视频：${items.length} 段`,
    '',
    '序号 | 文件名 | 平台 | 实验条件 | 维度编码 | 说明 | 文件大小',
    '---|---|---|---|---|---|---',
  ];

  items.forEach((item, index) => {
    const brandName = PLATFORM_BRAND_META[item.brand].shortLabel;
    const sizeMb = (item.sizeBytes / (1024 * 1024)).toFixed(1);
    lines.push(
      `${index + 1} | ${item.filename} | ${brandName} | ${item.shortLabel} | ${item.code} | ${item.summary} | ${sizeMb} MB`
    );
  });

  return `${lines.join('\n')}\n`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 15_000);
}

/**
 * 单段视频录制器：可在同一条 MediaStream 上重复创建，用于单录或连续分段录制 V1–V8。
 */
export class TabSegmentRecorder {
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private format: RecordingFormat;
  private stopPromise: Promise<{ blob: Blob; extension: RecordingFileExtension } | null> | null =
    null;

  constructor() {
    this.format = pickSupportedRecordingFormat();
  }

  start(stream: MediaStream): void {
    this.chunks = [];
    this.stopPromise = null;

    const options: MediaRecorderOptions = {
      videoBitsPerSecond: RECORDING_VIDEO_BITRATE,
    };
    if (this.format.mimeType) {
      options.mimeType = this.format.mimeType;
    }

    const recorder = new MediaRecorder(stream, options);
    recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data && event.data.size > 0) {
        this.chunks.push(event.data);
      }
    };
    this.recorder = recorder;
    recorder.start(500);
  }

  stopAndGetBlob(): Promise<{ blob: Blob; extension: RecordingFileExtension } | null> {
    if (this.stopPromise) return this.stopPromise;
    const recorder = this.recorder;
    if (!recorder || recorder.state === 'inactive') {
      this.recorder = null;
      return Promise.resolve(null);
    }

    this.stopPromise = new Promise((resolve) => {
      const handleStop = () => {
        recorder.removeEventListener('stop', handleStop);
        recorder.removeEventListener('error', handleError);
        const type = this.format.mimeType || recorder.mimeType || 'video/webm';
        const blob = new Blob(this.chunks, { type });
        this.chunks = [];
        this.recorder = null;
        if (blob.size === 0) {
          resolve(null);
          return;
        }
        resolve({ blob, extension: this.format.extension });
      };

      const handleError = () => {
        recorder.removeEventListener('stop', handleStop);
        recorder.removeEventListener('error', handleError);
        this.chunks = [];
        this.recorder = null;
        resolve(null);
      };

      recorder.addEventListener('stop', handleStop, { once: true });
      recorder.addEventListener('error', handleError, { once: true });

      try {
        recorder.stop();
      } catch {
        handleError();
      }
    });

    return this.stopPromise;
  }

  abort(): void {
    const recorder = this.recorder;
    this.recorder = null;
    this.chunks = [];
    this.stopPromise = null;
    if (!recorder || recorder.state === 'inactive') return;
    try {
      recorder.stop();
    } catch {
      // ignore abort error
    }
  }
}
