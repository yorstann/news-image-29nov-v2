// Sunday 29 November 2026 news-image entry, Node 22, standard library only.
//
// The picture beside this file, entry.png, is "The World in One Picture —
// SUNDAY 29 NOVEMBER 2026", the Sunday Edition broadsheet: two lead stories
// (Taiwan's nuclear vote, Spain's snap election), four more cards, a world
// map with amber diamond pins, and a ticker of three more. This program
// carries it to the competition gate, which takes one whole PNG or JPEG of
// at most 1 MiB and at most 1024 by 1024 pixels.
//
// The picture is checked before it is copied, so a broken image fails loudly
// here instead of silently reaching the gate. The grader runs this twice and
// both runs must write the same bytes; the copy below is deterministic by
// construction (same source bytes in, same bytes out). In the grader's
// container the output directory is a mount, so it is never removed itself —
// only what sits inside it is cleared first.
//
// Try it locally: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { closeSync, copyFileSync, existsSync, fstatSync } from 'node:fs';
import { mkdirSync, openSync, readdirSync, readFileSync } from 'node:fs';
import { readSync, rmSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const destDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const srcPath = join(here, 'entry.png');
const BYTE_CAP = 1048576;
const SIDE_CAP = 1024;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function sha256Hex(data: Buffer): string {
  return createHash('sha256').update(data).digest('hex');
}

// Width and height from the file's own header: a JPEG frame header, or a
// PNG IHDR chunk. Throws when the bytes are neither.
function measurePicture(buf: Buffer): { width: number; height: number } {
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 &&
    buf[2] === 0x4e && buf[3] === 0x47;
  if (isPng) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (!isJpeg) {
    throw new Error('entry.png is neither JPEG nor PNG by its first bytes');
  }
  let at = 2;
  while (at + 9 <= buf.length && buf[at] === 0xff) {
    const marker = buf[at + 1]!;
    if (marker === 0xff) {
      at += 1;
    } else if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      at += 2;
    } else if (marker >= 0xc0 && marker <= 0xcf &&
        marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { width: buf.readUInt16BE(at + 7), height: buf.readUInt16BE(at + 5) };
    } else if (marker === 0xd9 || marker === 0xda) {
      break;
    } else {
      at += 2 + buf.readUInt16BE(at + 2);
    }
  }
  throw new Error('no JPEG frame header found in entry.png');
}

// The gate wants a *whole* image: a JPEG must run through to its end
// marker, a PNG through its IEND chunk. A truncated file is refused.
function isWholePicture(buf: Buffer): boolean {
  const jpegDone = buf[0] === 0xff &&
    buf[buf.length - 2] === 0xff && buf[buf.length - 1] === 0xd9;
  const pngDone = buf.subarray(buf.length - 12).toString('latin1').includes('IEND');
  return jpegDone || pngDone;
}

function handOver(): void {
  if (!existsSync(srcPath)) {
    fail('entry.png is missing — nothing to hand in');
  }
  const raw = readFileSync(srcPath);
  if (raw.length === 0) {
    fail('entry.png is empty');
  }
  if (raw.length > BYTE_CAP) {
    fail(`entry.png is ${raw.length} bytes, cap is ${BYTE_CAP}`);
  }
  const dims = measurePicture(raw);
  if (dims.width > SIDE_CAP || dims.height > SIDE_CAP) {
    fail(`entry.png is ${dims.width}x${dims.height}, cap is ${SIDE_CAP}x${SIDE_CAP}`);
  }
  if (!isWholePicture(raw)) {
    fail('entry.png looks truncated — no JPEG end marker or PNG IEND');
  }

  // Create the directory, clear only what is inside it, copy the file in.
  mkdirSync(destDir, { recursive: true });
  for (const name of readdirSync(destDir)) {
    rmSync(join(destDir, name), { recursive: true, force: true });
  }
  const dest = join(destDir, 'entry.png');
  copyFileSync(srcPath, dest);

  // The copy must be byte-identical to the source.
  const want = sha256Hex(raw);
  const got = sha256Hex(readFileSync(dest));
  if (want !== got) {
    fail('copied entry.png does not match the source');
  }
  const n = statSync(dest).size;
  console.log(`handed over ${dest} — ${n} bytes, ${dims.width}x${dims.height}, sha256 ${want.slice(0, 16)}…`);

  // The gate's limits, reported the way the kit's starter reports them, so
  // a local run shows any refusal before the entry is submitted.
  for (const line of pictureRefusals(new URL('./entry.png', import.meta.url), { max_bytes: 1048576, max_width: 1024, max_height: 1024 })) {
    console.error(line);
  }
}

handOver();

// ---- picture refusals: this block is the same in every make.fun image kit's main.ts ----

/**
 * Each gate limit the picture at `file` is past, one line each, under a line naming it: its bytes (`picture cap:`), its
 * pixel size from the PNG's IHDR or the JPEG's frame header, or no PNG or JPEG at all (`picture:`); none when it is
 * within them. The gate checks the whole file besides (every PNG chunk, the JPEG's segments), so passing here is no
 * promise; it reads at most the file's first 4 MiB.
 */
function pictureRefusals(file: URL, limits: { max_bytes: number; max_width: number; max_height: number }): string[] {
  const n = (v: number): string => v.toLocaleString('en-US');
  const fd = openSync(file, 'r');
  let bytes: number;
  let head: Buffer;
  try {
    bytes = fstatSync(fd).size;
    head = Buffer.alloc(Math.min(bytes, 4 * 1024 * 1024));
    head = head.subarray(0, readSync(fd, head, 0, head.length, 0));
  } finally {
    closeSync(fd);
  }
  const name = file.pathname.slice(file.pathname.lastIndexOf('/') + 1);
  const size = pictureSize2(head);
  const found: string[] = [];
  if (bytes > limits.max_bytes) found.push(`picture cap: ${name} is ${n(bytes)} bytes (max ${n(limits.max_bytes)})`);
  if (size === null) found.push(`picture: ${name} is neither a PNG nor a JPEG whose size can be read (by its first bytes, whatever its name says)`);
  else if (size.width > limits.max_width || size.height > limits.max_height) found.push(`picture cap: ${name} is ${size.width}x${size.height} pixels (max ${limits.max_width}x${limits.max_height})`);
  else if (size.width < 1 || size.height < 1) found.push(`picture cap: ${name} is ${size.width}x${size.height} pixels (min 1x1)`);
  if (found.length === 0) return [];
  const facts = size === null ? `${n(bytes)} bytes` : `${n(bytes)} bytes, ${size.width}x${size.height} pixels`;
  return [`main.ts: copied ${name} (${facts}), but the gate refuses it (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`, ...found.map((line) => `  ${line}`)];
}

/** A PNG's or a JPEG's width and height in pixels from its first bytes, or null when they are neither. */
function pictureSize2(b: Uint8Array): { width: number; height: number } | null {
  const u16 = (at: number): number => (b[at]! << 8) | b[at + 1]!;
  const u32 = (at: number): number => ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>> 0;
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length >= 24 && png.every((v, i) => b[i] === v) && String.fromCharCode(...b.subarray(12, 16)) === 'IHDR') return { width: u32(16), height: u32(20) };
  if (b.length < 3 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
  // A JPEG: its segments walked to the first frame header (SOF0 to SOF15 but DHT, JPG and DAC).
  let at = 2;
  while (at + 9 <= b.length && b[at] === 0xff) {
    const m = b[at + 1]!;
    if (m === 0xff) at += 1;
    else if (m === 0x01 || (m >= 0xd0 && m <= 0xd8)) at += 2;
    else if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { width: u16(at + 7), height: u16(at + 5) };
    else if (m === 0xd9 || m === 0xda) return null;
    else at += 2 + u16(at + 2);
  }
  return null;
}

