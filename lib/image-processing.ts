import { MARD_PALETTE } from "./mard-palette";
import { PatternResult } from "./types";

type ImageMode = "photo" | "illustration";

type PaletteColor = {
    code: string;
    hex: string;
    r: number;
    g: number;
    b: number;
};

const PALETTE: PaletteColor[] = MARD_PALETTE.map((color) => {
    const { r, g, b } = hexToRgb(color.hex);
    return {
        code: color.code,
        hex: color.hex,
        r,
        g,
        b,
    };
});

export async function generatePatternFromImage(
    sourceUrl: string,
    gridWidth: number,
    colorMerge: number,
    mode: ImageMode
): Promise<PatternResult> {
    const image = await loadImage(sourceUrl);

    const width = clamp(Math.round(gridWidth), 20, 100);
    const height = clamp(
        Math.round((image.naturalHeight / image.naturalWidth) * width),
        20,
        140
    );

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
        throw new Error("无法创建 canvas 上下文");
    }

    ctx.clearRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = mode === "photo";
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, 0, 0, width, height);

    const imageData = ctx.getImageData(0, 0, width, height);
    const pixels = imageData.data;

    const firstPassCodes: string[][] = Array.from({ length: height }, () =>
        Array.from({ length: width }, () => "H1")
    );

    const firstPassHex: string[][] = Array.from({ length: height }, () =>
        Array.from({ length: width }, () => "#ffffff")
    );

    const counts = new Map<string, number>();

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const index = (y * width + x) * 4;
            const r = pixels[index];
            const g = pixels[index + 1];
            const b = pixels[index + 2];
            const a = pixels[index + 3];

            const brightness = (r * 299 + g * 587 + b * 114) / 1000;
            
            const color =
                a < 16
                    ? findPaletteByCode("H1") || PALETTE[0]
                    :brightness >= 245
                    ? findPaletteByCode("H1") || PALETTE[0]
                    : findNearestPaletteColor(r, g, b);

            firstPassCodes[y][x] = color.code;
            firstPassHex[y][x] = color.hex;
            counts.set(color.code, (counts.get(color.code) || 0) + 1);
        }
    }

    const keptCodes = Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, clamp(Math.round(colorMerge), 2, 60))
        .map(([code]) => code);

    if (!keptCodes.includes("H1")) {
        keptCodes.unshift("H1");
    }

    const keptPalette = keptCodes
        .map((code) => findPaletteByCode(code))
        .filter(Boolean) as PaletteColor[];

    const mergedCodes: string[][] = Array.from({ length: height }, () =>
        Array.from({ length: width }, () => "H1")
    );

    const mergedHex: string[][] = Array.from({ length: height }, () =>
        Array.from({ length: width }, () => "#ffffff")
    );

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const original = findPaletteByCode(firstPassCodes[y][x]) || findPaletteByCode("H1")!;
            const merged = findNearestFromSubset(original.r, original.g, original.b, keptPalette);

            mergedCodes[y][x] = merged.code;
            mergedHex[y][x] = merged.hex;
        }
    }

    const finalCodes =
        mode === "illustration" ? mergedCodes : smoothCells(mergedCodes, mode);

    const finalHex = finalCodes.map((row) =>
        row.map((code) => findPaletteByCode(code)?.hex || "#ffffff")
    );

    const paletteCountMap = new Map<string, { hex: string; count: number }>();

    const cells = finalCodes.map((row, y) =>
        row.map((code, x) => {
            const hex = finalHex[y][x];

            paletteCountMap.set(code, {
                hex,
                count: (paletteCountMap.get(code)?.count || 0) + 1,
            });

            return {
                x,
                y,
                colorCode: code,
                hex,
            };
        })
    );

    const paletteCounts = Array.from(paletteCountMap.entries()).map(([code, value]) => ({
        code,
        hex: value.hex,
        count: value.count,
    }));

    return {
        width,
        height,
        cells,
        paletteCounts,
    };
}

function smoothCells(codes: string[][], mode: ImageMode) {
    const height = codes.length;
    const width = codes[0]?.length || 0;
    const result = codes.map((row) => [...row]);

    const threshold = mode === "illustration" ? 5 : 6;

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const bucket = new Map<string, number>();

            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    const code = codes[y + dy][x + dx];
                    bucket.set(code, (bucket.get(code) || 0) + 1);
                }
            }

            let bestCode = codes[y][x];
            let bestCount = 0;

            for (const [code, count] of bucket.entries()) {
                if (count > bestCount) {
                    bestCode = code;
                    bestCount = count;
                }
            }

            if (bestCount >= threshold) {
                result[y][x] = bestCode;
            }
        }
    }

    return result;
}

function findNearestPaletteColor(r: number, g: number, b: number) {
    let best = PALETTE[0];
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const color of PALETTE) {
        const distance = colorDistance(r, g, b, color.r, color.g, color.b);
        if (distance < bestDistance) {
            best = color;
            bestDistance = distance;
        }
    }

    return best;
}

function findNearestFromSubset(
    r: number,
    g: number,
    b: number,
    subset: PaletteColor[]
) {
    let best = subset[0];
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const color of subset) {
        const distance = colorDistance(r, g, b, color.r, color.g, color.b);
        if (distance < bestDistance) {
            best = color;
            bestDistance = distance;
        }
    }

    return best;
}

function colorDistance(
    r1: number,
    g1: number,
    b1: number,
    r2: number,
    g2: number,
    b2: number
) {
    const dr = r1 - r2;
    const dg = g1 - g2;
    const db = b1 - b2;

    return 0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db;
}

function findPaletteByCode(code: string) {
    return PALETTE.find((item) => item.code === code);
}

function clamp(value: number, min: number, max: number) {
    return Math.max(min, Math.min(max, value));
}

function hexToRgb(hex: string) {
    const normalized = hex.replace("#", "");
    const bigint = Number.parseInt(normalized, 16);

    if (normalized.length === 3) {
        const r = Number.parseInt(normalized[0] + normalized[0], 16);
        const g = Number.parseInt(normalized[1] + normalized[1], 16);
        const b = Number.parseInt(normalized[2] + normalized[2], 16);
        return { r, g, b };
    }

    return {
        r: (bigint >> 16) & 255,
        g: (bigint >> 8) & 255,
        b: bigint & 255,
    };
}

function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();

        if (!src.startsWith("data:")) {
            img.crossOrigin = "anonymous";
        }

        img.onload = () => resolve(img);

        img.onerror = () => {
            reject(new Error("图片加载失败，可能是图片地址无效、data URL 过大，或跨域限制"));
        };

        img.src = src;
    });
}