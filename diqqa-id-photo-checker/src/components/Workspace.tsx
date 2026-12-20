import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Download,
  FileSpreadsheet,
  FolderArchive,
  ImagePlus,
  Loader2,
  ScanFace,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BACKGROUND_LABELS,
  CARD_TYPE_LABELS,
  type BackgroundColor,
  type CardType,
  type GeminiAnalysisResult,
  type InspectionSettings,
  type InspectionStatus,
  type PhotoItem,
} from '../types/inspection';
import {
  ALLOWED_FILE_TYPES,
  cropPhotoToIdRatio,
  downloadAcceptedZip,
  exportReportCsv,
  loadDemoFiles,
  measureLocalMetrics,
  mergeStatusWithLocalRules,
  preparePayloadBase64,
} from '../utils/imageProcessing';
import PhotoCard from './PhotoCard';
import CropPreviewModal from './CropPreviewModal';
import Toast from './Toast';

function formatPhotoCount(count: number): string {
  if (count === 1) return 'صورة واحدة';
  if (count === 2) return 'صورتان';
  if (count >= 3 && count <= 10) return `${count} صور`;
  return `${count} صورة`;
}

interface WorkspaceProps {
  onGoHome: () => void;
  autoLoadDemo?: boolean;
  onDemoConsumed?: () => void;
}

type FilterOption = 'all' | InspectionStatus;

export default function Workspace({
  onGoHome,
  autoLoadDemo = false,
  onDemoConsumed,
}: WorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [items, setItems] = useState<PhotoItem[]>([]);
  const [settings, setSettings] = useState<InspectionSettings>({
    cardType: 'employee',
    targetBackground: 'white',
    minWidth: 600,
    minHeight: 600,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [filter, setFilter] = useState<FilterOption>('all');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [cropPreviewItem, setCropPreviewItem] = useState<PhotoItem | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => setToastMessage(message);

  const itemsRef = useRef<PhotoItem[]>(items);
  itemsRef.current = items;

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  const addFiles = async (
    fileEntries: Array<{ file: File; isDemo?: boolean; demoLabel?: string }>
  ) => {
    setUploadError(null);
    const valid: Array<{ file: File; isDemo?: boolean; demoLabel?: string }> = [];
    const rejectedNames: string[] = [];

    for (const entry of fileEntries) {
      if (ALLOWED_FILE_TYPES.includes(entry.file.type.toLowerCase())) {
        valid.push(entry);
      } else {
        rejectedNames.push(entry.file.name);
      }
    }

    if (rejectedNames.length > 0) {
      setUploadError(
        `بعض الملفات غير مدعومة وتم تجاهلها (${rejectedNames.join('، ')}). الصيغ المدعومة هي JPG وPNG وWEBP.`
      );
    }

    if (valid.length === 0) return;

    const prepared: PhotoItem[] = [];
    for (const entry of valid) {
      const previewUrl = URL.createObjectURL(entry.file);
      try {
        const localMetrics = await measureLocalMetrics(
          entry.file,
          previewUrl,
          settings.minWidth,
          settings.minHeight
        );
        prepared.push({
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
          file: entry.file,
          fileName: entry.file.name,
          previewUrl,
          isDemo: entry.isDemo,
          demoLabel: entry.demoLabel,
          localMetrics,
          lifecycle: 'pending',
        });
      } catch {
        URL.revokeObjectURL(previewUrl);
        setUploadError(`تعذّر قراءة الصورة «${entry.file.name}». تأكد من سلامة الملف.`);
      }
    }

    if (prepared.length > 0) {
      setItems((prev) => [...prev, ...prepared]);
    }
  };

  const handleLoadDemo = async () => {
    if (isLoadingDemo || isInspecting) return;
    setIsLoadingDemo(true);
    setUploadError(null);
    try {
      const demoEntries = await loadDemoFiles();
      await addFiles(
        demoEntries.map((d) => ({ file: d.file, isDemo: true, demoLabel: d.demoLabel }))
      );
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'تعذّر تحميل الصور التجريبية. يرجى إعادة المحاولة.'
      );
    } finally {
      setIsLoadingDemo(false);
    }
  };

  useEffect(() => {
    if (autoLoadDemo) {
      void handleLoadDemo();
      onDemoConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoLoadDemo]);

  const updateResolutionCheck = (newMinW: number, newMinH: number) => {
    setSettings((prev) => ({ ...prev, minWidth: newMinW, minHeight: newMinH }));
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        localMetrics: {
          ...item.localMetrics,
          meetsResolution: item.localMetrics.width >= newMinW && item.localMetrics.height >= newMinH,
        },
      }))
    );
  };

  const analyzeSinglePhoto = async (item: PhotoItem, currentSettings: InspectionSettings) => {
    setItems((prev) =>
      prev.map((p) =>
        p.id === item.id ? { ...p, lifecycle: 'analyzing', errorMessage: undefined } : p
      )
    );

    try {
      const refreshedMetrics = {
        ...item.localMetrics,
        meetsResolution:
          item.localMetrics.width >= currentSettings.minWidth &&
          item.localMetrics.height >= currentSettings.minHeight,
      };

      const { base64, mimeType } = await preparePayloadBase64(item.previewUrl, item.file.type);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          fileName: item.fileName,
          cardType: currentSettings.cardType,
          targetBackground: currentSettings.targetBackground,
          minWidth: currentSettings.minWidth,
          minHeight: currentSettings.minHeight,
          localMetrics: refreshedMetrics,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'تعذّر إكمال الفحص، يرجى المحاولة مرة أخرى.');
      }

      const rawAnalysis = data as GeminiAnalysisResult;
      const { finalStatus, notes } = mergeStatusWithLocalRules(
        rawAnalysis,
        refreshedMetrics,
        currentSettings
      );
      const mergedAnalysis: GeminiAnalysisResult = {
        ...rawAnalysis,
        notes,
        status: finalStatus,
      };

      let croppedDataUrl: string | undefined;
      let croppedBlob: Blob | undefined;
      if (finalStatus === 'accepted') {
        const cropped = await cropPhotoToIdRatio(item.previewUrl, mergedAnalysis.boundingBox);
        croppedDataUrl = cropped.dataUrl;
        croppedBlob = cropped.blob;
      }

      setItems((prev) =>
        prev.map((p) =>
          p.id === item.id
            ? {
                ...p,
                localMetrics: refreshedMetrics,
                lifecycle: 'done',
                analysis: mergedAnalysis,
                finalStatus,
                croppedDataUrl,
                croppedBlob,
                errorMessage: undefined,
              }
            : p
        )
      );
    } catch (err) {
      setItems((prev) =>
        prev.map((p) =>
          p.id === item.id
            ? {
                ...p,
                lifecycle: 'error',
                errorMessage:
                  err instanceof Error
                    ? err.message
                    : 'حدث خطأ أثناء الاتصال بخدمة الفحص. يرجى إعادة المحاولة.',
              }
            : p
        )
      );
    }
  };

  const handleStartInspection = async () => {
    if (isInspecting || items.length === 0) return;
    const queue = items.filter((item) => item.lifecycle === 'pending' || item.lifecycle === 'error');
    const targets = queue.length > 0 ? queue : items;

    setIsInspecting(true);
    setProgress({ done: 0, total: targets.length });
    setUploadError(null);

    for (let i = 0; i < targets.length; i += 1) {
      await analyzeSinglePhoto(targets[i], settings);
      setProgress({ done: i + 1, total: targets.length });
    }

    setIsInspecting(false);
  };

  const handleRetryOne = async (id: string) => {
    const target = items.find((item) => item.id === id);
    if (!target || isInspecting) return;
    setIsInspecting(true);
    setProgress({ done: 0, total: 1 });
    await analyzeSinglePhoto(target, settings);
    setProgress({ done: 1, total: 1 });
    setIsInspecting(false);
  };

  const handleRemoveOne = (id: string) => {
    setItems((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleClearAll = () => {
    if (isInspecting) return;
    items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setItems([]);
    setProgress({ done: 0, total: 0 });
    setFilter('all');
    setUploadError(null);
  };

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      await downloadAcceptedZip(items, settings);
      showToast('تم تنزيل ملف الصور المقبولة (ZIP) بنجاح');
    } finally {
      setIsZipping(false);
    }
  };

  const handleExportCsv = async () => {
    await exportReportCsv(items);
    showToast('تم تصدير تقرير الفحص (CSV) بنجاح');
  };

  const counts = useMemo(() => {
    const accepted = items.filter((i) => i.finalStatus === 'accepted').length;
    const review = items.filter((i) => i.finalStatus === 'review').length;
    const rejected = items.filter((i) => i.finalStatus === 'rejected').length;
    const analyzed = accepted + review + rejected;
    return { total: items.length, accepted, review, rejected, analyzed };
  }, [items]);

  const filteredItems = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((item) => item.finalStatus === filter);
  }, [items, filter]);

  const pendingOrErrorCount = items.filter(
    (item) => item.lifecycle === 'pending' || item.lifecycle === 'error'
  ).length;

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#0B1F3A]">
      {/* Workspace Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0B1F3A] cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              العودة للرئيسية
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0B1F3A] text-[#14B8A6]">
              <ScanFace className="h-4 w-4" />
            </span>
            <span className="font-display text-base font-extrabold text-[#0B1F3A]">دِقّة</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-3xl">
              مساحة فحص صور البطاقات
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              ارفع صور الأشخاص دفعة واحدة، اضبط المعايير، ثم ابدأ الفحص الفوري.
            </p>
          </div>

          {items.length > 0 && !isInspecting && (
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 sm:self-auto cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              مسح القائمة
            </button>
          )}
        </div>

        {/* Settings + Upload Area */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          {/* Compact Inspection Settings */}
          <div className="grid gap-4 border-b border-slate-100 pb-5 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">نوع البطاقة</span>
              <select
                value={settings.cardType}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, cardType: e.target.value as CardType }))
                }
                disabled={isInspecting}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] transition-colors hover:border-slate-400 disabled:bg-slate-50"
              >
                {(Object.keys(CARD_TYPE_LABELS) as CardType[]).map((key) => (
                  <option key={key} value={key}>
                    {CARD_TYPE_LABELS[key]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                لون الخلفية المطلوب
              </span>
              <select
                value={settings.targetBackground}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    targetBackground: e.target.value as BackgroundColor,
                  }))
                }
                disabled={isInspecting}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] transition-colors hover:border-slate-400 disabled:bg-slate-50"
              >
                {(Object.keys(BACKGROUND_LABELS) as BackgroundColor[]).map((key) => (
                  <option key={key} value={key}>
                    {BACKGROUND_LABELS[key]}
                  </option>
                ))}
              </select>
            </label>

            <div className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                الحد الأدنى للدقة (بكسل)
              </span>
              <div dir="ltr" className="flex items-center gap-2">
                <input
                  type="number"
                  min={200}
                  max={4000}
                  step={50}
                  value={settings.minWidth}
                  disabled={isInspecting}
                  aria-label="الحد الأدنى للعرض بالبكسل"
                  onChange={(e) =>
                    updateResolutionCheck(Math.max(200, Number(e.target.value) || 600), settings.minHeight)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-[#0B1F3A] tabular-nums disabled:bg-slate-50"
                />
                <span className="text-sm text-slate-400">×</span>
                <input
                  type="number"
                  min={200}
                  max={4000}
                  step={50}
                  value={settings.minHeight}
                  disabled={isInspecting}
                  aria-label="الحد الأدنى للارتفاع بالبكسل"
                  onChange={(e) =>
                    updateResolutionCheck(settings.minWidth, Math.max(200, Number(e.target.value) || 600))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-[#0B1F3A] tabular-nums disabled:bg-slate-50"
                />
              </div>
            </div>
          </div>

          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const dropped = Array.from(e.dataTransfer.files).map((file) => ({ file }));
              void addFiles(dropped);
            }}
            className={`mt-5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
              isDragging
                ? 'border-[#0D9488] bg-[#CCFBF1]/30'
                : 'border-slate-300 bg-slate-50/60 hover:border-slate-400'
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#0B1F3A] shadow-sm border border-slate-200">
              <Upload className="h-5 w-5" />
            </div>
            <p className="mt-4 font-display text-base font-bold text-[#0B1F3A]">
              اسحب الصور وأفلتها هنا
            </p>
            <p className="mt-1 text-xs text-slate-500">
              يدعم رفع عدة صور معًا بصيغ JPG وPNG وWEBP · لا تُحفظ الصور على أي خادم
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => {
                const picked = Array.from(e.target.files ?? []).map((file) => ({ file }));
                void addFiles(picked);
                e.target.value = '';
              }}
            />

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isInspecting}
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#122B4F] disabled:opacity-50 cursor-pointer"
              >
                <ImagePlus className="h-4 w-4" />
                اختيار الملفات
              </button>

              <button
                type="button"
                onClick={handleLoadDemo}
                disabled={isLoadingDemo || isInspecting}
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                {isLoadingDemo ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#0D9488]" />
                ) : (
                  <Sparkles className="h-4 w-4 text-[#0D9488]" />
                )}
                جرّب بصور تجريبية
              </button>
            </div>
          </div>

          {uploadError && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Start Inspection Trigger & Progress Bar */}
          {items.length > 0 && (
            <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
              <div className="flex-1">
                {isInspecting ? (
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#0B1F3A]">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0D9488]" />
                        جاري فحص الصور...
                      </span>
                      <span className="font-mono tabular-nums">
                        {progress.done} من {progress.total}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#0D9488] transition-all duration-300"
                        style={{
                          width: `${
                            progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-600 tabular-nums">
                    لديك{' '}
                    <span className="font-semibold text-[#0B1F3A]">
                      {formatPhotoCount(items.length)}
                    </span>{' '}
                    في القائمة
                    {pendingOrErrorCount > 0
                      ? ` (${formatPhotoCount(pendingOrErrorCount)} بانتظار الفحص)`
                      : ' — تم فحص جميع الصور بنجاح'}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleStartInspection}
                disabled={isInspecting}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0D9488] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] disabled:opacity-60 cursor-pointer"
              >
                {isInspecting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    جاري الفحص...
                  </>
                ) : (
                  <>
                    <ScanFace className="h-4 w-4" />
                    {pendingOrErrorCount > 0 ? 'ابدأ الفحص' : 'إعادة فحص الكل'}
                  </>
                )}
              </button>
            </div>
          )}
        </section>

        {/* Summary Dashboard Strip */}
        {items.length > 0 && (
          <section className="mt-8">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="grid grid-cols-2 divide-slate-200 sm:grid-cols-4 sm:divide-x sm:divide-x-reverse">
                <SummaryCell label="إجمالي الصور" value={counts.total} accent="text-[#0B1F3A]" />
                <SummaryCell label="المقبولة" value={counts.accepted} accent="text-emerald-700" />
                <SummaryCell label="تحتاج مراجعة" value={counts.review} accent="text-amber-700" />
                <SummaryCell label="المرفوضة" value={counts.rejected} accent="text-rose-700" />
              </div>

              {counts.analyzed > 0 && (
                <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4">
                  <div
                    role="img"
                    aria-label={`توزيع النتائج: مقبولة ${Math.round((counts.accepted / counts.total) * 100)}%، تحتاج مراجعة ${Math.round((counts.review / counts.total) * 100)}%، مرفوضة ${Math.round((counts.rejected / counts.total) * 100)}%`}
                    className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200"
                  >
                    {counts.accepted > 0 && (
                      <div
                        className="h-full bg-emerald-600 transition-all duration-300"
                        style={{ width: `${(counts.accepted / counts.total) * 100}%` }}
                      />
                    )}
                    {counts.review > 0 && (
                      <div
                        className="h-full bg-amber-500 transition-all duration-300"
                        style={{ width: `${(counts.review / counts.total) * 100}%` }}
                      />
                    )}
                    {counts.rejected > 0 && (
                      <div
                        className="h-full bg-rose-600 transition-all duration-300"
                        style={{ width: `${(counts.rejected / counts.total) * 100}%` }}
                      />
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-slate-600">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" aria-hidden="true" />
                        <span>المقبولة</span>
                        <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                          {Math.round((counts.accepted / counts.total) * 100)}%
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" aria-hidden="true" />
                        <span>تحتاج مراجعة</span>
                        <span className="font-mono font-semibold text-amber-700 tabular-nums">
                          {Math.round((counts.review / counts.total) * 100)}%
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-rose-600" aria-hidden="true" />
                        <span>المرفوضة</span>
                        <span className="font-mono font-semibold text-rose-700 tabular-nums">
                          {Math.round((counts.rejected / counts.total) * 100)}%
                        </span>
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 tabular-nums">
                      تم فحص {counts.analyzed} من {counts.total}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Filter & Batch Export Bar */}
            <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              {/* Segmented interactive status filters */}
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
                <FilterButton
                  active={filter === 'all'}
                  label={`الكل (${counts.total})`}
                  onClick={() => setFilter('all')}
                />
                <FilterButton
                  active={filter === 'accepted'}
                  label={`مقبولة (${counts.accepted})`}
                  onClick={() => setFilter('accepted')}
                />
                <FilterButton
                  active={filter === 'review'}
                  label={`تحتاج مراجعة (${counts.review})`}
                  onClick={() => setFilter('review')}
                />
                <FilterButton
                  active={filter === 'rejected'}
                  label={`مرفوضة (${counts.rejected})`}
                  onClick={() => setFilter('rejected')}
                />
              </div>

              {/* Export Actions */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={items.length === 0}
                  className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] hover:bg-slate-50 disabled:opacity-45 cursor-pointer"
                >
                  <FileSpreadsheet className="h-4 w-4 text-[#0F766E]" />
                  تصدير التقرير (CSV)
                </button>

                <button
                  type="button"
                  onClick={handleDownloadZip}
                  disabled={counts.accepted === 0 || isZipping}
                  className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#122B4F] disabled:opacity-40 cursor-pointer"
                >
                  {isZipping ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : counts.accepted > 0 ? (
                    <FolderArchive className="h-4 w-4 text-[#5EEAD4]" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  تنزيل المقبولة (ZIP)
                </button>
              </div>
            </div>

            {/* Results Grid */}
            {filteredItems.length > 0 ? (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredItems.map((item) => (
                  <PhotoCard
                    key={item.id}
                    item={item}
                    settings={settings}
                    onRetry={handleRetryOne}
                    onRemove={handleRemoveOne}
                    onPreviewCrop={setCropPreviewItem}
                    onNotify={showToast}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
                <p className="text-sm font-medium text-slate-600">
                  لا توجد صور ضمن هذا التصنيف حاليًا.
                </p>
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="mt-3 text-sm font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  عرض جميع الصور
                </button>
              </div>
            )}
          </section>
        )}

        {/* Quiet Empty Guidance State */}
        {items.length === 0 && (
          <div className="mt-10 grid gap-6 border-t border-slate-200 pt-8 text-sm text-slate-600 sm:grid-cols-3">
            <div>
              <p className="font-display font-bold text-[#0B1F3A]">فحص فوري محلي</p>
              <p className="mt-1 leading-relaxed">
                بمجرد إضافة الصور تُقرأ أبعادها بالبكسل وحجمها ومتوسط سطوعها فورًا قبل بدء تحليل الذكاء الاصطناعي.
              </p>
            </div>
            <div>
              <p className="font-display font-bold text-[#0B1F3A]">رؤية حاسوبية دقيقة</p>
              <p className="mt-1 leading-relaxed">
                يكتشف النظام عدد الوجوه، والنظارات الشمسية، وميلان الرأس، وتناسق الإضاءة، ومطابقة لون الخلفية.
              </p>
            </div>
            <div>
              <p className="font-display font-bold text-[#0B1F3A]">جاهزية كاملة للمطبعة</p>
              <p className="mt-1 leading-relaxed">
                تُقص الصور الصالحة تلقائيًا بمقاس 3:4 مع ملف ZIP منظم وتقرير CSV عربي ورسائل طلب بدائل جاهزة.
              </p>
            </div>
          </div>
        )}
      </main>

      {cropPreviewItem && (
        <CropPreviewModal
          item={cropPreviewItem}
          onClose={() => setCropPreviewItem(null)}
          onNotify={showToast}
        />
      )}

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}

function SummaryCell({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="px-5 py-4 text-center">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 font-display text-3xl font-extrabold tabular-nums ${accent}`}>
        {value}
      </p>
    </div>
  );
}

function FilterButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors tabular-nums cursor-pointer ${
        active
          ? 'bg-white text-[#0B1F3A] shadow-sm'
          : 'text-slate-600 hover:text-[#0B1F3A]'
      }`}
    >
      {label}
    </button>
  );
}
