/**
 * 零依赖 ZIP 生成器（存储压缩，无外部依赖）。
 *
 * 用于 Qoder CN 桌面端「导入插件」：桌面端要求单个 ZIP 包，不支持直接投递文件夹。
 * 为保证构建可复现：
 * - 条目按 POSIX 相对路径排序；
 * - 时间戳固定为 1980-01-01（DOS date 0x0021 / time 0x0000）；
 * - 文件名使用 UTF-8（通用标志位 bit 11），支持中文 references 文件名。
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value >>> 0;
  }
  return table;
})();

/** 计算 buffer 的 CRC32。 */
function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = CRC32_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** 收集相对路径下的全部文件（按路径排序），返回 POSIX 相对路径与内容。 */
function collectFiles(rootDir, relativePaths) {
  const files = [];
  for (const relativePath of relativePaths) {
    const absolutePath = join(rootDir, relativePath);
    if (!existsSync(absolutePath)) {
      throw new Error(`ZIP 源路径不存在：${absolutePath}`);
    }
    const walk = (current, prefix) => {
      if (statSync(current).isDirectory()) {
        const names = readdirSync(current).sort();
        for (const name of names) {
          walk(join(current, name), `${prefix}/${name}`);
        }
      } else {
        files.push({ name: prefix, data: readFileSync(current) });
      }
    };
    walk(absolutePath, relativePath.replace(/\\/g, '/'));
  }
  return files.sort((left, right) => (left.name < right.name ? -1 : left.name > right.name ? 1 : 0));
}

/**
 * 生成 ZIP Buffer。
 * @param {string} rootDir 根目录
 * @param {string[]} relativePaths 要打包的根级文件 / 目录（相对 rootDir）
 * @returns {Buffer}
 */
export function createZipBuffer(rootDir, relativePaths) {
  const files = collectFiles(rootDir, relativePaths);
  const chunks = [];
  const centralDirectory = [];
  let offset = 0;

  const DOS_TIME = 0x0000;
  const DOS_DATE = 0x0021; // 1980-01-01
  const FLAGS = 0x0800; // UTF-8 文件名

  for (const file of files) {
    const nameBuffer = Buffer.from(file.name, 'utf8');
    const checksum = crc32(file.data);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(FLAGS, 6);
    localHeader.writeUInt16LE(0, 8);
    localHeader.writeUInt16LE(DOS_TIME, 10);
    localHeader.writeUInt16LE(DOS_DATE, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(file.data.length, 18);
    localHeader.writeUInt32LE(file.data.length, 22);
    localHeader.writeUInt16LE(nameBuffer.length, 26);
    localHeader.writeUInt16LE(0, 28);
    chunks.push(localHeader, nameBuffer, file.data);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(FLAGS, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(DOS_TIME, 12);
    centralHeader.writeUInt16LE(DOS_DATE, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(file.data.length, 20);
    centralHeader.writeUInt32LE(file.data.length, 24);
    centralHeader.writeUInt16LE(nameBuffer.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);
    centralDirectory.push(centralHeader, nameBuffer);

    offset += localHeader.length + nameBuffer.length + file.data.length;
  }

  const centralBuffer = Buffer.concat(centralDirectory);
  const endRecord = Buffer.alloc(22);
  endRecord.writeUInt32LE(0x06054b50, 0);
  endRecord.writeUInt16LE(0, 4);
  endRecord.writeUInt16LE(0, 6);
  endRecord.writeUInt16LE(files.length, 8);
  endRecord.writeUInt16LE(files.length, 10);
  endRecord.writeUInt32LE(centralBuffer.length, 12);
  endRecord.writeUInt32LE(offset, 16);
  endRecord.writeUInt16LE(0, 20);

  return Buffer.concat([...chunks, centralBuffer, endRecord]);
}

/** 将指定路径打包写入 targetZip。 */
export function writeZip(rootDir, relativePaths, targetZip) {
  writeFileSync(targetZip, createZipBuffer(rootDir, relativePaths));
  return targetZip;
}
