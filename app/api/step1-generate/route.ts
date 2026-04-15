import { NextRequest, NextResponse } from "next/server";
import type { Step1Mode } from "@/lib/types";

type DoubaoImageGenerationResponse = {
  data?: Array<{
    url?: string;
    b64_json?: string;
  }>;
  error?: {
    message?: string;
  };
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      imageDataUrl,
      step1Mode,
      customPrompt,
      revisionPrompt,
    }: {
      imageDataUrl?: string;
      step1Mode?: Step1Mode;
      customPrompt?: string;
      revisionPrompt?: string;
    } = body;

    if (!imageDataUrl) {
      return NextResponse.json(
        { success: false, error: "缺少 imageDataUrl" },
        { status: 400 }
      );
    }

    if (!step1Mode) {
      return NextResponse.json(
        { success: false, error: "缺少 step1Mode" },
        { status: 400 }
      );
    }

    const finalPrompt = buildStep1Prompt({
      step1Mode,
      customPrompt: customPrompt || "",
      revisionPrompt: revisionPrompt || "",
    });

    // 直接使用原图时，不走模型
    if (step1Mode === "original") {
      return NextResponse.json({
        success: true,
        imageUrl: imageDataUrl,
      });
    }

    const provider = process.env.STEP1_PROVIDER || "mock";

    let resultImageUrl = "";

    switch (provider) {
      case "mock":
        resultImageUrl = imageDataUrl;
        break;

      case "doubao":
        resultImageUrl = await generateWithDoubao({
          imageDataUrl,
          prompt: finalPrompt,
        });
        break;

      default:
        throw new Error(`Unsupported STEP1_PROVIDER: ${provider}`);
    }

    return NextResponse.json({
      success: true,
      imageUrl: resultImageUrl,
    });
  } catch (error) {
    console.error("step1-generate route error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "服务端处理 Step 1 请求失败",
      },
      { status: 500 }
    );
  }
}

function buildStep1Prompt({
  step1Mode,
  customPrompt,
  revisionPrompt,
}: {
  step1Mode: Step1Mode;
  customPrompt: string;
  revisionPrompt: string;
}) {
  let basePrompt = "";

  switch (step1Mode) {
    case "original":
      basePrompt = "Keep the original image unchanged.";
      break;

    case "ai-photo-simplify":
      basePrompt = `
Based on the uploaded image, transform the subject into a very simple flat cartoon illustration for bead-pattern conversion.

Requirements:
- keep the same person, pose, clothing color identity, and main recognizable facial features
- simplify the character into a clean 2D flat illustration
- use very few solid colors
- remove almost all shading, gradients, texture, reflections, and lighting effects
- use clear dark outlines around the character
- make the silhouette simple and readable
- simplify small details in hair, clothes, face, and accessories
- remove the background completely or replace it with plain pure white
- keep the image front-focused, centered, and easy to convert into pixel/bead art
- make the final result look like a simple sticker, children’s picture book character, or flat mascot illustration

Important constraints:
- no realistic rendering
- no painterly texture
- no soft shadow
- no blur
- no background objects
- no complicated color transitions
- no rich color layers
- no semi-realistic details
- prefer large clean color blocks
- prefer black outline and plain fill colors
`.trim();
      break;

    case "ai-illustration-simplify":
      basePrompt = `
Based on the uploaded image, generate a highly simplified flat 2D cartoon version suitable for bead-pattern conversion.

Requirements:
- preserve the main subject and overall pose
- convert the subject into a cute flat illustration
- use minimal color regions
- use solid fill colors only
- remove gradients, textures, and most shading
- use bold clean outlines
- simplify facial features and hair into large readable shapes
- simplify clothing into a few clean color blocks
- remove the background completely or use plain white background
- make the result look like a simple flat icon, sticker, or mascot

Important constraints:
- extremely simple color design
- very clean contour
- no complex details
- no realistic skin texture
- no lighting effects
- no detailed background
- prioritize bead-art friendliness over realism
`.trim();
      break;

    case "custom-prompt":
      basePrompt =
        customPrompt ||
        "Generate a very simple flat illustration for bead pattern generation.";
      break;

    default:
      basePrompt =
        "Generate a very simple flat illustration for bead pattern generation.";
  }

  if (revisionPrompt.trim()) {
    basePrompt += `

Additional instruction:
${revisionPrompt.trim()}
`;
  }

  basePrompt += `

Final style target:
very flat, very simple, few colors, bold outline, white background, bead-pattern friendly.
`;

  return basePrompt;
}

async function generateWithDoubao({
  imageDataUrl,
  prompt,
}: {
  imageDataUrl: string;
  prompt: string;
}) {
  const apiKey = process.env.DOUBAO_API_KEY;
  const baseUrl = process.env.DOUBAO_BASE_URL;
  const model = process.env.DOUBAO_MODEL;

  if (!apiKey) throw new Error("缺少 DOUBAO_API_KEY");
  if (!baseUrl) throw new Error("缺少 DOUBAO_BASE_URL");
  if (!model) throw new Error("缺少 DOUBAO_MODEL");

  const url = `${baseUrl}/images/generations`;

  const requestBody = {
    model,
    prompt,
    image: imageDataUrl,
    sequential_image_generation: "disabled",
    response_format: "url",
    size: "2K",
    stream: false,
    watermark: true,
  };

  console.log("Doubao model:", model);
  console.log("Doubao url:", url);
  console.log("Doubao prompt:", prompt);
  console.log("Doubao image length:", imageDataUrl.length);

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(requestBody),
  });

  const data = (await response.json()) as DoubaoImageGenerationResponse;

  if (!response.ok) {
    throw new Error(
      data?.error?.message || `Doubao 接口请求失败，状态码 ${response.status}`
    );
  }

  const imageUrl = data?.data?.[0]?.url;

  if (!imageUrl) {
    throw new Error("Doubao 返回结果中没有图片 URL");
  }

  const proxiedUrl = `/api/image-proxy?url=${encodeURIComponent(imageUrl)}`;
  console.log("Returning proxiedUrl:", proxiedUrl);

  return proxiedUrl;
}