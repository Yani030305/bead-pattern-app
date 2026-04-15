import { Step1Mode } from "./types";

type MockStep1Params = {
  originalImageUrl: string;
  step1Mode: Step1Mode;
  customPrompt: string;
  revisionPrompt: string;
};

export async function generateMockStep1Image({
  originalImageUrl,
  step1Mode,
}: MockStep1Params): Promise<string> {
  // 先模拟 AI 请求耗时
  await new Promise((resolve) => setTimeout(resolve, 900));

  // 当前阶段先返回原图 URL，等接真实 API 时替换这里
  // 但我们保留 mode 参数，后面可以无缝切换到真实接口
  switch (step1Mode) {
    case "original":
    case "ai-photo-simplify":
    case "ai-illustration-simplify":
    case "custom-prompt":
    default:
      return originalImageUrl;
  }
}