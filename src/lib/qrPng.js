import qrcode from "qrcode-generator";

const PNG_SIGNATURE = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function adler32(bytes) {
  let a = 1;
  let b = 0;
  for (let i = 0; i < bytes.length; i++) {
    a = (a + bytes[i]) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

function deflateStored(raw) {
  const MAX_BLOCK = 65535;
  const blockCount = Math.max(1, Math.ceil(raw.length / MAX_BLOCK));
  const out = new Uint8Array(2 + raw.length + blockCount * 5 + 4);
  out[0] = 0x78;
  out[1] = 0x01; // (0x78 * 256 + 0x01) % 31 === 0

  let src = 0;
  let dst = 2;
  for (let b = 0; b < blockCount; b++) {
    const len = Math.min(MAX_BLOCK, raw.length - src);
    const nlen = ~len & 0xffff;
    out[dst++] = b === blockCount - 1 ? 0x01 : 0x00;
    out[dst++] = len & 0xff;
    out[dst++] = (len >>> 8) & 0xff;
    out[dst++] = nlen & 0xff;
    out[dst++] = (nlen >>> 8) & 0xff;
    out.set(raw.subarray(src, src + len), dst);
    src += len;
    dst += len;
  }

  new DataView(out.buffer).setUint32(dst, adler32(raw), false);
  return out;
}

function makeChunk(type, data) {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length, false);
  for (let i = 0; i < 4; i++) {
    out[4 + i] = type.charCodeAt(i);
  }
  out.set(data, 8);
  const crc = crc32(out.subarray(4, 8 + data.length));
  view.setUint32(8 + data.length, crc, false);
  return out;
}

function bytesToBase64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

export function buatQrPngBytes(
  data,
  { margin = 4, targetSize = 300, errorCorrectionLevel = "M" } = {},
) {
  if (!data || typeof data !== "string") {
    throw new Error("Data QR wajib berupa teks non-kosong");
  }

  const qr = qrcode(0, errorCorrectionLevel);
  qr.addData(data);
  qr.make();

  const count = qr.getModuleCount();
  const totalModules = count + margin * 2;
  const scale = Math.max(1, Math.round(targetSize / totalModules));
  const size = totalModules * scale;

  const rowDataBytes = Math.ceil(size / 8);
  const rowStride = 1 + rowDataBytes; // 1 byte filter (0 = None)
  const raw = new Uint8Array(size * rowStride);

  // Latar belakang putih (1-bit grayscale: 1 = putih, 0 = hitam)
  for (let y = 0; y < size; y++) {
    raw.fill(0xff, y * rowStride + 1, (y + 1) * rowStride);
  }

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!qr.isDark(r, c)) continue;
      const xStart = (c + margin) * scale;
      const yStart = (r + margin) * scale;
      for (let dy = 0; dy < scale; dy++) {
        const rowOffset = (yStart + dy) * rowStride + 1;
        for (let dx = 0; dx < scale; dx++) {
          const x = xStart + dx;
          raw[rowOffset + (x >>> 3)] &= ~(0x80 >>> (x & 7));
        }
      }
    }
  }

  const ihdr = new Uint8Array(13);
  const ihdrView = new DataView(ihdr.buffer);
  ihdrView.setUint32(0, size, false);
  ihdrView.setUint32(4, size, false);
  ihdr[8] = 1; // bit depth: 1-bit
  ihdr[9] = 0; // color type: grayscale

  const ihdrChunk = makeChunk("IHDR", ihdr);
  const idatChunk = makeChunk("IDAT", deflateStored(raw));
  const iendChunk = makeChunk("IEND", new Uint8Array(0));

  const png = new Uint8Array(
    PNG_SIGNATURE.length + ihdrChunk.length + idatChunk.length + iendChunk.length,
  );
  let pos = 0;
  for (const part of [PNG_SIGNATURE, ihdrChunk, idatChunk, iendChunk]) {
    png.set(part, pos);
    pos += part.length;
  }
  return png;
}

export function buatQrPngBase64(data, opsi) {
  return bytesToBase64(buatQrPngBytes(data, opsi));
}
