import { MardColor } from "./types";

export function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function getContrastingTextColor(hex: string): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance > 160 ? "#222222" : "#FFFFFF";
}

export function colorDistance(
  a: { r: number; g: number; b: number },
  b: { r: number; g: number; b: number }
) {
  return Math.sqrt(
    (a.r - b.r) ** 2 +
      (a.g - b.g) ** 2 +
      (a.b - b.b) ** 2
  );
}

export function findNearestMardColor(
  rgb: { r: number; g: number; b: number },
  palette: MardColor[]
): MardColor {
  const candidates = getCandidatePalette(rgb, palette);
  const searchSpace = candidates.length > 0 ? candidates : palette;

  let nearest = searchSpace[0];
  let minScore = Infinity;

  for (const color of searchSpace) {
    let score = colorDistance(rgb, color.rgb);

    // 轮廓加深：深色像素更偏向真黑/深灰
    if (isDarkOutlineLike(rgb)) {
      if (["H7", "H16"].includes(color.code)) score -= 18;
      if (["H6", "H5"].includes(color.code)) score -= 10;
      if (["H4"].includes(color.code)) score -= 4;
    }

    // 粉色背景/爱心：浅粉像素更偏向粉色系，而不是米色/灰色
    if (isPastelPinkLike(rgb)) {
      if (["E8", "E17", "E18", "F21", "F22", "H8", "E11", "E15"].includes(color.code)) {
        score -= 16;
      }
      if (["E2", "E3", "E19", "D23", "E20", "H13"].includes(color.code)) {
        score -= 8;
      }
    }

    if (score < minScore) {
      minScore = score;
      nearest = color;
    }
  }

  return nearest;
}

function getCandidatePalette(
  rgb: { r: number; g: number; b: number },
  palette: MardColor[]
): MardColor[] {
  const avg = (rgb.r + rgb.g + rgb.b) / 3;
  const max = Math.max(rgb.r, rgb.g, rgb.b);
  const min = Math.min(rgb.r, rgb.g, rgb.b);
  const spread = max - min;

  // 0) 浅粉色优先：先把爱心/淡粉背景拦下来
  if (isPastelPinkLike(rgb)) {
    return palette.filter((c) =>
      [
        "E2",
        "E3",
        "E8",
        "E11",
        "E15",
        "E17",
        "E18",
        "E19",
        "E20",
        "F21",
        "F22",
        "H8",
        "H13",
        "D23",
        "D19",
        "E24",
      ].includes(c.code)
    );
  }

  // 1) 极亮色：优先只在白/超浅色里找
  if (avg >= 242) {
    return palette.filter((c) =>
      [
        "H1",
        "H2",
        "H9",
        "H10",
        "H12",
        "H17",
        "H18",
        "H19",
        "H21",
        "G15",
        "E16",
        "C1",
        "A2",
      ].includes(c.code)
    );
  }

  // 2) 很亮且低对比：浅灰/浅米/浅粉范围
  if (avg >= 225 && spread <= 28) {
    return palette.filter((c) =>
      [
        "H1",
        "H2",
        "H8",
        "H9",
        "H10",
        "H11",
        "H12",
        "H13",
        "H14",
        "H17",
        "H18",
        "H19",
        "H21",
        "H22",
        "G15",
        "E16",
        "E17",
        "E20",
        "D16",
        "A1",
        "A2",
        "A21",
        "C1",
        "C13",
        "C14",
      ].includes(c.code)
    );
  }

  // 3) 极暗色：只在深灰黑里找
  if (avg <= 45) {
    return palette.filter((c) =>
      [
        "H5",
        "H6",
        "H7",
        "H16",
        "C12",
        "C18",
        "B22",
        "B23",
        "F11",
        "D10",
      ].includes(c.code)
    );
  }

  // 4) 深色但不是纯黑：加重黑灰候选，帮助轮廓更稳
  if (avg <= 85) {
    return palette.filter((c) =>
      [
        "H4",
        "H5",
        "H6",
        "H7",
        "H16",
        "H20",
        "H23",
        "C12",
        "C18",
        "C29",
        "B9",
        "B15",
        "B22",
        "B23",
        "F6",
        "F7",
        "F10",
        "F11",
        "G7",
        "G8",
        "G14",
        "G17",
        "G20",
        "D10",
        "D15",
        "M12",
        "M15",
      ].includes(c.code)
    );
  }

  // 5) 低饱和中性色
  if (spread <= 22) {
    return palette.filter((c) =>
      [
        "H3",
        "H4",
        "H8",
        "H9",
        "H10",
        "H11",
        "H12",
        "H13",
        "H14",
        "H15",
        "H17",
        "H18",
        "H19",
        "H20",
        "H21",
        "H22",
        "H23",
        "G1",
        "G2",
        "G3",
        "G4",
        "G9",
        "G11",
        "G15",
        "G16",
        "G18",
        "G21",
        "A1",
        "A2",
        "A11",
        "A18",
        "A21",
        "A23",
        "E1",
        "E8",
        "E11",
        "E14",
        "E15",
        "E16",
        "E17",
        "E18",
        "E19",
        "E20",
        "E21",
        "E22",
        "E23",
        "E24",
        "D8",
        "D11",
        "D16",
        "D17",
        "D19",
        "D23",
        "D26",
        "M1",
        "M2",
        "M4",
        "M5",
        "M6",
        "M7",
        "M8",
        "M9",
        "M10",
        "M11",
        "M13",
        "M14",
        "M15",
        "C13",
        "C21",
        "C23",
        "C27",
        "C28",
      ].includes(c.code)
    );
  }

  const dominant = getDominantGroup(rgb);

  // 6) 红粉橙暖色
  if (dominant === "warm") {
    return palette.filter((c) =>
      [
        "E1",
        "E2",
        "E3",
        "E4",
        "E5",
        "E6",
        "E7",
        "E8",
        "E9",
        "E10",
        "E11",
        "E12",
        "E13",
        "E14",
        "E15",
        "E16",
        "E17",
        "E18",
        "E19",
        "F1",
        "F2",
        "F3",
        "F4",
        "F5",
        "F9",
        "F12",
        "F13",
        "F14",
        "F15",
        "F16",
        "F17",
        "F19",
        "F20",
        "F21",
        "F22",
        "F23",
        "F24",
        "F25",
        "A6",
        "A7",
        "A9",
        "A10",
        "A12",
        "A13",
        "A14",
        "A18",
        "A19",
        "A20",
        "A23",
        "A26",
        "G1",
        "G2",
        "G3",
        "G4",
        "G5",
        "G6",
        "G9",
        "G10",
        "G12",
        "G13",
        "G16",
        "G18",
        "G19",
        "G20",
        "G21",
      ].includes(c.code)
    );
  }

  // 7) 绿色
  if (dominant === "green") {
    return palette.filter((c) =>
      [
        "B1",
        "B2",
        "B3",
        "B4",
        "B5",
        "B6",
        "B7",
        "B8",
        "B9",
        "B10",
        "B11",
        "B12",
        "B13",
        "B14",
        "B15",
        "B16",
        "B17",
        "B18",
        "B19",
        "B20",
        "B21",
        "B22",
        "B23",
        "B24",
        "B25",
        "B26",
        "B27",
        "B28",
        "B29",
        "B30",
        "B31",
        "B32",
        "G15",
        "M1",
        "M2",
        "M3",
        "M5",
        "M6",
        "M15",
      ].includes(c.code)
    );
  }

  // 8) 蓝青紫
  if (dominant === "cool") {
    return palette.filter((c) =>
      [
        "C1",
        "C2",
        "C3",
        "C4",
        "C5",
        "C6",
        "C7",
        "C8",
        "C9",
        "C10",
        "C11",
        "C12",
        "C13",
        "C14",
        "C15",
        "C16",
        "C17",
        "C18",
        "C19",
        "C20",
        "C21",
        "C22",
        "C23",
        "C24",
        "C25",
        "C26",
        "C27",
        "C28",
        "C29",
        "D1",
        "D2",
        "D3",
        "D4",
        "D5",
        "D6",
        "D7",
        "D8",
        "D9",
        "D11",
        "D12",
        "D14",
        "D16",
        "D17",
        "D18",
        "D19",
        "D22",
        "D23",
        "D24",
        "D25",
        "D26",
      ].includes(c.code)
    );
  }

  // 9) 黄米棕
  if (dominant === "yellow") {
    return palette.filter((c) =>
      [
        "A1",
        "A2",
        "A3",
        "A4",
        "A5",
        "A6",
        "A8",
        "A11",
        "A13",
        "A15",
        "A16",
        "A17",
        "A20",
        "A21",
        "A22",
        "A24",
        "A25",
        "A26",
        "G1",
        "G2",
        "G3",
        "G4",
        "G5",
        "G6",
        "G9",
        "G10",
        "G11",
        "G12",
        "G15",
        "G16",
        "G18",
        "B13",
        "B16",
        "B18",
        "B24",
        "B27",
        "B29",
        "B30",
      ].includes(c.code)
    );
  }

  return palette;
}

function getDominantGroup(rgb: { r: number; g: number; b: number }) {
  const { r, g, b } = rgb;

  if (r > b + 18 && g > b + 18 && Math.abs(r - g) < 28) {
    return "yellow";
  }

  if (r >= g && r >= b && r - Math.min(g, b) > 18) {
    return "warm";
  }

  if (g >= r && g >= b && g - Math.min(r, b) > 18) {
    return "green";
  }

  if (b >= r && b >= g && b - Math.min(r, g) > 18) {
    return "cool";
  }

  return "neutral";
}

function isPastelPinkLike(rgb: { r: number; g: number; b: number }) {
  const { r, g, b } = rgb;
  const avg = (r + g + b) / 3;

  return (
    avg > 170 &&
    r > g + 8 &&
    b > g - 5 &&
    r > 180 &&
    b > 150 &&
    Math.abs(r - b) < 70
  );
}

function isDarkOutlineLike(rgb: { r: number; g: number; b: number }) {
  const { r, g, b } = rgb;
  const avg = (r + g + b) / 3;
  const spread = Math.max(r, g, b) - Math.min(r, g, b);

  return avg < 82 && spread < 55;
}