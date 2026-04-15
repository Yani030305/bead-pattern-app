"use client";

type IntensitySliderProps = {
  gridWidth: number;
  colorMerge: number;
  onGridWidthChange: (value: number) => void;
  onColorMergeChange: (value: number) => void;
};

export default function IntensitySlider({
  gridWidth,
  colorMerge,
  onGridWidthChange,
  onColorMergeChange,
}: IntensitySliderProps) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="space-y-6">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-lg font-semibold text-neutral-800">网格宽度</span>
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-sm font-medium text-neutral-700">
              {gridWidth}
            </span>
          </div>

          <input
            type="range"
            min={20}
            max={100}
            step={1}
            value={gridWidth}
            onChange={(e) => onGridWidthChange(Number(e.target.value))}
            className="w-full"
          />

          <div className="mt-2 flex justify-between text-xs text-neutral-500">
            <span>粗</span>
            <span>细</span>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-lg font-semibold text-neutral-800">颜色合并</span>
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-sm font-medium text-neutral-700">
              {colorMerge}
            </span>
          </div>

          <input
            type="range"
            min={8}
            max={60}
            step={1}
            value={colorMerge}
            onChange={(e) => onColorMergeChange(Number(e.target.value))}
            className="w-full"
          />

          <div className="mt-2 flex justify-between text-xs text-neutral-500">
            <span>少</span>
            <span>多</span>
          </div>
        </div>
      </div>
    </section>
  );
}