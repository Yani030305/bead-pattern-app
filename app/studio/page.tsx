"use client";

import { useState } from "react";
import ExportPatternButton from "@/components/export-pattern-button";
import ImageUploader from "@/components/image-uploader";
import IntensitySlider from "@/components/intensity-slider";
import PaletteSummary from "@/components/palette-summary";
import PatternEditorToolbar from "@/components/pattern-editor-toolbar";
import PatternPreview from "@/components/pattern-preview";
import Step1Controls from "@/components/step1-controls";
import { fileToDataUrl } from "@/lib/file-utils";
import { generatePatternFromImage } from "@/lib/image-processing";
import {
  clonePattern,
  EditorTool,
  eraseCell,
  paintCell,
  replaceColor,
} from "@/lib/pattern-editor";
import { generateStep1Image } from "@/lib/step1-api";
import { PatternResult, Step1Mode } from "@/lib/types";

export default function StudioPage() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [originalImageDataUrl, setOriginalImageDataUrl] = useState<string | null>(
    null
  );

  const [step1Mode, setStep1Mode] = useState<Step1Mode>("original");
  const [customPrompt, setCustomPrompt] = useState("");
  const [revisionPrompt, setRevisionPrompt] = useState("");
  const [step1ImageUrl, setStep1ImageUrl] = useState<string | null>(null);

  const [gridWidth, setGridWidth] = useState(50);
  const [colorMerge, setColorMerge] = useState(30);
  const [pattern, setPattern] = useState<PatternResult | null>(null);

  const [editablePattern, setEditablePattern] = useState<PatternResult | null>(
    null
  );
  const [history, setHistory] = useState<PatternResult[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const [selectedPaletteCode, setSelectedPaletteCode] = useState<string | null>(
    null
  );

  const [selectedTool, setSelectedTool] = useState<EditorTool>("paint");
  const [selectedPaintCode, setSelectedPaintCode] = useState("H7");
  const [replaceFromCode, setReplaceFromCode] = useState("H1");
  const [replaceToCode, setReplaceToCode] = useState("H2");

  const [isGeneratingStep1, setIsGeneratingStep1] = useState(false);
  const [isGeneratingStep2, setIsGeneratingStep2] = useState(false);

  const displayPattern = editablePattern || pattern;

  const resetStep2State = () => {
    setPattern(null);
    setEditablePattern(null);
    setHistory([]);
    setHistoryIndex(-1);
    setSelectedPaletteCode(null);
  };

  const handleGenerateStep1 = async () => {
    if (!originalImageDataUrl) return;

    try {
      setIsGeneratingStep1(true);
      resetStep2State();

      const resultUrl = await generateStep1Image({
        imageDataUrl: originalImageDataUrl,
        step1Mode,
        customPrompt,
        revisionPrompt,
      });

      setStep1ImageUrl(resultUrl);
    } catch (error) {
      console.error(error);
      alert("预览图生成失败，请重试");
    } finally {
      setIsGeneratingStep1(false);
    }
  };

  const handleGenerateStep2 = async () => {
    const sourceUrl = step1ImageUrl || originalImageUrl;
    if (!sourceUrl) return;

    try {
      setIsGeneratingStep2(true);

      const result = await generatePatternFromImage(
        sourceUrl,
        gridWidth,
        colorMerge,
        step1Mode === "ai-illustration-simplify" ? "illustration" : "photo"
      );

      setPattern(result);
      setEditablePattern(result);
      setHistory([clonePattern(result)]);
      setHistoryIndex(0);
      setSelectedPaletteCode(null);
    } catch (error) {
      console.error("Step 2 error:", error);

      let message = "未知错误";

      if (error instanceof Error) {
        message = error.message;
      } else if (typeof error === "string") {
        message = error;
      } else {
        try {
          message = JSON.stringify(error);
        } catch {
          message = String(error);
        }
      }

      alert(`图纸生成失败：${message}`);
    } finally {
      setIsGeneratingStep2(false);
    }
  };

  const commitPattern = (nextPattern: PatternResult) => {
    if (!editablePattern) return;
    if (nextPattern === editablePattern) return;

    const trimmed = history.slice(0, historyIndex + 1);
    const nextHistory = [...trimmed, clonePattern(nextPattern)];

    setEditablePattern(nextPattern);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
  };

  const handleCellEdit = (x: number, y: number) => {
    if (!editablePattern) return;

    if (selectedTool === "paint") {
      const next = paintCell(editablePattern, x, y, selectedPaintCode);
      commitPattern(next);
      return;
    }

    if (selectedTool === "erase") {
      const next = eraseCell(editablePattern, x, y);
      commitPattern(next);
      return;
    }

    if (selectedTool === "eyedropper") {
      const code = editablePattern.cells[y]?.[x]?.colorCode;
      if (code) {
        setSelectedPaintCode(code);
        setSelectedTool("paint");
      }
    }
  };

  const handleApplyReplace = () => {
    if (!editablePattern) return;
    const next = replaceColor(editablePattern, replaceFromCode, replaceToCode);
    commitPattern(next);
  };

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const prevIndex = historyIndex - 1;
    setHistoryIndex(prevIndex);
    setEditablePattern(clonePattern(history[prevIndex]));
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIndex = historyIndex + 1;
    setHistoryIndex(nextIndex);
    setEditablePattern(clonePattern(history[nextIndex]));
  };

  return (
    <main className="min-h-screen bg-neutral-100 p-6 xl:p-8">
      <div className="mx-auto max-w-[1800px]">
        <h1 className="mb-8 text-3xl font-bold text-neutral-900">
          拼拼豆豆图纸生成器
        </h1>

        <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)] 2xl:grid-cols-[340px_minmax(0,1fr)]">
          <div className="space-y-6">
            <ImageUploader
              imageUrl={originalImageUrl}
              onImageChange={async (file, url) => {
                setUploadedFile(file);
                setOriginalImageUrl(url);

                const dataUrl = await fileToDataUrl(file);
                setOriginalImageDataUrl(dataUrl);

                setStep1ImageUrl(null);
                resetStep2State();
              }}
            />

            <Step1Controls
              step1Mode={step1Mode}
              customPrompt={customPrompt}
              revisionPrompt={revisionPrompt}
              onStep1ModeChange={(value) => {
                setStep1Mode(value);
                setStep1ImageUrl(null);
                resetStep2State();
              }}
              onCustomPromptChange={(value) => {
                setCustomPrompt(value);
                setStep1ImageUrl(null);
                resetStep2State();
              }}
              onRevisionPromptChange={(value) => {
                setRevisionPrompt(value);
                setStep1ImageUrl(null);
                resetStep2State();
              }}
              onGenerateStep1={handleGenerateStep1}
              isGenerating={isGeneratingStep1}
              disabled={!originalImageUrl}
            />

            <IntensitySlider
              gridWidth={gridWidth}
              colorMerge={colorMerge}
              onGridWidthChange={setGridWidth}
              onColorMergeChange={setColorMerge}
            />

            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-semibold text-neutral-800">
                生成图纸
              </h2>

              <div className="space-y-3">
                <button
                  onClick={handleGenerateStep2}
                  disabled={
                    (!step1ImageUrl && !originalImageUrl) || isGeneratingStep2
                  }
                  className="w-full rounded-xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
                >
                  {isGeneratingStep2 ? "图纸生成中..." : "生成拼拼豆豆图纸"}
                </button>

                <ExportPatternButton pattern={displayPattern} />
              </div>

              <p className="mt-3 text-xs text-neutral-500">
                当前图纸生成默认优先使用预览图；如果还没生成预览图，则直接使用原图。
              </p>
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-semibold text-neutral-800">
                当前状态
              </h2>
              <div className="space-y-2 text-sm text-neutral-700">
                <p>{originalImageUrl ? "✅ 已上传原图" : "⬜ 尚未上传原图"}</p>
                <p>{step1ImageUrl ? "✅ 预览图已生成" : "⬜ 预览图尚未生成"}</p>
                <p>{displayPattern ? "✅ 图纸已生成" : "⬜ 图纸尚未生成"}</p>
                <p>当前预览图风格：{getStep1ModeLabel(step1Mode)}</p>
                <p>当前网格宽度：{gridWidth}</p>
                <p>当前颜色合并：{colorMerge}</p>
                {uploadedFile && (
                  <p className="pt-2 text-xs text-neutral-500">
                    当前文件：{uploadedFile.name}
                  </p>
                )}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-semibold text-neutral-800">
                预览图
              </h2>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                  <div className="mb-3 text-sm font-medium text-neutral-700">
                    原图
                  </div>
                  <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
                    {originalImageUrl ? (
                      <img
                        src={originalImageUrl}
                        alt="原图预览"
                        className="h-[300px] w-full object-contain"
                      />
                    ) : (
                      <div className="flex h-[300px] items-center justify-center text-sm text-neutral-400">
                        暂未上传原图
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                  <div className="mb-3 text-sm font-medium text-neutral-700">
                    预览图
                  </div>
                  <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
                    {step1ImageUrl ? (
                      <img
                        src={step1ImageUrl}
                        alt="预览图"
                        className="h-[300px] w-full object-contain"
                      />
                    ) : (
                      <div className="flex h-[300px] items-center justify-center text-sm text-neutral-400">
                        暂未生成预览图
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_260px] 2xl:grid-cols-[minmax(0,1.45fr)_280px]">
              <section className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-xl font-semibold text-neutral-800">
                  图纸预览
                </h2>

                <PatternPreview
                  pattern={displayPattern}
                  highlightedCode={selectedPaletteCode}
                  editable={true}
                  onCellClick={handleCellEdit}
                />

                <div className="mt-6">
                  <PaletteSummary
                    pattern={displayPattern}
                    selectedCode={selectedPaletteCode}
                    onSelectCode={setSelectedPaletteCode}
                  />
                </div>
              </section>

              <div className="h-fit xl:sticky xl:top-6">
                <PatternEditorToolbar
                  selectedTool={selectedTool}
                  onToolChange={setSelectedTool}
                  selectedPaintCode={selectedPaintCode}
                  onSelectedPaintCodeChange={setSelectedPaintCode}
                  replaceFromCode={replaceFromCode}
                  replaceToCode={replaceToCode}
                  onReplaceFromCodeChange={setReplaceFromCode}
                  onReplaceToCodeChange={setReplaceToCode}
                  onApplyReplace={handleApplyReplace}
                  onUndo={handleUndo}
                  onRedo={handleRedo}
                  canUndo={historyIndex > 0}
                  canRedo={
                    historyIndex >= 0 && historyIndex < history.length - 1
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function getStep1ModeLabel(mode: Step1Mode) {
  switch (mode) {
    case "original":
      return "直接使用原图";
    case "ai-photo-simplify":
      return "AI 简化（照片）";
    case "ai-illustration-simplify":
      return "AI 简化（插画）";
    case "custom-prompt":
      return "自定义 prompt";
    default:
      return mode;
  }
}