
export type TabType = 'create' | 'clothing' | 'food';
export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  type: TabType;
}

export interface FileData {
  base64: string;
  mime: string;
}

// FIX: Added RGB interface to resolve the missing export error in components/ui/RGBControls.tsx
export interface RGB {
  r: number;
  g: number;
  b: number;
}
