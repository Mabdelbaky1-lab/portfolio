export type CardType = 'employee' | 'student' | 'visitor';

export type BackgroundColor = 'white' | 'light_gray' | 'light_blue';

export type InspectionStatus = 'accepted' | 'review' | 'rejected';

export interface InspectionSettings {
  cardType: CardType;
  targetBackground: BackgroundColor;
  minWidth: number;
  minHeight: number;
}

export interface LocalMetrics {
  width: number;
  height: number;
  fileSizeBytes: number;
  aspectRatio: number;
  aspectRatioLabel: string;
  averageBrightness: number; // 0 to 255
  meetsResolution: boolean;
  isTooDark: boolean;
  isTooBright: boolean;
}

export interface BoundingBox {
  /** Relative percentages from 0 to 100 */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GeminiAnalysisResult {
  faceCount: number;
  isCenteredAndStraight: boolean;
  eyesVisibleAndOpen: boolean;
  hasSunglassesOrObstruction: boolean;
  backgroundPlainAndMatches: boolean;
  lightingQuality: 'ممتازة' | 'جيدة' | 'مقبولة' | 'ضعيفة' | 'قاسية';
  sharpnessQuality: 'واضحة' | 'مقبولة' | 'ضبابية';
  boundingBox: BoundingBox | null;
  status: InspectionStatus;
  confidence: number; // 0 to 100
  notes: string[];
  recommendation: string;
}

export type PhotoLifecycle = 'pending' | 'analyzing' | 'done' | 'error';

export interface PhotoItem {
  id: string;
  file: File;
  fileName: string;
  previewUrl: string;
  isDemo?: boolean;
  demoLabel?: string;
  localMetrics: LocalMetrics;
  lifecycle: PhotoLifecycle;
  analysis?: GeminiAnalysisResult;
  finalStatus?: InspectionStatus;
  errorMessage?: string;
  croppedDataUrl?: string;
  croppedBlob?: Blob;
}

export const CARD_TYPE_LABELS: Record<CardType, string> = {
  employee: 'موظف',
  student: 'طالب',
  visitor: 'زائر',
};

export const BACKGROUND_LABELS: Record<BackgroundColor, string> = {
  white: 'أبيض',
  light_gray: 'رمادي فاتح',
  light_blue: 'أزرق فاتح',
};

export const STATUS_LABELS: Record<InspectionStatus, string> = {
  accepted: 'مقبولة',
  review: 'تحتاج مراجعة',
  rejected: 'مرفوضة',
};
