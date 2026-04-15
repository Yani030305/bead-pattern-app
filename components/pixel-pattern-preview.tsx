"use client";

import { useEffect, useMemo, useRef } from "react";
import { PatternResult } from "@/lib/types";

type PixelPatternPreviewProps = {
  pattern: PatternResult | null;
};

export default function PixelPatternPreview({
  pattern,
}: PixelPatternPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const hiddenMask = useMemo(() => {
    if (!pattern) return [];
    return buildBorderConnectedBackgroundMask(pattern);
  }, [pattern]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !pattern) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const blockSize = 16;
    canvas.width = pattern.width * blockSize;
    canvas.height = pattern.height * blockSize;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;

    // 白底
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 画色块
    for (let y = 0; y < pattern.height; y++) {
      for (let x = 0; x < pattern.width; x++) {
        if (hiddenMask[y]?.[x]) continue;

        const cell = pattern.cells[y][x];
        ctx.fillStyle = cell.hex;
        ctx.fillRect(x * blockSize, y * blockSize, blockSize, blockSize);
      }
    }

    // 轻网格线，更接近你发的图 2
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 1;

    for (let x = 0; x <= pattern.width; x++) {
      ctx.beginPath();
      ctx.moveTo(x * blockSize + 0.5, 0);
      ctx.lineTo(x * blockSize + 0.5, canvas.height);
      ctx.stroke();
    }

    for (let y = 0; y <= pattern.height; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * blockSize + 0.5);
      ctx.lineTo(canvas.width, y * blockSize + 0.5);
      ctx.stroke();
    }
  }, [pattern, hiddenMask]);

  if (!pattern) {
    return (
      <div className="flex h-[260px] items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50 text-sm text-neutral-400">
        暂未生成像素化预览
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4">
      <div className="overflow-auto rounded-xl border border-neutral-200 bg-neutral-50 p-3">
        <canvas
          ref={canvasRef}
          className="mx-auto block h-auto max-w-full"
          style={{
            imageRendering: "pixelated",
          }}
        />
      </div>
    </div>
  );
}

function buildBorderConnectedBackgroundMask(pattern: PatternResult) {
  const height = pattern.height;
  const width = pattern.width;

  const mask = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => false)
  );

  const visited = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => false)
  );

  const queue: Array<[number, number]> = [];

  // 用更保守的背景隐藏规则，避免误伤主体内部浅色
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