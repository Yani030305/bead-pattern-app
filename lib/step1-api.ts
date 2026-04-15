import { Step1Mode } from "./types";

type GenerateStep1ImageParams = {
  imageDataUrl: string;
  step1Mode: Step1Mode;
  customPrompt: string;
  revisionPrompt: string;
};

type Step1ApiResponse = {
  success: boolean;
  imageUrl?: string;
  error?: string;
};

export async function generateStep1Image({
  imageDataUrl,
  step1Mode,
  customPrompt,
  revisionPrompt,
}: GenerateStep1ImageParams): Promise<string> {
  const response = await fetch("/api/step1-generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      imageDataUrl,
      step1Mode,
      customPrompt,
      revisionPrompt,
    }),
  });

  const data = (await response.json()) as Step1ApiResponse;

  if (!response.ok || !data.success || !data.imageUrl) {
    throw new Error(data.error || "Step 1 API 调用失败");
  }

  return data.imageUrl;
}