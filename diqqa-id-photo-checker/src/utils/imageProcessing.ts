import JSZip from 'jszip';
import {
  BACKGROUND_LABELS,
  CARD_TYPE_LABELS,
  STATUS_LABELS,
  type BoundingBox,
  type GeminiAnalysisResult,
  type InspectionSettings,
  type InspectionStatus,
  type LocalMetrics,
  type PhotoItem,
} from '../types/inspection';

const DEMO_VALID_URL = '/src/assets/images/demo_valid_portrait_1797782157310.jpg';
const DEMO_BUSY_URL = '/src/assets/images/demo_busy_portrait_1797782157498.jpg';
const DEMO_LOWRES_URL = '/src/assets/images/demo_lowres_portrait_1797782156354.jpg';

export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

function computeGcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x || 1;
}

export function formatAspectRatio(width: number, height: number): string {
  const ratio = width / Math.max(height, 1);
  if (Math.abs(ratio - 0.75) < 0.04) return '3:4';
  if (Math.abs(ratio - 1) < 0.04) return '1:1';
  if (Math.abs(ratio - 0.8) < 0.04) return '4:5';
  if (Math.abs(ratio - 1.33) < 0.04) return '4:3';
  if (Math.abs(ratio - 1.77) < 0.05) return '16:9';
  if (Math.abs(ratio - 0.5625) < 0.04) return '9:16';
  const g = computeGcd(width, height);
  const w = Math.round(width / g);
  const h = Math.round(height / g);
  if (w <= 20 && h <= 20) return `${w}:${h}`;
  return `${ratio.toFixed(2)}:1`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} بايت`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} ك.ب`;
  return `${(kb / 1024).toFixed(2)} م.ب`;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('تعذّر قراءة ملف الصورة.'));
    img.src = src;
  });
}

export async function measureLocalMetrics(
  file: File,
  previewUrl: string,
  minWidth: number,
  minHeight: number
): Promise<LocalMetrics> {
  const img = await loadImageElement(previewUrl);
  const width = img.naturalWidth;
  const height = img.naturalHeight;

  const sampleSize = 64;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d');
  let averageBrightness = 128;

  if (ctx) {
    ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
    const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);
    let total = 0;
    const pixels = sampleSize * sampleSize;
    for (let i = 0; i < data.length; i += 4) {
      total += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }
    averageBrightness = total / pixels;
  }

  return {
    width,
    height,
    fileSizeBytes: file.size,
    aspectRatio: width / Math.max(height, 1),
    aspectRatioLabel: formatAspectRatio(width, height),
    averageBrightness: Math.round(averageBrightness),
    meetsResolution: width >= minWidth && height >= minHeight,
    isTooDark: averageBrightness < 70,
    isTooBright: averageBrightness > 238,
  };
}

export async function preparePayloadBase64(previewUrl: string, originalMime: string): Promise<{
  base64: string;
  mimeType: string;
}> {
  const img = await loadImageElement(previewUrl);
  const maxDim = 1024;
  let targetW = img.naturalWidth;
  let targetH = img.naturalHeight;

  if (targetW > maxDim || targetH > maxDim) {
    const scale = maxDim / Math.max(targetW, targetH);
    targetW = Math.round(targetW * scale);
    targetH = Math.round(targetH * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('تعذّر تجهيز الصورة للتحليل.');
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const mimeType = originalMime === 'image/png' ? 'image/png' : 'image/jpeg';
  const dataUrl = canvas.toDataURL(mimeType, 0.88);
  const base64 = dataUrl.split(',')[1] ?? '';
  return { base64, mimeType };
}

export async function cropPhotoToIdRatio(
  previewUrl: string,
  boundingBox: BoundingBox | null
): Promise<{ dataUrl: string; blob: Blob }> {
  const img = await loadImageElement(previewUrl);
  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  const targetRatio = 3 / 4;

  let cropX = 0;
  let cropY = 0;
  let cropW = srcW;
  let cropH = srcH;

  if (boundingBox && boundingBox.width > 5 && boundingBox.height > 5) {
    const faceX = (boundingBox.x / 100) * srcW;
    const faceY = (boundingBox.y / 100) * srcH;
    const faceW = (boundingBox.width / 100) * srcW;
    const faceH = (boundingBox.height / 100) * srcH;
    const faceCenterX = faceX + faceW / 2;

    // Classic ID framing: face height occupies ~48-55% of card frame height
    cropH = Math.min(srcH, Math.max(faceH * 2.05, Math.min(srcH, srcW / targetRatio) * 0.65));
    cropW = cropH * targetRatio;

    if (cropW > srcW) {
      cropW = srcW;
      cropH = cropW / targetRatio;
    }

    // Leave generous headroom above face top (~28% of top margin above head)
    const desiredTop = faceY - cropH * 0.21;
    cropX = faceCenterX - cropW / 2;
    cropY = desiredTop;

    cropX = Math.max(0, Math.min(srcW - cropW, cropX));
    cropY = Math.max(0, Math.min(srcH - cropH, cropY));
  } else {
    // Center 3:4 crop fallback
    if (srcW / srcH > targetRatio) {
      cropH = srcH;
      cropW = cropH * targetRatio;
      cropX = (srcW - cropW) / 2;
      cropY = 0;
    } else {
      cropW = srcW;
      cropH = cropW / targetRatio;
      cropX = 0;
      cropY = Math.max(0, (srcH - cropH) * 0.25);
    }
  }

  const outW = Math.max(600, Math.min(1200, Math.round(cropW)));
  const outH = Math.round(outW / targetRatio);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('تعذّر قص الصورة بمقاس البطاقة.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, outW, outH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, outW, outH);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.94);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('تعذّر حفظ الصورة المقصوصة.'));
      },
      'image/jpeg',
      0.94
    );
  });

  return { dataUrl, blob };
}

async function fetchAssetAsFile(
  url: string,
  fileName: string,
  downscaleTo?: { width: number; height: number }
): Promise<File> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`تعذّر تحميل الصورة التجريبية: ${fileName}`);
  }
  const originalBlob = await res.blob();

  if (!downscaleTo) {
    return new File([originalBlob], fileName, { type: originalBlob.type || 'image/jpeg' });
  }

  // Downscale image intentionally so the local resolution check triggers authentically
  const objUrl = URL.createObjectURL(originalBlob);
  try {
    const img = await loadImageElement(objUrl);
    const canvas = document.createElement('canvas');
    canvas.width = downscaleTo.width;
    canvas.height = downscaleTo.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return new File([originalBlob], fileName, { type: 'image/jpeg' });
    }
    ctx.drawImage(img, 0, 0, downscaleTo.width, downscaleTo.height);
    const smallBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('تعذّر تصغير الصورة التجريبية'))),
        'image/jpeg',
        0.78
      );
    });
    return new File([smallBlob], fileName, { type: 'image/jpeg' });
  } finally {
    URL.revokeObjectURL(objUrl);
  }
}

export async function loadDemoFiles(): Promise<Array<{ file: File; demoLabel: string }>> {
  const [validFile, busyFile, lowResFile] = await Promise.all([
    fetchAssetAsFile(DEMO_VALID_URL, 'employee_good_white_bg.jpg'),
    fetchAssetAsFile(DEMO_BUSY_URL, 'visitor_busy_sunglasses.jpg'),
    fetchAssetAsFile(DEMO_LOWRES_URL, 'student_lowres_dim.jpg', { width: 320, height: 426 }),
  ]);

  return [
    { file: validFile, demoLabel: 'نموذج صالح — خلفية بيضاء' },
    { file: busyFile, demoLabel: 'نموذج مزدحم — نظارة شمسية' },
    { file: lowResFile, demoLabel: 'نموذج منخفض الدقة — إضاءة ضعيفة' },
  ];
}

export function mergeStatusWithLocalRules(
  analysis: GeminiAnalysisResult,
  metrics: LocalMetrics,
  settings: InspectionSettings
): { finalStatus: InspectionStatus; notes: string[] } {
  const notes = [...analysis.notes];
  let finalStatus: InspectionStatus = analysis.status;

  if (!metrics.meetsResolution) {
    const resMsg = `الدقة المحلية (\u2066${metrics.width} × ${metrics.height}\u2069 بكسل) أقل من الحد الأدنى المطلوب (\u2066${settings.minWidth} × ${settings.minHeight}\u2069 بكسل).`;
    if (!notes.some((n) => n.includes('بكسل') || n.includes('الدقة'))) {
      notes.unshift(resMsg);
    }
    if (metrics.width < settings.minWidth * 0.8 || metrics.height < settings.minHeight * 0.8) {
      finalStatus = 'rejected';
    } else if (finalStatus === 'accepted') {
      finalStatus = 'review';
    }
  }

  if (metrics.isTooDark && !notes.some((n) => n.includes('مظلم') || n.includes('إضاءة ضعيفة'))) {
    notes.push(`متوسط السطوع منخفض جدًا (${metrics.averageBrightness}/255)، قد تبدو الصورة داكنة عند الطباعة.`);
    if (finalStatus === 'accepted') finalStatus = 'review';
  }

  if (analysis.hasSunglassesOrObstruction || analysis.faceCount === 0) {
    finalStatus = 'rejected';
  }

  return { finalStatus, notes };
}

export async function downloadBlob(blob: Blob, fileName: string): Promise<void> {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function sanitizeBaseName(fileName: string): string {
  return fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[^\p{L}\p{N}_-]+/gu, '_')
    .replace(/^_+|_+$/g, '') || 'photo';
}

export async function downloadAcceptedZip(
  items: PhotoItem[],
  settings: InspectionSettings
): Promise<void> {
  const accepted = items.filter((item) => item.finalStatus === 'accepted' && item.croppedBlob);
  if (accepted.length === 0) return;

  const zip = new JSZip();
  const folder = zip.folder(`deqqa_${settings.cardType}_ready`);
  if (!folder) return;

  accepted.forEach((item, idx) => {
    const index = String(idx + 1).padStart(2, '0');
    const cleanName = sanitizeBaseName(item.fileName);
    if (item.croppedBlob) {
      folder.file(`${index}_${cleanName}_3x4.jpg`, item.croppedBlob);
    }
  });

  const blob = await zip.generateAsync({ type: 'blob' });
  await downloadBlob(blob, `deqqa_id_photos_${settings.cardType}_${new Date().toISOString().slice(0, 10)}.zip`);
}

function csvCell(value: string | number): string {
  const text = String(value ?? '').replace(/"/g, '""');
  return `"${text}"`;
}

export async function exportReportCsv(items: PhotoItem[]): Promise<void> {
  const headers = ['اسم الملف', 'الحالة', 'نسبة الثقة', 'الأبعاد', 'حجم الملف', 'الملاحظات', 'التوصية'];
  const rows = items.map((item) => {
    const statusText = item.finalStatus
      ? STATUS_LABELS[item.finalStatus]
      : item.lifecycle === 'error'
      ? 'خطأ في الفحص'
      : 'قيد الانتظار';
    const confidence = item.analysis ? `${item.analysis.confidence}%` : '-';
    const dims = `${item.localMetrics.width} × ${item.localMetrics.height}`;
    const size = formatBytes(item.localMetrics.fileSizeBytes);
    const notes = item.analysis?.notes.join(' | ') || item.errorMessage || '-';
    const rec = item.analysis?.recommendation || '-';
    return [
      csvCell(item.fileName),
      csvCell(statusText),
      csvCell(confidence),
      csvCell(dims),
      csvCell(size),
      csvCell(notes),
      csvCell(rec),
    ].join(',');
  });

  // Prefix UTF-8 BOM so Microsoft Excel renders Arabic cleanly
  const csvContent = `\uFEFF${headers.map(csvCell).join(',')}\n${rows.join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  await downloadBlob(blob, `deqqa_report_${new Date().toISOString().slice(0, 10)}.csv`);
}

export function buildReplacementMessage(item: PhotoItem, settings: InspectionSettings): string {
  const cardLabel = CARD_TYPE_LABELS[settings.cardType];
  const bgLabel = BACKGROUND_LABELS[settings.targetBackground];
  const reasons = item.analysis?.notes?.length
    ? item.analysis.notes.map((r) => `- ${r}`).join('\n')
    : !item.localMetrics.meetsResolution
    ? `- دقة الصورة منخفضة (\u2066${item.localMetrics.width} × ${item.localMetrics.height}\u2069 بكسل).`
    : '- الصورة لا تطابق معايير الطباعة المطلوبة.';

  return `السلام عليكم ورحمة الله،
نرجو التكرم بإرسال صورة بديلة لطباعة بطاقة (${cardLabel})، وذلك لأن الصورة المرسلة (${item.fileName}) غير مناسبة للطباعة للأسباب التالية:
${reasons}

مواصفات الصورة المطلوبة:
• خلفية سادة بلون ${bgLabel} بدون أي عناصر أو أشخاص.
• دقة لا تقل عن \u2066${settings.minWidth} × ${settings.minHeight}\u2069 بكسل (تصوير مباشر بدون قص شديد).
• الوجه في المنتصف ومستقيم، والعينان ظاهرتان ومفتوحتان بدون نظارة شمسية.
• إضاءة متوازنة ووضوح جيد بدون ضبابية أو ظلال قاسية.

شكرًا لتعاونكم، وفريق إصدار البطاقات جاهز لاستلام الصورة الجديدة فور توفرها.`;
}
