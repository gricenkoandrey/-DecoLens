export enum DesignStyle {
  Japandi = 'Japandi',
  Loft = 'Loft',
  Minimalism = 'Minimalism',
  Boho = 'Boho',
  Scandinavian = 'Scandinavian',
  Classic = 'Modern Classic',
  Auto = 'Auto (Сохранить стиль)'
}

export type Currency = 'RUB' | 'USD' | 'KZT' | 'EUR';

export interface ShoppingItem {
  name: string;
  price: number; // Changed to number for calculation
  currency: string; // 'RUB' | 'KZT' etc
  description: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  originalImage: string;
  generatedImage: string;
  totalCost: string;
  style: string;
}

export type AppState = 'splash' | 'landing' | 'capture' | 'preview' | 'processing' | 'result';