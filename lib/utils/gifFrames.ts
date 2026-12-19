export type DecodedGif = {
  width: number;
  height: number;
  frames: HTMLCanvasElement[];
};

const INTERLACE_PASSES = [
  { start: 0, step: 8 },
  { start: 4, step: 8 },
  { start: 2, step: 4 },
  { start: 1, step: 2 },
];

function readSubBlocks(bytes: Uint8Array, startOffset: number): { data: Uint8Array; nextOffset: number } {
  const chunks: Uint8Array[] = [];
  let total = 0;
  let pos = startOffset;

  while (pos < bytes.length) {
    const size = bytes[pos++];
    if (size === 0) break;
    const end = Math.min(pos + size, bytes.length);
    const slice = bytes.subarray(pos, end);
    chunks.push(slice);
    total += slice.length;
    pos = end;
  }

  const data = new Uint8Array(total);
  let writePos = 0;
  for (const chunk of chunks) {
    data.set(chunk, writePos);
    writePos += chunk.length;
  }
  return { data, nextOffset: pos };
}

function lzwDecode(minCodeSize: number, data: Uint8Array, pixelCount: number): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const output = new Uint8Array(pixelCount);

  const prefix = new Int32Array(4096);
  const suffix = new Uint8Array(4096);
  const stack = new Uint8Array(4096);

  let codeSize = minCodeSize + 1;
  let codeMask = (1 << codeSize) - 1;
  let nextCode = eoiCode + 1;
  let oldCode = -1;
  let firstChar = 0;

  let bitBuffer = 0;
  let bitCount = 0;
  let bytePos = 0;
  let outPos = 0;

  const resetTable = () => {
    codeSize = minCodeSize + 1;
    codeMask = (1 << codeSize) - 1;
    nextCode = eoiCode + 1;
    for (let i = 0; i < clearCode; i++) {
      prefix[i] = -1;
      suffix[i] = i;
    }
  };

  resetTable();

  while (outPos < pixelCount) {
    while (bitCount < codeSize) {
      if (bytePos >= data.length) return output;
      bitBuffer |= data[bytePos++] << bitCount;
      bitCount += 8;
    }

    const code = bitBuffer & codeMask;
    bitBuffer >>= codeSize;
    bitCount -= codeSize;

    if (code === clearCode) {
      resetTable();
      oldCode = -1;
      continue;
    }

    if (code === eoiCode) break;

    let inCode = code;
    let stackTop = 0;

    if (oldCode === -1) {
      if (code < clearCode) {
        output[outPos++] = suffix[code];
        oldCode = code;
        firstChar = suffix[code];
      }
      continue;
    }

    if (code >= nextCode) {
      stack[stackTop++] = firstChar;
      inCode = oldCode;
    }

    while (inCode >= clearCode && stackTop < 4096) {
      stack[stackTop++] = suffix[inCode];
      inCode = prefix[inCode];
    }

    firstChar = suffix[inCode];
    stack[stackTop++] = firstChar;

    while (stackTop > 0 && outPos < pixelCount) {
      output[outPos++] = stack[--stackTop];
    }

    if (nextCode < 4096) {
      prefix[nextCode] = oldCode;
      suffix[nextCode] = firstChar;
      nextCode++;
      if (nextCode === 1 << codeSize && codeSize < 12) {
        codeSize++;
        codeMask = (1 << codeSize) - 1;
      }
    }

    oldCode = code;
  }

  return output;
}

/**
 * Fetches and decodes every frame of an animated GIF into standalone canvas bitmaps
 * so scroll scrubbing can paint any frame index instantaneously.
 */
export async function decodeGifFrames(src: string, signal?: AbortSignal): Promise<DecodedGif> {
  const res = await fetch(src, { signal });
  if (!res.ok) {
    throw new Error(`Failed to fetch GIF (${res.status}): ${src}`);
  }

  const buffer = await res.arrayBuffer();
  if (signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  const bytes = new Uint8Array(buffer);
  const header = String.fromCharCode(...bytes.subarray(0, 6));
  if (header !== "GIF87a" && header !== "GIF89a") {
    throw new Error(`Invalid GIF header: ${header}`);
  }

  const width = bytes[6] | (bytes[7] << 8);
  const height = bytes[8] | (bytes[9] << 8);
  const packed = bytes[10];
  const hasGct = (packed & 0x80) !== 0;
  const gctCount = hasGct ? 1 << ((packed & 0x07) + 1) : 0;

  let pos = 13;
  const gct = hasGct ? bytes.subarray(pos, pos + gctCount * 3) : null;
  pos += gctCount * 3;

  const composite = document.createElement("canvas");
  composite.width = width;
  composite.height = height;
  const compCtx = composite.getContext("2d")!;

  const scratch = document.createElement("canvas");
  const scratchCtx = scratch.getContext("2d")!;

  const frames: HTMLCanvasElement[] = [];

  let disposal = 0;
  let hasTransparency = false;
  let transparentIndex = 0;

  while (pos < bytes.length) {
    const blockId = bytes[pos++];

    if (blockId === 0x3b) {
      break;
    }

    if (blockId === 0x21) {
      const label = bytes[pos++];
      if (label === 0xf9) {
        const blockSize = bytes[pos++];
        const gcePacked = bytes[pos];
        disposal = (gcePacked >> 2) & 0x07;
        hasTransparency = (gcePacked & 0x01) !== 0;
        transparentIndex = bytes[pos + 3];
        pos += blockSize + 1;
      } else {
        const skipped = readSubBlocks(bytes, pos);
        pos = skipped.nextOffset;
      }
      continue;
    }

    if (blockId === 0x2c) {
      const left = bytes[pos] | (bytes[pos + 1] << 8);
      const top = bytes[pos + 2] | (bytes[pos + 3] << 8);
      const fw = bytes[pos + 4] | (bytes[pos + 5] << 8);
      const fh = bytes[pos + 6] | (bytes[pos + 7] << 8);
      const imgPacked = bytes[pos + 8];
      pos += 9;

      const hasLct = (imgPacked & 0x80) !== 0;
      const interlaced = (imgPacked & 0x40) !== 0;
      const lctCount = hasLct ? 1 << ((imgPacked & 0x07) + 1) : 0;
      const colorTable = hasLct ? bytes.subarray(pos, pos + lctCount * 3) : gct;
      pos += lctCount * 3;

      const minCodeSize = bytes[pos++];
      const compressed = readSubBlocks(bytes, pos);
      pos = compressed.nextOffset;

      if (!colorTable || fw === 0 || fh === 0) continue;

      const savedPrevious =
        disposal === 3 ? compCtx.getImageData(0, 0, width, height) : null;

      const indices = lzwDecode(minCodeSize, compressed.data, fw * fh);
      scratch.width = fw;
      scratch.height = fh;
      const imgData = scratchCtx.createImageData(fw, fh);
      const rgba = imgData.data;

      if (interlaced) {
        let srcRow = 0;
        for (const pass of INTERLACE_PASSES) {
          for (let y = pass.start; y < fh; y += pass.step) {
            const dstOffset = y * fw;
            const srcOffset = srcRow * fw;
            for (let x = 0; x < fw; x++) {
              const colorIdx = indices[srcOffset + x];
              if (hasTransparency && colorIdx === transparentIndex) continue;
              const p = (dstOffset + x) * 4;
              const c = colorIdx * 3;
              rgba[p] = colorTable[c];
              rgba[p + 1] = colorTable[c + 1];
              rgba[p + 2] = colorTable[c + 2];
              rgba[p + 3] = 255;
            }
            srcRow++;
          }
        }
      } else {
        for (let i = 0; i < indices.length; i++) {
          const colorIdx = indices[i];
          if (hasTransparency && colorIdx === transparentIndex) continue;
          const p = i * 4;
          const c = colorIdx * 3;
          rgba[p] = colorTable[c];
          rgba[p + 1] = colorTable[c + 1];
          rgba[p + 2] = colorTable[c + 2];
          rgba[p + 3] = 255;
        }
      }

      scratchCtx.putImageData(imgData, 0, 0);
      compCtx.drawImage(scratch, left, top);

      const snapshot = document.createElement("canvas");
      snapshot.width = width;
      snapshot.height = height;
      snapshot.getContext("2d")!.drawImage(composite, 0, 0);
      frames.push(snapshot);

      if (disposal === 2) {
        compCtx.clearRect(left, top, fw, fh);
      } else if (disposal === 3 && savedPrevious) {
        compCtx.putImageData(savedPrevious, 0, 0);
      }

      disposal = 0;
      hasTransparency = false;
      transparentIndex = 0;
      continue;
    }

    // Unexpected byte; bail cleanly rather than looping forever
    break;
  }

  return { width, height, frames };
}
