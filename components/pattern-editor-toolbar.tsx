"use client";

import { MARD_PALETTE } from "@/lib/mard-palette";
import { getContrastingTextColor } from "@/lib/color-match";
import { EditorTool } from "@/lib/pattern-editor";

type PatternEditorToolbarProps = {
  selectedTool: EditorTool;
  onToolChange: (tool: EditorTool) => void;
  selectedPaintCode: string;
  onSelectedPaintCodeChange: (code: string) => void;
  replaceFromCode: string;
  replaceToCode: string;
  onReplaceFromCodeChange: (code: string) => void;
  onReplaceToCodeChange: (code: string) => void;
  onApplyReplace: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
};

export default function PatternEditorToolbar({
  selectedTool,
  onToolChange,
  selectedPaintCode,
  onSelectedPaintCodeChange,
  replaceFromCode,
  replaceToCode,
  onReplaceFromCodeChange,
  onReplaceToCodeChange,
  onApplyReplace,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: PatternEditorToolbarProps) {
  const selectedPaintColor =
    MARD_PALETTE.find((c) => c.code === selectedPaintCode) || MARD_PALETTE[0];

  const sortedPalette = [...MARD_PALETTE].sort(comparePaletteCode);

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-xl font-semibold text-neutral-800">
        图纸编辑
      </h2>

      <div className="space-y-5">
        <div>
          <div className="mb-2 text-sm font-medium text-neutral-700">工具</div>
          <div className="flex flex-wrap gap-2">
            <ToolbarButton
              active={selectedTool === "paint"}
              onClick={() => onToolChange("paint")}
            >
              上色
            </ToolbarButton>
            <ToolbarButton
              active={selectedTool === "erase"}
              onClick={() => onToolChange("erase")}
            >
              删色
            </ToolbarButton>
            <ToolbarButton
              active={selectedTool === "eyedropper"}
              onClick={() => onToolChange("eyedropper")}
            >
              取色器
            </ToolbarButton>
            <ToolbarButton onClick={onUndo} disabled={!canUndo}>
              返回上一步
            </ToolbarButton>
            <ToolbarButton onClick={onRedo} disabled={!canRedo}>
              下一步
            </ToolbarButton>
          </div>
        </div>

        <div>
          <div className="mb-2 text-sm font-medium text-neutral-700">当前画笔颜色</div>
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 min-w-[72px] items-center justify-center rounded-xl border border-neutral-200 px-3 text-sm font-semibold"
              style={{
                backgroundColor: selectedPaintColor.hex,
                color: getContrastingTextColor(selectedPaintColor.hex),
              }}
            >
              {selectedPaintColor.code}
            </div>

            <select
              value={selectedPaintCode}
              onChange={(e) => onSelectedPaintCodeChange(e.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            >
              {sortedPalette.map((color) => (
                <option key={color.code} value={color.code}>
                  {color.code}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="mb-2 text-sm font-medium text-neutral-700">批量换色</div>
          <div className="space-y-2">
            <select
              value={replaceFromCode}
              onChange={(e) => onReplaceFromCodeChange(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            >
              {sortedPalette.map((color) => (
                <option key={`from-${color.code}`} value={color.code}>
                  从 {color.code}
                </option>
              ))}
            </select>

            <div className="text-center text-sm text-neutral-500">→</div>

            <select
              value={replaceToCode}
              onChange={(e) => onReplaceToCodeChange(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            >
              {sortedPalette.map((color) => (
                <option key={`to-${color.code}`} value={color.code}>
                  到 {color.code}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onApplyReplace}
              className="w-full rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
            >
              批量替换
            </button>
          </div>
        </div>

        <div className="grid max-h-52 grid-cols-4 gap-2 overflow-auto rounded-xl border border-neutral-200 p-3">
          {sortedPalette.map((color) => (
            <button
              key={color.code}
              type="button"
              onClick={() => onSelectedPaintCodeChange(color.code)}
              className="rounded-lg border px-2 py-2 text-xs font-semibold"
              style={{
                backgroundColor: color.hex,
                color: getContrastingTextColor(color.hex),
                borderColor:
                  selectedPaintCode === color.code ? "#111827" : "rgba(0,0,0,0.08)",
                outline: selectedPaintCode === color.code ? "2px solid #111827" : "none",
              }}
              title={color.code}
            >
              {color.code}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function ToolbarButton({
  children,
  active,
  disabled,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-xl px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400"
      style={{
        backgroundColor: active ? "#111827" : "#f5f5f5",
        color: active ? "#ffffff" : "#111827",
      }}
    >
      {children}
    </button>
  );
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