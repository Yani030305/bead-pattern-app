"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getContrastingTextColor } from "@/lib/color-match";
import { PatternResult } from "@/lib/types";

type PatternPreviewProps = {
  pattern: PatternResult | null;
  highlightedCode?: string | null;
  editable?: boolean;
  onCellClick?: (x: number, y: number) => void;
};

export default function PatternPreview({
  pattern,
  highlightedCode = null,
  editable = false,
  onCellClick,
}: PatternPreviewProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  const safeWidth = pattern?.width ?? 1;
  const safeHeight = pattern?.height ?? 1;
  const cellSize = safeWidth >= 48 ? 14 : 18;
  const axisCellSize = cellSize;
  const majorStep = 5;

  const gridWidth = axisCellSize + safeWidth * cellSize + axisCellSize;
  const gridHeight = axisCellSize + safeHeight * cellSize + axisCellSize;

  const hiddenMask = useMemo(() => {
    if (!pattern) return [];
    return buildBorderConnectedBackgroundMask(pattern);
  }, [pattern]);

  useEffect(() => {
    if (!outerRef.current) return;

    const el = outerRef.current;

    const updateScale = () => {
      const availableWidth = Math.max(0, el.clientWidth - 8);
      const widthScale = availableWidth / gridWidth;
      const nextScale = Math.min(1, widthScale || 1);
      setScale(nextScale > 0 ? nextScale : 1);
    };

    updateScale();

    const observer = new ResizeObserver(() => {
      updateScale();
    });

    observer.observe(el);

    return () => observer.disconnect();
  }, [gridWidth]);

  if (!pattern) {
    return (
      <div
        ref={outerRef}
        className="flex h-[420px] items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50 text-sm text-neutral-400"
      >
        暂未生成图纸
      </div>
    );
  }

  return (
    <div
      ref={outerRef}
      className="rounded-2xl border border-neutral-200 bg-white p-4"
    >
      <div
        className="mx-auto origin-top"
        style={{
          width: `${gridWidth * scale}px`,
          height: `${gridHeight * scale}px`,
        }}
      >
        <div
          style={{
            width: `${gridWidth}px`,
            height: `${gridHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <div
            className="grid"
            style={{
              gridTemplateColumns: `${axisCellSize}px repeat(${pattern.width}, ${cellSize}px) ${axisCellSize}px`,
              gridTemplateRows: `${axisCellSize}px repeat(${pattern.height}, ${cellSize}px) ${axisCellSize}px`,
            }}
          >
            <AxisCorner size={axisCellSize} />

            {Array.from({ length: pattern.width }, (_, i) => (
              <AxisCell key={`top-${i}`} label={String(i + 1)} size={axisCellSize} />
            ))}

            <AxisCorner size={axisCellSize} />

            {pattern.cells.map((row, y) => (
              <RowWithAxis
                key={`row-${y}`}
                row={row}
                y={y}
                cellSize={cellSize}
                axisCellSize={axisCellSize}
                majorStep={majorStep}
                hiddenMask={hiddenMask}
                highlightedCode={highlightedCode}
                editable={editable}
                onCellClick={onCellClick}
              />
            ))}

            <AxisCorner size={axisCellSize} />

            {Array.from({ length: pattern.width }, (_, i) => (
              <AxisCell key={`bottom-${i}`} label={String(i + 1)} size={axisCellSize} />
            ))}

            <AxisCorner size={axisCellSize} />
          </div>
        </div>
      </div>
    </div>
  );
}

function RowWithAxis({
  row,
  y,
  cellSize,
  axisCellSize,
  majorStep,
  hiddenMask,
  highlightedCode,
  editable,
  onCellClick,
}: {
  row: PatternResult["cells"][number];
  y: number;
  cellSize: number;
  axisCellSize: number;
  majorStep: number;
  hiddenMask: boolean[][];
  highlightedCode: string | null;
  editable: boolean;
  onCellClick?: (x: number, y: number) => void;
}) {
  return (
    <>
      <AxisCell label={String(y + 1)} size={axisCellSize} />

      {row.map((cell, x) => {
        const isMajorVertical = (x + 1) % majorStep === 0;
        const isMajorHorizontal = (y + 1) % majorStep === 0;
        const shouldHideCode = hiddenMask[y]?.[x] === true;

        const isDimmed =
          !!highlightedCode &&
          !shouldHideCode &&
          cell.colorCode !== highlightedCode;

        return (
          <button
            key={`${cell.x}-${cell.y}`}
            type="button"
            title={`${cell.colorCode} (${cell.x + 1}, ${cell.y + 1})`}
            onClick={() => onCellClick?.(x, y)}
            className="flex items-center justify-center text-[8px] leading-none font-medium transition-opacity"
            style={{
              width: `${cellSize}px`,
              height: `${cellSize}px`,
              backgroundColor: cell.hex,
              color: getContrastingTextColor(cell.hex),
              opacity: shouldHideCode ? 1 : isDimmed ? 0.1 : 1,
              borderTop: isMajorHorizontal
                ? "1.5px solid #c084fc"
                : "1px solid rgba(0,0,0,0.08)",
              borderLeft: isMajorVertical
                ? "1.5px solid #c084fc"
                : "1px solid rgba(0,0,0,0.08)",
              borderRight: "1px solid rgba(0,0,0,0.08)",
              borderBottom: "1px solid rgba(0,0,0,0.08)",
              cursor: editable ? "crosshair" : "default",
            }}
            disabled={!editable && !onCellClick}
          >
            {shouldHideCode ? "" : cell.colorCode}
          </button>
        );
      })}

      <AxisCell label={String(y + 1)} size={axisCellSize} />
    </>
  );
}

function AxisCell({ label, size }: { label: string; size: number }) {
  return (
    <div
      className="flex items-center justify-center border border-neutral-200 bg-slate-50 text-[10px] font-semibold text-neutral-700"
      style={{
        width: `${size}px`,
        height: `${size}px`,
      }}
    >
      {label}
    </div>
  );
}

function AxisCorner({ size }: { size: number }) {
  return (
    <div
      className="border border-neutral-200 bg-slate-50"
      style={{ width: `${size}px`, height: `${size}px` }}
    />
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