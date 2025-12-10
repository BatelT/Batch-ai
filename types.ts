export interface CsvData {
  headers: string[];
  rows: Record<string, string>[];
}

export interface GeneratedImage {
  id: string;
  prompt: string;
  base64Url: string;
  timestamp: number;
  params: Record<string, string>;
  model: string;
}

export interface GenerationConfig {
  promptTemplate: string;
  maxIterations: number;
}

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}