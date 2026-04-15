"use client";

import { getContrastingTextColor } from "@/lib/color-match";
import { PatternResult } from "@/lib/types";

type PaletteSummaryProps = {
  pattern: PatternResult | null;
  selectedCode: string | null;
  onSelectCode: (code: string | null) => void;
};

export default function PaletteSummary({
  pattern,
  selectedCode,
  onSelectCode,
}: PaletteSummaryProps) {
  if (!pattern) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-400">
        暂无色卡统计
      </div>
    );
  }

  const paletteCounts = buildVisiblePaletteCounts(pattern).sort(comparePaletteCode);

  if (!paletteCounts.length) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-400">
        暂无色卡统计
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4">
      <div className="mb-3 text-sm font-semibold text-neutral-800">色卡统计</div>

      <div className="grid grid-cols-5 gap-2 xl:grid-cols-10">
        {paletteCounts.map((item) => {
          const isActive = selectedCode === item.code;
          const isDimmed = !!selectedCode && selectedCode !== item.code;

          return (
            <button
              key={item.code}
              type="button"
              onClick={() => onSelectCode(isActive ? null : item.code)}
              className="rounded-lg border border-black/5 px-2 py-2 text-center text-xs font-medium shadow-sm transition hover:scale-[1.02]"
              style={{
                backgroundColor: item.hex,
                color: getContrastingTextColor(item.hex),
                opacity: isDimmed ? 0.35 : 1,
                outline: isActive ? "2px solid #111827" : "none",
                cursor: "pointer",
                minHeight: "46px",
              }}
            >
              <div className="leading-tight">{item.code}</div>
              <div className="mt-1 text-[11px] leading-tight">({item.count})</div>
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-neutral-500">
        点击色卡可高亮该颜色对应的格子；再次点击可取消。
      </p>
    </div>
  );
}

function buildVisiblePaletteCounts(pattern: PatternResult) {
  const hiddenMask = buildBorderConnectedH1Mask(pattern);
  const countMap = new Map<string, { hex: string; count: number }>();

  for (let y = 0; y < pattern.height; y++) {
    for (let x = 0; x < pattern.width; x++) {
      const cell = pattern.cells[y][x];
      const isHiddenBackground = hiddenMask[y][x];

      if (isHiddenBackground) continue;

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

  const backgroundLikeCodes = new Set([
    "H1",
    "H2",
    "H8",
    "H9",
    "H10",
  ]);

  function isBackgroundLike(x: number, y: number) {
    return backgroundLikeCodes.has(pattern.cells[y][x].colorCode);
  }

  function pushIfValid(x: number, y: number) {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    if (visited[y][x]) return;
    if (!isBackgroundLike(x, y)) return;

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