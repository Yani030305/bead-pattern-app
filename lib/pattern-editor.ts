import { MARD_PALETTE } from "./mard-palette";
import { PatternResult } from "./types";

export type EditorTool = "paint" | "erase" | "eyedropper";

export function clonePattern(pattern: PatternResult): PatternResult {
  return {
    width: pattern.width,
    height: pattern.height,
    paletteCounts: [...pattern.paletteCounts],
    cells: pattern.cells.map((row) =>
      row.map((cell) => ({
        ...cell,
      }))
    ),
  };
}

export function rebuildPaletteCounts(pattern: PatternResult): PatternResult {
  const countMap = new Map<string, { hex: string; count: number }>();

  for (const row of pattern.cells) {
    for (const cell of row) {
      const prev = countMap.get(cell.colorCode);
      countMap.set(cell.colorCode, {
        hex: cell.hex,
        count: (prev?.count || 0) + 1,
      });
    }
  }

  return {
    ...pattern,
    paletteCounts: Array.from(countMap.entries()).map(([code, value]) => ({
      code,
      hex: value.hex,
      count: value.count,
    })),
  };
}

export function paintCell(
  pattern: PatternResult,
  x: number,
  y: number,
  colorCode: string
): PatternResult {
  const color = MARD_PALETTE.find((c) => c.code === colorCode);
  if (!color) return pattern;

  const target = pattern.cells[y]?.[x];
  if (!target) return pattern;
  if (target.colorCode === color.code) return pattern;

  const next = clonePattern(pattern);
  next.cells[y][x] = {
    ...next.cells[y][x],
    colorCode: color.code,
    hex: color.hex,
  };

  return rebuildPaletteCounts(next);
}

export function eraseCell(
  pattern: PatternResult,
  x: number,
  y: number
): PatternResult {
  return paintCell(pattern, x, y, "H1");
}

export function replaceColor(
  pattern: PatternResult,
  fromCode: string,
  toCode: string
): PatternResult {
  if (!fromCode || !toCode || fromCode === toCode) return pattern;

  const toColor = MARD_PALETTE.find((c) => c.code === toCode);
  if (!toColor) return pattern;

  let changed = false;
  const next = clonePattern(pattern);

  for (let y = 0; y < next.height; y++) {
    for (let x = 0; x < next.width; x++) {
      if (next.cells[y][x].colorCode === fromCode) {
        next.cells[y][x] = {
          ...next.cells[y][x],
          colorCode: toColor.code,
          hex: toColor.hex,
        };
        changed = true;
      }
    }
  }

  if (!changed) return pattern;

  return rebuildPaletteCounts(next);
}