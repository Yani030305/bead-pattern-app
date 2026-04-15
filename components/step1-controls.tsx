"use client";

import { Step1Mode } from "@/lib/types";

type Step1ControlsProps = {
  step1Mode: Step1Mode;
  customPrompt: string;
  revisionPrompt: string;
  onStep1ModeChange: (value: Step1Mode) => void;
  onCustomPromptChange: (value: string) => void;
  onRevisionPromptChange: (value: string) => void;
  onGenerateStep1: () => void;
  isGenerating: boolean;
  disabled?: boolean;
};

export default function Step1Controls({
  step1Mode,
  customPrompt,
  revisionPrompt,
  onStep1ModeChange,
  onCustomPromptChange,
  onRevisionPromptChange,
  onGenerateStep1,
  isGenerating,
  disabled,
}: Step1ControlsProps) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-xl font-semibold text-neutral-800">
        Step 1：AI 简化 / 风格化
      </h2>

      <div className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-neutral-700">
            处理方式
          </label>
          <select
            value={step1Mode}
            onChange={(e) => onStep1ModeChange(e.target.value as Step1Mode)}
            className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-800 outline-none"
            disabled={disabled}
          >
            <option value="original">直接使用原图</option>
            <option value="ai-photo-simplify">AI 简化（照片）</option>
            <option value="ai-illustration-simplify">AI 简化（插画）</option>
            <option value="custom-prompt">自定义 prompt</option>
          </select>
        </div>

        {step1Mode === "custom-prompt" && (
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-700">
              自定义 prompt
            </label>
            <textarea
              value={customPrompt}
              onChange={(e) => onCustomPromptChange(e.target.value)}
              placeholder="例如：将图片简化成适合拼拼豆豆制作的风格，主体清晰，背景干净，颜色减少，轮廓明确"
              rows={4}
              className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-800 outline-none"
              disabled={disabled}
            />
          </div>
        )}

        <div>
          <label className="mb-2 block text-sm font-medium text-neutral-700">
            调整指令（可选）
          </label>
          <textarea
            value={revisionPrompt}
            onChange={(e) => onRevisionPromptChange(e.target.value)}
            placeholder="例如：保留人物五官，减少背景细节，让颜色更少一些"
            rows={3}
            className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-800 outline-none"
            disabled={disabled}
          />
        </div>

        <button
          onClick={onGenerateStep1}
          disabled={disabled || isGenerating}
          className="w-full rounded-xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
        >
          {isGenerating ? "预览图生成中..." : "生成预览图"}
        </button>
      </div>
    </section>
  );
}