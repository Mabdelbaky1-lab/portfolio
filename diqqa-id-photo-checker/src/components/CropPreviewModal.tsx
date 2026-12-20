import { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import type { PhotoItem } from '../types/inspection';
import { downloadBlob } from '../utils/imageProcessing';

interface CropPreviewModalProps {
  item: PhotoItem;
  onClose: () => void;
  onNotify?: (message: string) => void;
}

export default function CropPreviewModal({ item, onClose, onNotify }: CropPreviewModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleDownload = async () => {
    if (!item.croppedBlob) return;
    const base = item.fileName.replace(/\.[^.]+$/, '');
    await downloadBlob(item.croppedBlob, `${base}_ready_3x4.jpg`);
    onNotify?.('تم تنزيل الصورة الجاهزة للطباعة بنجاح');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3 id="crop-modal-title" className="font-display text-lg font-bold text-[#0B1F3A]">
              معاينة القص التلقائي بمقاس البطاقة (3:4)
            </h3>
            <p className="mt-0.5 truncate text-xs text-slate-500">{item.fileName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق المعاينة"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0B1F3A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-2">
          {/* Before */}
          <div className="flex flex-col">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600">
              <span>الصورة الأصلية (قبل)</span>
              <span className="font-mono tabular-nums text-slate-500">
                <span dir="ltr" className="inline-block">
                  {item.localMetrics.width} × {item.localMetrics.height}
                </span>{' '}
                بكسل
              </span>
            </div>
            <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <img
                src={item.previewUrl}
                alt={`الصورة الأصلية: ${item.fileName}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          {/* After */}
          <div className="flex flex-col">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#0F766E]">
              <span>مقصوصة وجاهزة للطباعة (بعد)</span>
              <span className="font-mono tabular-nums">3:4</span>
            </div>
            <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl border-2 border-[#0D9488] bg-white">
              {item.croppedDataUrl ? (
                <img
                  src={item.croppedDataUrl}
                  alt={`الصورة بعد القص: ${item.fileName}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <p className="text-sm text-slate-500">جاري تجهيز المعاينة...</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <p className="text-xs text-slate-500">
            تم توسيط الوجه وموازنة المسافة العلوية للرأس تلقائيًا حسب مقاس بطاقات الهوية.
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 cursor-pointer"
            >
              إغلاق
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!item.croppedBlob}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#122B4F] disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              تنزيل الصورة الجاهزة
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
