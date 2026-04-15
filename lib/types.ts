export type ImageMode = "photo" | "illustration";

export type Step1Mode =
  | "original"
  | "ai-photo-simplify"
  | "ai-illustration-simplify"
  | "custom-prompt";

export type MardColor = {
  code: string;
  hex: string;
  rgb: { r: number; g: number; b: number };
  textColor: string;
};

export type PatternCell = {
  x: number;
  y: number;
  colorCode: string;
  hex: string;
  isOutside?: boolean;
};

export type PaletteCount = {
  code: string;
  hex: string;
  count: number;
};

export type PatternResult = {
  width: number;
  height: number;
  cells: PatternCell[][];
  paletteCounts: PaletteCount[];
};