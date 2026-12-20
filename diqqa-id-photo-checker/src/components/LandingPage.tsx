import {
  ArrowLeft,
  Crop,
  FileSpreadsheet,
  Maximize2,
  MessageSquareText,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Sun,
  Upload,
} from 'lucide-react';
import Navbar from './Navbar';
import HeroIdIllustration from './HeroIdIllustration';

interface LandingPageProps {
  onStartInspection: () => void;
  onTryDemo: () => void;
}

const STEPS = [
  {
    number: '01',
    title: 'ارفع الصور دفعة واحدة',
    description:
      'اسحب عشرات صور الموظفين أو الطلاب بصيغ JPG أو PNG أو WEBP، وحدّد لون الخلفية والحد الأدنى للدقة.',
    icon: Upload,
  },
  {
    number: '02',
    title: 'يفحصها الذكاء الاصطناعي فورًا',
    description:
      'يتحقق النظام من الأبعاد والسطوع محليًا، ثم يفحص الوجه والعينين والخلفية والوضوح ويحدد مربع الوجه بدقة.',
    icon: ScanFace,
  },
  {
    number: '03',
    title: 'نزّل الصور الجاهزة والتقرير',
    description:
      'تُقص الصور المقبولة تلقائيًا بمقاس 3:4 مع إمكانية تنزيلها في ملف ZIP، وتصدير تقرير CSV، ونسخ رسالة واتساب للصور المرفوضة.',
    icon: Crop,
  },
];

const FEATURES = [
  {
    title: 'فحص الدقة بالبكسل',
    description:
      'قراءة فورية لأبعاد كل صورة وحجم الملف ونسبة العرض إلى الارتفاع، ومقارنتها بالحد الأدنى المطلوب للطباعة.',
    icon: Maximize2,
    wide: true,
  },
  {
    title: 'كشف الوجه وتحديد مكانه',
    description:
      'التأكد من وجود وجه واحد مستقيم وفي المنتصف مع رسم مربع تحديد ملون حول الرأس بدقة واضحة.',
    icon: ScanFace,
    wide: false,
  },
  {
    title: 'فحص الخلفية والإضاءة والوضوح',
    description:
      'رصد الخلفيات المزدحمة أو المخالفة للون المطلوب، واكتشاف الإضاءة الضعيفة والضبابية والنظارات الشمسية.',
    icon: Sun,
    wide: false,
  },
  {
    title: 'قص تلقائي بمقاس البطاقة',
    description:
      'موازنة الرأس والكتفين تلقائيًا داخل إطار 3:4 المعتمد لبطاقات الهوية مع معاينة قبل وبعد القص.',
    icon: Crop,
    wide: true,
  },
  {
    title: 'تقرير قابل للتصدير',
    description:
      'استخرج تقرير CSV يدعم اللغة العربية ويضم اسم الملف والحالة ونسبة الثقة والأبعاد والملاحظات والتوصية.',
    icon: FileSpreadsheet,
    wide: false,
  },
  {
    title: 'رسالة جاهزة لطلب صورة بديلة',
    description:
      'لكل صورة مرفوضة أو تحتاج مراجعة، انسخ رسالة واتساب مهذبة تشرح سبب الرفض ومواصفات الصورة المطلوبة.',
    icon: MessageSquareText,
    wide: false,
  },
];

export default function LandingPage({ onStartInspection, onTryDemo }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#0B1F3A]">
      <Navbar
        onStartInspection={onStartInspection}
        onGoHome={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      <main>
        {/* Hero Section */}
        <section id="hero" className="relative overflow-hidden border-b border-slate-200/80 bg-white">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
            {/* Copy column */}
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-[#0F766E]">
                فحص جودة صور بطاقات الهوية والدخول قبل الطباعة
              </p>

              <h1
                className="mt-4 font-display font-extrabold leading-[1.2] tracking-tight text-[#0B1F3A]"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.6rem)', textWrap: 'balance' }}
              >
                صور بطاقات جاهزة للطباعة من أول مرة
              </h1>

              <p className="mt-5 max-w-xl text-base leading-[1.8] text-slate-600 sm:text-lg">
                ودّع مراجعة صور الواتساب والبريد يدويًا. ارفع صور الموظفين أو الطلاب أو الزوار
                دفعة واحدة ليكتشف «دِقّة» الصور غير الصالحة ويجهّز المقبولة بمقاس البطاقة تلقائيًا.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onStartInspection}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#122B4F] cursor-pointer"
                >
                  ابدأ الفحص الآن
                  <ArrowLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onTryDemo}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] hover:bg-slate-50 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-[#0D9488]" />
                  جرّب بصور تجريبية
                </button>
              </div>

              {/* Clean unboxed trust line */}
              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-6 text-xs font-medium text-slate-500">
                <span>يدعم JPG وPNG وWEBP</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>قص تلقائي بمقاس 3:4</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>تصدير ZIP وتقرير CSV عربي</span>
              </div>
            </div>

            {/* Illustration column */}
            <div className="lg:col-span-5">
              <HeroIdIllustration />
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-b border-slate-200/70 bg-[#F6F8FB] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#0F766E]">خطوات واضحة وسريعة</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-4xl">
                كيف يعمل؟
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                ثلاث خطوات مختصرة تنقل ملفاتك من صور متفرقة غير مضمونة إلى دفعة منظمة جاهزة لإرسالها إلى المطبعة.
              </p>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    className="flex flex-col border-t border-slate-300/80 pt-6 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-semibold text-[#0F766E] tabular-nums">
                        {step.number}
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#0B1F3A] border border-slate-200">
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-[#0B1F3A]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-[1.8] text-slate-600">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features Asymmetric Grid */}
        <section id="features" className="bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-[#0F766E]">مصمم لفرق إصدار البطاقات</p>
                <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-4xl">
                  كل ما تحتاجه قبل إرسال الملفات للمطبعة
                </h2>
              </div>
              <button
                type="button"
                onClick={onStartInspection}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#0F766E] transition-colors hover:text-[#0B1F3A] cursor-pointer"
              >
                افتح مساحة الفحص
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-4">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className={`rounded-xl border border-slate-200 bg-[#F6F8FB]/70 p-6 transition-colors duration-200 hover:border-[#0D9488]/60 hover:bg-white ${
                      feature.wide ? 'md:col-span-2' : 'md:col-span-2 lg:col-span-1'
                    }`}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B1F3A] text-[#5EEAD4]">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-[#0B1F3A]">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-[1.75] text-slate-600">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Bottom focused action band */}
            <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0B1F3A] px-6 py-10 text-white sm:flex-row sm:items-center sm:px-10">
              <div className="max-w-xl">
                <h3 className="font-display text-2xl font-bold tracking-tight">
                  جاهز لتسريع مراجعة دفعة الصور القادمة؟
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  جرّب فحص 3 صور نموذجية فورًا، أو ارفع صورك مباشرة واستلم ملفات جاهزة بمقاس البطاقة.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onStartInspection}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#14B8A6] px-5 py-2.5 text-sm font-semibold text-[#071426] transition-colors hover:bg-[#5EEAD4] cursor-pointer"
                >
                  ابدأ الفحص الآن
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer with Privacy Note */}
      <footer className="border-t border-slate-200 bg-[#F6F8FB] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-base font-extrabold text-[#0B1F3A]">دِقّة</span>
            <span aria-hidden="true" className="text-slate-300">|</span>
            <span>فاحص صور البطاقات الذكي</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#0F766E]" />
            <span>ملاحظة الخصوصية: الصور تُعالج لحظيًا ولا تُحفظ على أي خادم.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
