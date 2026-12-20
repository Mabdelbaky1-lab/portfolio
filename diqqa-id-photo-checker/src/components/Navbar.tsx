import { useState } from 'react';
import { Menu, ScanFace, X } from 'lucide-react';

interface NavbarProps {
  onStartInspection: () => void;
  onGoHome: () => void;
}

export default function Navbar({ onStartInspection, onGoHome }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleHomeClick = () => {
    setMobileMenuOpen(false);
    onGoHome();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartClick = () => {
    setMobileMenuOpen(false);
    onStartInspection();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark & wordmark */}
        <button
          type="button"
          onClick={handleHomeClick}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-right transition-opacity hover:opacity-85 cursor-pointer"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1F3A] text-[#14B8A6]">
            <ScanFace className="h-4.5 w-4.5" strokeWidth={2} />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-[#0B1F3A]">
            دِقّة
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links (Desktop) */}
        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleHomeClick();
            }}
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#0B1F3A]"
          >
            الرئيسية
          </a>
          <a
            href="#features"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#0B1F3A]"
          >
            المميزات
          </a>
          <a
            href="#how-it-works"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#0B1F3A]"
          >
            كيف يعمل
          </a>
        </nav>

        {/* Zone 3: Single primary action (Desktop) + Mobile menu trigger */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={handleStartClick}
            className="hidden shrink-0 whitespace-nowrap rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#122B4F] md:inline-flex cursor-pointer"
          >
            ابدأ الفحص
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0B1F3A] transition-colors hover:bg-slate-50 md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <nav
          aria-label="قائمة الجوال"
          className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 shadow-sm md:hidden"
        >
          <div className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                handleHomeClick();
              }}
              className="rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-50 hover:text-[#0B1F3A]"
            >
              الرئيسية
            </a>
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-50 hover:text-[#0B1F3A]"
            >
              المميزات
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-50 hover:text-[#0B1F3A]"
            >
              كيف يعمل
            </a>
            <button
              type="button"
              onClick={handleStartClick}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#122B4F] cursor-pointer"
            >
              ابدأ الفحص
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
