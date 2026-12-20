import { useState } from 'react';
import { Check, User } from 'lucide-react';

const HERO_PORTRAIT = '/src/assets/images/demo_valid_portrait_1797782157310.jpg';

export default function HeroIdIllustration() {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="relative mx-auto w-full max-w-[430px] select-none">
      {/* Subtle architectural backing card */}
      <div
        aria-hidden="true"
        className="absolute -inset-x-3 -bottom-3 top-6 rounded-2xl border border-slate-200 bg-slate-100/70"
      />

      {/* Main ID card specimen */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_45px_-20px_rgba(11,31,58,0.18)]">
        {/* Card lanyard header band */}
        <div className="flex items-center justify-between bg-[#0B1F3A] px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#14B8A6]" aria-hidden="true" />
            <span className="font-display text-sm font-bold tracking-wide">
              بطاقة دخول موظف
            </span>
          </div>
          <span className="font-mono text-[11px] tracking-wider text-slate-300 tabular-nums">
            ID · 2048-A
          </span>
        </div>

        {/* Lanyard slot visual */}
        <div className="flex justify-center bg-slate-50 pt-3">
          <div className="h-1.5 w-14 rounded-full bg-slate-200" aria-hidden="true" />
        </div>

        {/* Photo inspection frame */}
        <div className="px-6 pb-6 pt-4">
          <div className="relative mx-auto aspect-[3/4] w-full max-w-[235px] overflow-hidden rounded-xl border border-slate-200 bg-white">
            {!imgError ? (
              <img
                src={HERO_PORTRAIT}
                alt="نموذج صورة بطاقة موظف مطابقة لمواصفات الطباعة مع مربع تحديد الوجه"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500">
                <User className="h-16 w-16 stroke-[1.2]" />
                <span className="mt-2 text-xs">نموذج صورة شخصية</span>
              </div>
            )}

            {/* Animated subtle scan line */}
            <div
              aria-hidden="true"
              className="animate-scan-line pointer-events-none absolute inset-x-0 top-6 h-[2px] bg-gradient-to-r from-transparent via-[#14B8A6] to-transparent"
            />

            {/* Face Detection Bounding Box Overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute"
              style={{
                left: '27%',
                top: '13%',
                width: '46%',
                height: '47%',
              }}
            >
              <div className="relative h-full w-full rounded-sm border-2 border-[#0D9488] bg-[#14B8A6]/5">
                {/* Precision corner brackets */}
                <span className="absolute -right-[2px] -top-[2px] h-3.5 w-3.5 border-r-[3px] border-t-[3px] border-[#0D9488]" />
                <span className="absolute -left-[2px] -top-[2px] h-3.5 w-3.5 border-l-[3px] border-t-[3px] border-[#0D9488]" />
                <span className="absolute -bottom-[2px] -right-[2px] h-3.5 w-3.5 border-b-[3px] border-r-[3px] border-[#0D9488]" />
                <span className="absolute -bottom-[2px] -left-[2px] h-3.5 w-3.5 border-b-[3px] border-l-[3px] border-[#0D9488]" />
              </div>
            </div>

            {/* Quiet bottom caption inside frame */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1F3A]/85 via-[#0B1F3A]/45 to-transparent px-3 pb-2.5 pt-8">
              <div className="flex items-center justify-between text-[11px] font-medium text-white">
                <span className="flex items-center gap-1">
                  <Check className="h-3.5 w-3.5 text-[#5EEAD4]" />
                  جاهزة للطباعة
                </span>
                <span className="font-mono tabular-nums text-teal-200">98%</span>
              </div>
            </div>
          </div>

          {/* Card owner specimen lines */}
          <div className="mt-5 text-center">
            <p className="font-display text-lg font-bold text-[#0B1F3A]">أحمد السالم</p>
            <p className="mt-0.5 text-xs text-slate-500">مهندس نظم · إدارة التقنية</p>
          </div>

          {/* Hairline spec footer — unboxed clean metadata */}
          <div className="mt-5 flex items-center justify-center gap-2.5 border-t border-slate-100 pt-3.5 text-[11px] font-medium text-slate-500 tabular-nums">
            <span>مقاس 3:4</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>خلفية بيضاء</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>إضاءة متوازنة</span>
          </div>
        </div>
      </div>
    </div>
  );
}
