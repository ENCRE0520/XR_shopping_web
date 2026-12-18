/**
 * 纯前端零依赖 ZIP 打包工具（STORE 无压缩模式，专为已压缩的 MP4/WebM 视频流设计）：
 * - 零额外第三方依赖，不重复压缩视频数据，打包速度极快且兼容 macOS 归档实用工具 / Windows 资源管理器
 * - 启用 UTF-8 文件名标志位（0x0800），中文文件名在各平台解压均不乱码
 * - 使用分块流式读取计算 CRC-32，避免多段高清视频同时展开到单一内存缓冲区导致 OOM
 */

export interface ZipInputEntry {
  name: string;
  data: Blob | Uint8Array | string;
  modifiedAt?: Date;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function updateCrc32(crc: number, bytes: Uint8Array): number {
  let next = crc;
  for (let i = 0; i < bytes.length; i += 1) {
    next = CRC32_TABLE[(next ^ bytes[i]) & 0xff] ^ (next >>> 8);
  }
  return next;
}

async function computeBlobCrc32(blob: Blob): Promise<number> {
  let crc = 0xffffffff;
  if (typeof blob.stream === 'function') {
    const reader = blob.stream().getReader();
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          crc = updateCrc32(crc, value);
        }
      }
    } finally {
      reader.releaseLock();
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  const buffer = await blob.arrayBuffer();
  crc = updateCrc32(crc, new Uint8Array(buffer));
  return (crc ^ 0xffffffff) >>> 0;
}

function toDosTimeDate(date: Date): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, Math.min(2107, date.getFullYear()));
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = Math.floor(date.getSeconds() / 2);

  const dosTime = (hours << 11) | (minutes << 5) | seconds;
  const dosDate = ((year - 1980) << 9) | (month << 5) | day;
  return { dosTime, dosDate };
}

/**
 * 将一组文件（支持 Blob / Uint8Array / UTF-8 字符串）打包为标准 ZIP Blob
 */
export async function createZipBlob(entries: readonly ZipInputEntry[]): Promise<Blob> {
  const encoder = new TextEncoder();
  const parts: BlobPart[] = [];
  const centralDirectoryParts: Uint8Array[] = [];
  let localOffset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const { dosTime, dosDate } = toDosTimeDate(entry.modifiedAt ?? new Date());

    let dataBlob: Blob;
    let crc32: number;
    let size: number;

    if (typeof entry.data === 'string') {
      const textBytes = encoder.encode(entry.data);
      size = textBytes.byteLength;
      crc32 = (updateCrc32(0xffffffff, textBytes) ^ 0xffffffff) >>> 0;
      dataBlob = new Blob([textBytes], { type: 'text/plain;charset=utf-8' });
    } else if (entry.data instanceof Uint8Array) {
      const copied = new Uint8Array(entry.data);
      size = copied.byteLength;
      crc32 = (updateCrc32(0xffffffff, copied) ^ 0xffffffff) >>> 0;
      dataBlob = new Blob([copied]);
    } else {
      dataBlob = entry.data;
      size = dataBlob.size;
      crc32 = await computeBlobCrc32(dataBlob);
    }

    // 1. Local File Header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(localHeader.buffer);
    localView.setUint32(0, 0x04034b50, true); // Local file header signature
    localView.setUint16(4, 20, true); // Version needed to extract (2.0)
    localView.setUint16(6, 0x0800, true); // General purpose bit flag: UTF-8
    localView.setUint16(8, 0, true); // Compression method: 0 (STORE)
    localView.setUint16(10, dosTime, true);
    localView.setUint16(12, dosDate, true);
    localView.setUint32(14, crc32, true);
    localView.setUint32(18, size, true);
    localView.setUint32(22, size, true);
    localView.setUint16(26, nameBytes.length, true);
    localView.setUint16(28, 0, true); // Extra field length
    localHeader.set(nameBytes, 30);

    parts.push(localHeader, dataBlob);

    // 2. Central Directory File Header (46 bytes + filename)
    const cdHeader = new Uint8Array(46 + nameBytes.length);
    const cdView = new DataView(cdHeader.buffer);
    cdView.setUint32(0, 0x02014b50, true); // Central directory signature
    cdView.setUint16(4, 20, true); // Version made by
    cdView.setUint16(6, 20, true); // Version needed to extract
    cdView.setUint16(8, 0x0800, true); // UTF-8 filename flag
    cdView.setUint16(10, 0, true); // Compression method: STORE
    cdView.setUint16(12, dosTime, true);
    cdView.setUint16(14, dosDate, true);
    cdView.setUint32(16, crc32, true);
    cdView.setUint32(20, size, true);
    cdView.setUint32(24, size, true);
    cdView.setUint16(28, nameBytes.length, true);
    cdView.setUint16(30, 0, true); // Extra field length
    cdView.setUint16(32, 0, true); // Comment length
    cdView.setUint16(34, 0, true); // Disk number start
    cdView.setUint16(36, 0, true); // Internal file attributes
    cdView.setUint32(38, 0, true); // External file attributes
    cdView.setUint32(42, localOffset, true); // Relative offset of local header
    cdHeader.set(nameBytes, 46);

    centralDirectoryParts.push(cdHeader);
    localOffset += localHeader.byteLength + size;
  }

  let centralDirectorySize = 0;
  for (const cd of centralDirectoryParts) {
    parts.push(cd);
    centralDirectorySize += cd.byteLength;
  }

  // 3. End of Central Directory Record (22 bytes)
  const eocd = new Uint8Array(22);
  const eocdView = new DataView(eocd.buffer);
  eocdView.setUint32(0, 0x06054b50, true); // EOCD signature
  eocdView.setUint16(4, 0, true); // Disk number
  eocdView.setUint16(6, 0, true); // Disk with central directory
  eocdView.setUint16(8, entries.length, true); // Entries on this disk
  eocdView.setUint16(10, entries.length, true); // Total entries
  eocdView.setUint32(12, centralDirectorySize, true);
  eocdView.setUint32(16, localOffset, true);
  eocdView.setUint16(20, 0, true); // Comment length
  parts.push(eocd);

  return new Blob(parts, { type: 'application/zip' });
}
