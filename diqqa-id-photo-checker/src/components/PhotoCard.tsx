import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Crop,
  Download,
  Loader2,
  RefreshCw,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import {
  STATUS_LABELS,
  type InspectionSettings,
  type InspectionStatus,
  type PhotoItem,
} from '../types/inspection';
import {
  buildReplacementMessage,
  downloadBlob,
  formatBytes,
} from '../utils/imageProcessing';

interface PhotoCardProps {
  item: PhotoItem;
  settings: InspectionSettings;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
  onPreviewCrop: (item: PhotoItem) => void;
  onNotify?: (message: string) => void;
}

const STATUS_STYLES: Record<
  InspectionStatus,
  {
    text: string;
    bg: string;
    border: string;
    bar: string;
    boxStroke: string;
    Icon: typeof CheckCircle2;
  }
> = {
  accepted: {
    text: 'text-emerald-800',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    bar: 'bg-emerald-600',
    boxStroke: '#16A34A',
    Icon: CheckCircle2,
  },
  review: {
    text: 'text-amber-800',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    bar: 'bg-amber-500',
    boxStroke: '#D97706',
    Icon: AlertTriangle,
  },
  rejected: {
    text: 'text-rose-800',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    bar: 'bg-rose-600',
    boxStroke: '#DC2626',
    Icon: XCircle,
  },
};

export default function PhotoCard({
  item,
  settings,
  onRetry,
  onRemove,
  onPreviewCrop,
  onNotify,
}: PhotoCardProps) {
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  const statusStyle = item.finalStatus ? STATUS_STYLES[item.finalStatus] : null;
  const StatusIcon = statusStyle?.Icon;

  const handleCopyMessage = async () => {
    const text = buildReplacementMessage(item, settings);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotify?.('تم نسخ رسالة طلب الصورة البديلة');
      setTimeout(() => setCopied(false), 2600);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      onNotify?.('تم نسخ رسالة طلب الصورة البديلة');
      setTimeout(() => setCopied(false), 2600);
    }
  };

  const handleDownloadCropped = async () => {
    if (!item.croppedBlob) return;
    const base = item.fileName.replace(/\.[^.]+$/, '');
    await downloadBlob(item.croppedBlob, `${base}_ready_3x4.jpg`);
    onNotify?.('تم تنزيل الصورة الجاهزة للطباعة بنجاح');
  };

  const bbox = item.analysis?.boundingBox;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors duration-200 hover:border-slate-300">
      {/* Thumbnail + Bounding Box */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-slate-100">
        {!imgError ? (
          <div className="relative mx-auto h-full w-full">
            <img
              src={item.previewUrl}
              alt={item.fileName}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-contain bg-slate-100"
            />
          </div>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-slate-400">
            <User className="h-10 w-10 stroke-[1.3]" />
            <span className="mt-1 text-xs">تعذّر عرض الصورة</span>
          </div>
        )}

        {/* Bounding Box Overlay drawn directly over image content frame */}
        {bbox && statusStyle && !imgError && (
          <BoundingBoxOverlay
            naturalWidth={item.localMetrics.width}
            naturalHeight={item.localMetrics.height}
            box={bbox}
            color={statusStyle.boxStroke}
          />
        )}

        {/* Analyzing overlay */}
        {item.lifecycle === 'analyzing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B1F3A]/60 text-white backdrop-blur-[2px]">
            <Loader2 className="h-7 w-7 animate-spin text-[#5EEAD4]" />
            <span className="mt-2.5 text-xs font-medium">جاري الفحص بالذكاء الاصطناعي...</span>
          </div>
        )}

        {/* Remove button */}
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={`إزالة ${item.fileName}`}
          className="absolute left-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-slate-600 shadow-sm transition-colors hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>

        {/* Status label (color + icon + explicit text) */}
        {item.finalStatus && statusStyle && StatusIcon && (
          <div
            className={`absolute right-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold shadow-sm ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
          >
            <StatusIcon className="h-3.5 w-3.5" />
            <span>{STATUS_LABELS[item.finalStatus]}</span>
          </div>
        )}

        {item.lifecycle === 'pending' && (
          <div className="absolute right-2.5 top-2.5 rounded-md border border-slate-200 bg-white/95 px-2.5 py-1 text-xs font-medium text-slate-700 shadow-sm">
            بانتظار الفحص
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="min-w-0">
          <h3 className="truncate font-display text-sm font-bold text-[#0B1F3A]" title={item.fileName}>
            {item.fileName}
          </h3>
          {item.demoLabel && (
            <p className="mt-0.5 text-xs text-slate-500">{item.demoLabel}</p>
          )}
        </div>

        {/* Confidence progress bar */}
        {item.analysis && statusStyle && (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">نسبة الثقة</span>
              <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                {item.analysis.confidence}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${statusStyle.bar}`}
                style={{ width: `${item.analysis.confidence}%` }}
              />
            </div>
          </div>
        )}

        {/* Local Browser Metrics */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-y border-slate-100 py-3 text-center">
          <div>
            <p className="text-[11px] text-slate-500">الأبعاد</p>
            <p
              dir="ltr"
              className={`mt-0.5 font-mono text-xs font-semibold tabular-nums ${
                item.localMetrics.meetsResolution ? 'text-[#0B1F3A]' : 'text-rose-700'
              }`}
            >
              {item.localMetrics.width} × {item.localMetrics.height}
            </p>
          </div>
          <div className="border-x border-slate-100">
            <p className="text-[11px] text-slate-500">الحجم</p>
            <p className="mt-0.5 text-xs font-semibold text-[#0B1F3A] tabular-nums">
              {formatBytes(item.localMetrics.fileSizeBytes)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">السطوع</p>
            <p
              className={`mt-0.5 font-mono text-xs font-semibold tabular-nums ${
                item.localMetrics.isTooDark ? 'text-amber-700' : 'text-[#0B1F3A]'
              }`}
            >
              {item.localMetrics.averageBrightness}/255
            </p>
          </div>
        </div>

        {/* AI Checks quick matrix */}
        {item.analysis && (
          <div className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
            <CheckRow
              label={`الوجوه: ${item.analysis.faceCount}`}
              ok={item.analysis.faceCount === 1}
            />
            <CheckRow
              label={item.analysis.isCenteredAndStraight ? 'وجه مستقيم ومتوسط' : 'ميلان أو إزاحة'}
              ok={item.analysis.isCenteredAndStraight}
            />
            <CheckRow
              label={item.analysis.eyesVisibleAndOpen ? 'العينان ظاهرتان' : 'العينان غير واضحتين'}
              ok={item.analysis.eyesVisibleAndOpen && !item.analysis.hasSunglassesOrObstruction}
            />
            <CheckRow
              label={item.analysis.backgroundPlainAndMatches ? 'خلفية مطابقة' : 'خلفية غير مطابقة'}
              ok={item.analysis.backgroundPlainAndMatches}
            />
            <CheckRow
              label={`الإضاءة: ${item.analysis.lightingQuality}`}
              ok={item.analysis.lightingQuality === 'ممتازة' || item.analysis.lightingQuality === 'جيدة'}
            />
            <CheckRow
              label={`الوضوح: ${item.analysis.sharpnessQuality}`}
              ok={item.analysis.sharpnessQuality === 'واضحة'}
            />
          </div>
        )}

        {/* Notes & Recommendation */}
        {item.analysis && (
          <div className="mt-4 flex-1 space-y-2.5 text-xs">
            {item.analysis.notes.length > 0 && (
              <ul className="space-y-1 text-slate-700">
                {item.analysis.notes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="rounded-lg bg-slate-50 p-2.5 leading-relaxed text-[#0B1F3A]">
              <span className="font-semibold">التوصية: </span>
              {item.analysis.recommendation}
            </p>
          </div>
        )}

        {/* Error State */}
        {item.lifecycle === 'error' && (
          <div className="mt-4 flex-1 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            <p className="font-semibold">تعذّر فحص الصورة</p>
            <p className="mt-1 leading-relaxed">
              {item.errorMessage || 'حدث خطأ غير متوقع أثناء الاتصال بمحرك التحليل.'}
            </p>
          </div>
        )}

        {/* Pending info */}
        {item.lifecycle === 'pending' && (
          <div className="mt-4 flex-1 text-xs leading-relaxed text-slate-500">
            {item.localMetrics.meetsResolution ? (
              <p>الفحص المحلي الأولي مكتمل. اضغط «ابدأ الفحص» لتشغيل تحليل الذكاء الاصطناعي.</p>
            ) : (
              <p className="text-rose-700">
                تنبيه أولي: أبعاد الصورة (
                <span dir="ltr" className="inline-block font-mono tabular-nums">
                  {item.localMetrics.width} × {item.localMetrics.height}
                </span>{' '}
                بكسل) أقل من الحد الأدنى المطلوب (
                <span dir="ltr" className="inline-block font-mono tabular-nums">
                  {settings.minWidth} × {settings.minHeight}
                </span>{' '}
                بكسل).
              </p>
            )}
          </div>
        )}

        {/* Action Footer */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
          {item.lifecycle === 'error' && (
            <button
              type="button"
              onClick={() => onRetry(item.id)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#122B4F] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              إعادة المحاولة
            </button>
          )}

          {item.finalStatus === 'accepted' && (
            <>
              <button
                type="button"
                onClick={() => onPreviewCrop(item)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] hover:bg-slate-50 cursor-pointer"
              >
                <Crop className="h-3.5 w-3.5 text-[#0F766E]" />
                قبل وبعد
              </button>
              <button
                type="button"
                onClick={handleDownloadCropped}
                disabled={!item.croppedBlob}
                className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0D9488] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E] disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                تنزيل جاهزة
              </button>
            </>
          )}

          {(item.finalStatus === 'rejected' || item.finalStatus === 'review') && (
            <button
              type="button"
              onClick={handleCopyMessage}
              className={`inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                copied
                  ? 'border border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border border-slate-300 bg-white text-[#0B1F3A] hover:border-[#0D9488] hover:bg-slate-50'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  تم نسخ رسالة الواتساب
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#0F766E]" />
                  نسخ رسالة طلب صورة بديلة
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function CheckRow({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="flex items-center gap-1.5 truncate">
      {ok ? (
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
      ) : (
        <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
      )}
      <span className={`truncate ${ok ? 'text-slate-700' : 'text-rose-700 font-medium'}`}>
        {label}
      </span>
    </div>
  );
}

/**
 * Aligns the bounding box cleanly onto the actual rendered image rect inside an `object-contain` 4:3 frame.
 */
function BoundingBoxOverlay({
  naturalWidth,
  naturalHeight,
  box,
  color,
}: {
  naturalWidth: number;
  naturalHeight: number;
  box: { x: number; y: number; width: number; height: number };
  color: string;
}) {
  const containerRatio = 4 / 3;
  const imgRatio = naturalWidth / Math.max(naturalHeight, 1);

  let drawnW = 100;
  let drawnH = 100;
  let offsetX = 0;
  let offsetY = 0;

  if (imgRatio > containerRatio) {
    drawnW = 100;
    drawnH = (containerRatio / imgRatio) * 100;
    offsetY = (100 - drawnH) / 2;
  } else {
    drawnH = 100;
    drawnW = (imgRatio / containerRatio) * 100;
    offsetX = (100 - drawnW) / 2;
  }

  const left = offsetX + (box.x / 100) * drawnW;
  const top = offsetY + (box.y / 100) * drawnH;
  const width = (box.width / 100) * drawnW;
  const height = (box.height / 100) * drawnH;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute rounded-sm border-2 transition-all duration-200"
      style={{
        left: `${left}%`,
        top: `${top}%`,
        width: `${width}%`,
        height: `${height}%`,
        borderColor: color,
        boxShadow: '0 0 0 1px rgba(255,255,255,0.65)',
      }}
    />
  );
}
