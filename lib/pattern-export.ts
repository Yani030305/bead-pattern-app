import { getContrastingTextColor } from "./color-match";
import { PatternResult } from "./types";

export function exportPatternToPng(pattern: PatternResult, filename = "pattern.png") {
  const hiddenMask = buildBorderConnectedH1Mask(pattern);

  const cellSize = pattern.width >= 48 ? 28 : 36;
  const axisSize = 36;
  const legendGap = 24;
  const legendItemHeight = 44;
  const legendItemWidth = 120;
  const legendCols = 6;
  const padding = 24;
  const majorStep = 5;

  const visiblePaletteCounts = buildVisiblePaletteCounts(pattern, hiddenMask).sort(comparePaletteCode);

  const legendRows = Math.max(1, Math.ceil(visiblePaletteCounts.length / legendCols));

  const gridPixelWidth = axisSize + pattern.width * cellSize + axisSize;
  const gridPixelHeight = axisSize + pattern.height * cellSize + axisSize;

  const legendHeight = 40 + legendRows * (legendItemHeight + 12);

  const canvasWidth = padding * 2 + gridPixelWidth;
  const canvasHeight =
    padding * 2 + gridPixelHeight + legendGap + legendHeight;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("导出失败：无法创建 canvas");
  }

  canvas.width = canvasWidth;
  canvas.height = canvasHeight;

  // 背景
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const originX = padding;
  const originY = padding;

  // 外框背景
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(originX, originY, gridPixelWidth, gridPixelHeight);

  // 角块
  drawAxisCorner(ctx, originX, originY, axisSize);
  drawAxisCorner(ctx, originX + axisSize + pattern.width * cellSize, originY, axisSize);
  drawAxisCorner(ctx, originX, originY + axisSize + pattern.height * cellSize, axisSize);
  drawAxisCorner(
    ctx,
    originX + axisSize + pattern.width * cellSize,
    originY + axisSize + pattern.height * cellSize,
    axisSize
  );

  // 顶部和底部坐标
  for (let x = 0; x < pattern.width; x++) {
    const px = originX + axisSize + x * cellSize;
    drawAxisCell(ctx, px, originY, cellSize, axisSize, String(x + 1));
    drawAxisCell(
      ctx,
      px,
      originY + axisSize + pattern.height * cellSize,
      cellSize,
      axisSize,
      String(x + 1)
    );
  }

  // 左右坐标
  for (let y = 0; y < pattern.height; y++) {
    const py = originY + axisSize + y * cellSize;
    drawAxisCell(ctx, originX, py, axisSize, cellSize, String(y + 1));
    drawAxisCell(
      ctx,
      originX + axisSize + pattern.width * cellSize,
      py,
      axisSize,
      cellSize,
      String(y + 1)
    );
  }

  // 主体网格
  for (let y = 0; y < pattern.height; y++) {
    for (let x = 0; x < pattern.width; x++) {
      const cell = pattern.cells[y][x];
      const px = originX + axisSize + x * cellSize;
      const py = originY + axisSize + y * cellSize;

      ctx.fillStyle = cell.hex;
      ctx.fillRect(px, py, cellSize, cellSize);

      const isMajorVertical = (x + 1) % majorStep === 0;
      const isMajorHorizontal = (y + 1) % majorStep === 0;

      // 常规边框
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, cellSize, cellSize);

      // 强调线
      if (isMajorHorizontal) {
        ctx.strokeStyle = "#c084fc";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + cellSize, py);
        ctx.stroke();
      }

      if (isMajorVertical) {
        ctx.strokeStyle = "#c084fc";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, py + cellSize);
        ctx.stroke();
      }

      // 文字
      if (!hiddenMask[y][x]) {
        ctx.fillStyle = getContrastingTextColor(cell.hex);
        ctx.font = `600 ${Math.max(8, Math.floor(cellSize * 0.34))}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(cell.colorCode, px + cellSize / 2, py + cellSize / 2);
      }
    }
  }

  // 色卡标题
  const legendStartY = originY + gridPixelHeight + legendGap;
  ctx.fillStyle = "#111827";
  ctx.font = "700 20px Arial";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("色卡统计", originX, legendStartY);

  // 色卡块
  const legendTop = legendStartY + 20;

  visiblePaletteCounts.forEach((item, index) => {
    const col = index % legendCols;
    const row = Math.floor(index / legendCols);

    const x = originX + col * (legendItemWidth + 12);
    const y = legendTop + row * (legendItemHeight + 12);

    drawLegendItem(ctx, x, y, legendItemWidth, legendItemHeight, item.code, item.count, item.hex);
  });

  // 下载
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = filename;
  link.click();
}

function drawAxisCell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string
) {
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = "#d4d4d8";
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = "#374151";
  ctx.font = "700 14px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + w / 2, y + h / 2);
}

function drawAxisCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(x, y, size, size);

  ctx.strokeStyle = "#d4d4d8";
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, size, size);
}

function drawLegendItem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  code: string,
  count: number,
  hex: string
) {
  roundRect(ctx, x, y, w, h, 10, hex, "rgba(0,0,0,0.08)");

  ctx.fillStyle = getContrastingTextColor(hex);
  ctx.font = "700 16px Arial";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(code, x + 14, y + h / 2);

  ctx.textAlign = "right";
  ctx.fillText(`(${count})`, x + w - 14, y + h / 2);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke: string
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();

  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function buildVisiblePaletteCounts(pattern: PatternResult, hiddenMask: boolean[][]) {
  const countMap = new Map<string, { hex: string; count: number }>();

  for (let y = 0; y < pattern.height; y++) {
    for (let x = 0; x < pattern.width; x++) {
      if (hiddenMask[y][x]) continue;

      const cell = pattern.cells[y][x];
      const prev = countMap.get(cell.colorCode);

      countMap.set(cell.colorCode, {
        hex: cell.hex,
        count: (prev?.count || 0) + 1,
      });
    }
  }

  return Array.from(countMap.entries()).map(([code, value]) => ({
    code,
    hex: value.hex,
    count: value.count,
  }));
}

function comparePaletteCode(
  a: { code: string },
  b: { code: string }
) {
  const pa = parsePaletteCode(a.code);
  const pb = parsePaletteCode(b.code);

  if (pa.letter !== pb.letter) {
    return pa.letter.localeCompare(pb.letter);
  }

  return pa.number - pb.number;
}

function parsePaletteCode(code: string) {
  const match = code.match(/^([A-Z]+)(\d+)$/i);

  if (!match) {
    return {
      letter: code,
      number: Number.MAX_SAFE_INTEGER,
    };
  }

  return {
    letter: match[1].toUpperCase(),
    number: Number(match[2]),
  };
}

function buildBorderConnectedH1Mask(pattern: PatternResult) {
  const height = pattern.height;
  const width = pattern.width;

  const mask = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => false)
  );

  const visited = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => false)
  );

  const queue: Array<[number, number]> = [];

  function isH1(x: number, y: number) {
    return pattern.cells[y][x].colorCode === "H1";
  }

  function pushIfValid(x: number, y: number) {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    if (visited[y][x]) return;
    if (!isH1(x, y)) return;

    visited[y][x] = true;
    queue.push([x, y]);
  }

  for (let x = 0; x < width; x++) {
    pushIfValid(x, 0);
    pushIfValid(x, height - 1);
  }

  for (let y = 0; y < height; y++) {
    pushIfValid(0, y);
    pushIfValid(width - 1, y);
  }

  while (queue.length > 0) {
    const [x, y] = queue.shift()!;
    mask[y][x] = true;

    pushIfValid(x - 1, y);
    pushIfValid(x + 1, y);
    pushIfValid(x, y - 1);
    pushIfValid(x, y + 1);
  }

  return mask;
}