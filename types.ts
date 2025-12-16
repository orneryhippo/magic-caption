export interface MemeText {
  id: string;
  content: string;
  x: number;
  y: number;
  color: string;
  fontSize: number;
  isDragging?: boolean;
}

export interface Template {
  id: string;
  url: string;
  name: string;
}

export interface AnalysisResult {
  text: string;
  raw: any;
}

export enum AppMode {
  GENERATOR = 'GENERATOR',
  EDITOR = 'EDITOR', // Nano Banana
  ANALYSIS = 'ANALYSIS', // Gemini 3 Pro
}
