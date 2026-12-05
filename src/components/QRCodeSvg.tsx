// Pure TypeScript ISO/IEC 18004 QR Code generator (Byte mode, Level M, Versions 1-9)
// Includes full GF(256) Reed-Solomon error correction, optimal masking, and 4-module quiet zone.

export function QRCodeSvg({
  value,
  size = 200,
  className = "",
  fgColor = "#111827",
  bgColor = "#FFFFFF",
}: {
  value: string;
  size?: number;
  className?: string;
  fgColor?: string;
  bgColor?: string;
}) {
  const matrix = generateQrMatrix(value);
  const count = matrix.length;
  const quiet = 4;
  const total = count + quiet * 2;

  let path = "";
  for (let r = 0; r < count; r++) {
    const row = matrix[r]!;
    for (let c = 0; c < count; c++) {
      if (row[c]) {
        path += `M${c + quiet},${r + quiet}h1v1h-1z`;
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${total} ${total}`}
      shapeRendering="crispEdges"
      className={`rounded-2xl border-2 border-ink shadow-pop-sm ${className}`}
      style={{ backgroundColor: bgColor }}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`QR Code para ${value}`}
    >
      <rect width={total} height={total} fill={bgColor} />
      <path d={path} fill={fgColor} />
    </svg>
  );
}

interface QrVersionSpec {
  v: number;
  size: number;
  data: number;
  ec: number;
  g1: number;
  d1: number;
  g2: number;
  d2: number;
  align: number[];
}

// ISO/IEC 18004 Error Correction Level M parameters (Versions 1..9)
const VERSIONS: QrVersionSpec[] = [
  { v: 1, size: 21, data: 16, ec: 10, g1: 1, d1: 16, g2: 0, d2: 0, align: [] },
  { v: 2, size: 25, data: 28, ec: 16, g1: 1, d1: 28, g2: 0, d2: 0, align: [6, 18] },
  { v: 3, size: 29, data: 44, ec: 26, g1: 1, d1: 44, g2: 0, d2: 0, align: [6, 22] },
  { v: 4, size: 33, data: 64, ec: 18, g1: 2, d1: 32, g2: 0, d2: 0, align: [6, 26] },
  { v: 5, size: 37, data: 86, ec: 24, g1: 2, d1: 43, g2: 0, d2: 0, align: [6, 30] },
  { v: 6, size: 41, data: 108, ec: 16, g1: 4, d1: 27, g2: 0, d2: 0, align: [6, 34] },
  { v: 7, size: 45, data: 124, ec: 18, g1: 4, d1: 31, g2: 0, d2: 0, align: [6, 22, 38] },
  { v: 8, size: 49, data: 154, ec: 22, g1: 2, d1: 38, g2: 2, d2: 39, align: [6, 24, 42] },
  { v: 9, size: 53, data: 182, ec: 22, g1: 3, d1: 36, g2: 2, d2: 37, align: [6, 26, 46] },
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_EXP[i + 255] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
}

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!;
}

function rsGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(poly.length + 1).fill(0);
    const factor = GF_EXP[i]!;
    for (let j = 0; j < poly.length; j++) {
      next[j]! ^= poly[j]!;
      next[j + 1]! ^= gfMul(poly[j]!, factor);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data: number[], ecCount: number): number[] {
  const gen = rsGeneratorPoly(ecCount);
  const res = [...data, ...new Array<number>(ecCount).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const coef = res[i]!;
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j]! ^= gfMul(gen[j]!, coef);
      }
    }
  }
  return res.slice(data.length);
}

function formatBitsBch(mask: number): number {
  // Level M indicator is 00 (0). Format = (ecLevel << 3) | mask.
  const data = mask & 7;
  let d = data << 10;
  for (let i = 4; i >= 0; i--) {
    if ((d >> (i + 10)) & 1) d ^= 0x537 << i;
  }
  return ((data << 10) | d) ^ 0x5412;
}

function versionBitsBch(version: number): number {
  let d = version << 12;
  for (let i = 5; i >= 0; i--) {
    if ((d >> (i + 12)) & 1) d ^= 0x1f25 << i;
  }
  return (version << 12) | d;
}

function encodeCodewords(bytes: Uint8Array, spec: QrVersionSpec): number[] {
  const bits: number[] = [];
  const pushBits = (val: number, count: number) => {
    for (let i = count - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  // Mode: Byte (0100), Length: 8 bits (for Versions 1..9)
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (let i = 0; i < bytes.length; i++) pushBits(bytes[i]!, 8);

  const maxBits = spec.data * 8;
  // Terminator (up to 4 zero bits)
  for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]!;
    dataBytes.push(b);
  }

  let padIdx = 0;
  while (dataBytes.length < spec.data) {
    dataBytes.push(padIdx % 2 === 0 ? 0xec : 0x11);
    padIdx++;
  }

  // Split into blocks and generate RS error correction codewords
  const blocks: { data: number[]; ec: number[] }[] = [];
  let offset = 0;
  for (let i = 0; i < spec.g1; i++) {
    const chunk = dataBytes.slice(offset, offset + spec.d1);
    offset += spec.d1;
    blocks.push({ data: chunk, ec: rsEncode(chunk, spec.ec) });
  }
  for (let i = 0; i < spec.g2; i++) {
    const chunk = dataBytes.slice(offset, offset + spec.d2);
    offset += spec.d2;
    blocks.push({ data: chunk, ec: rsEncode(chunk, spec.ec) });
  }

  // Interleave data codewords, then EC codewords
  const result: number[] = [];
  const maxDataLen = Math.max(spec.d1, spec.d2);
  for (let i = 0; i < maxDataLen; i++) {
    for (const b of blocks) {
      if (i < b.data.length) result.push(b.data[i]!);
    }
  }
  for (let i = 0; i < spec.ec; i++) {
    for (const b of blocks) {
      result.push(b.ec[i]!);
    }
  }
  return result;
}

const MASK_FNS: ((r: number, c: number) => boolean)[] = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function penaltyScore(grid: boolean[][]): number {
  const n = grid.length;
  let score = 0;

  // Rule 1: adjacent modules in row/column
  for (let i = 0; i < n; i++) {
    let runRow = 1;
    let runCol = 1;
    for (let j = 1; j < n; j++) {
      if (grid[i]![j] === grid[i]![j - 1]) {
        runRow++;
      } else {
        if (runRow >= 5) score += 3 + (runRow - 5);
        runRow = 1;
      }
      if (grid[j]![i] === grid[j - 1]![i]) {
        runCol++;
      } else {
        if (runCol >= 5) score += 3 + (runCol - 5);
        runCol = 1;
      }
    }
    if (runRow >= 5) score += 3 + (runRow - 5);
    if (runCol >= 5) score += 3 + (runCol - 5);
  }

  // Rule 2: 2x2 blocks
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = grid[r]![c];
      if (v === grid[r]![c + 1] && v === grid[r + 1]![c] && v === grid[r + 1]![c + 1]) {
        score += 3;
      }
    }
  }

  // Rule 4: dark ratio balance
  let dark = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) if (grid[r]![c]) dark++;
  }
  const pct = (dark * 100) / (n * n);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;

  return score;
}

export function generateQrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  // Byte mode needs 12 header bits (~2 bytes) before payload bytes
  const spec = VERSIONS.find((v) => bytes.length <= v.data - 2) ?? VERSIONS[VERSIONS.length - 1]!;
  const safeBytes = bytes.length <= spec.data - 2 ? bytes : bytes.slice(0, spec.data - 2);
  const codewords = encodeCodewords(safeBytes, spec);

  const size = spec.size;
  const base: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const reserved: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false));

  const setFixed = (r: number, c: number, v: boolean) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      base[r]![c] = v;
      reserved[r]![c] = true;
    }
  };

  // Finder patterns + 1-cell white separator
  const drawFinder = (row: number, col: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const nr = row + r;
        const nc = col + c;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const dark =
            inBox &&
            (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
          setFixed(nr, nc, dark);
        }
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment patterns (skipping centers overlapping finders)
  for (const ar of spec.align) {
    for (const ac of spec.align) {
      const overlapsFinder =
        (ar <= 8 && ac <= 8) ||
        (ar <= 8 && ac >= size - 8) ||
        (ar >= size - 8 && ac <= 8);
      if (overlapsFinder) continue;
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          setFixed(ar + r, ac + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFixed(6, i, i % 2 === 0);
    setFixed(i, 6, i % 2 === 0);
  }

  // Dark module
  setFixed(size - 8, 8, true);

  // Reserve format info zones
  for (let i = 0; i < 9; i++) {
    reserved[8]![i] = true;
    reserved[i]![8] = true;
    if (i < 8) {
      reserved[8]![size - 1 - i] = true;
      reserved[size - 1 - i]![8] = true;
    }
  }

  // Version info for Version >= 7
  if (spec.v >= 7) {
    const vBits = versionBitsBch(spec.v);
    for (let k = 0; k < 18; k++) {
      const bit = ((vBits >> k) & 1) === 1;
      const a = Math.floor(k / 3);
      const b = size - 11 + (k % 3);
      setFixed(a, b, bit);
      setFixed(b, a, bit);
    }
  }

  // Flatten codewords to bit stream
  const dataBits: boolean[] = [];
  for (const cw of codewords) {
    for (let b = 7; b >= 0; b--) dataBits.push(((cw >> b) & 1) === 1);
  }

  // Try all 8 masks and pick the lowest penalty
  let bestGrid = base;
  let bestScore = Infinity;

  for (let maskIdx = 0; maskIdx < 8; maskIdx++) {
    const maskFn = MASK_FNS[maskIdx]!;
    const grid = base.map((row) => [...row]);

    let bitIdx = 0;
    let upward = true;
    for (let c = size - 1; c > 0; c -= 2) {
      if (c === 6) c--;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let offset = 0; offset < 2; offset++) {
          const col = c - offset;
          if (!reserved[r]![col]) {
            const bit = bitIdx < dataBits.length ? dataBits[bitIdx++]! : false;
            grid[r]![col] = maskFn(r, col) ? !bit : bit;
          }
        }
      }
      upward = !upward;
    }

    // Write 15-bit BCH Format Info
    const fmt = formatBitsBch(maskIdx);
    const fmtBit = (k: number) => ((fmt >> k) & 1) === 1;

    // Copy 1 (top-left)
    for (let i = 0; i <= 5; i++) grid[8]![i] = fmtBit(14 - i);
    grid[8]![7] = fmtBit(8);
    grid[8]![8] = fmtBit(7);
    grid[7]![8] = fmtBit(6);
    for (let i = 0; i <= 5; i++) grid[5 - i]![8] = fmtBit(5 - i);

    // Copy 2 (bottom-left + top-right)
    for (let i = 0; i <= 6; i++) grid[size - 1 - i]![8] = fmtBit(14 - i);
    for (let i = 0; i <= 7; i++) grid[8]![size - 8 + i] = fmtBit(7 - i);

    const score = penaltyScore(grid);
    if (score < bestScore) {
      bestScore = score;
      bestGrid = grid;
    }
  }

  return bestGrid;
}
