"use client";

import { exportPatternToPng } from "@/lib/pattern-export";
import { PatternResult } from "@/lib/types";

type ExportPatternButtonProps = {
  pattern: PatternResult | null;
};

export default function ExportPatternButton({
  pattern,
}: ExportPatternButtonProps) {
  const handleExport = () => {
    if (!pattern) return;
    exportPatternToPng(pattern, "bead-pattern.png");
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={!pattern}
      className="w-full rounded-xl bg-white px-4 py-3 text-sm font-medium text-neutral-900 shadow-sm ring-1 ring-neutral-200 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400"
    >
      导出整张标准图纸 PNG
    </button>
  );
}