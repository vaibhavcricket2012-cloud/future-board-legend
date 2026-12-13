import React from 'react';
import { BookOpenCheck, Sparkles, ShieldCheck, GraduationCap, ArrowRight } from 'lucide-react';
import { VAIBHAV_WELCOME_PARAGRAPHS } from '../data/curriculum';
import { BrandLogo } from './BrandLogo';

interface WelcomeModalProps {
  onEnterHub: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ onEnterHub }) => {
  return (
    <div className="min-h-[calc(100vh-120px)] flex items-center justify-center px-4 py-8 sm:py-12">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-amber-200/80 bg-white shadow-2xl shadow-indigo-950/10">
        {/* Celebratory academic ribbon header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 px-6 py-7 sm:px-10 sm:py-9 text-white">
          <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-amber-400/15 blur-2xl" />
          <div className="absolute -left-8 bottom-0 h-32 w-32 rounded-full bg-emerald-400/10 blur-2xl" />

          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/15 px-3.5 py-1 text-xs font-semibold tracking-wide text-amber-200">
              <GraduationCap className="h-4 w-4" />
              CBSE CLASS X • MATHEMATICS BASIC (CODE 241)
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-indigo-100">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Vaibhav&apos;s Welcome Note
            </div>
          </div>

          <div className="relative mt-4 flex items-center gap-4">
            <BrandLogo size={56} className="shrink-0 drop-shadow-lg" />
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Future Board Legend
              </h1>
              <p className="mt-1 text-sm text-indigo-200">
                A Personal Welcome Note from Vaibhav • Your Basics-to-Board Hub (Chapters 1 to 14)
              </p>
            </div>
          </div>
        </div>

        {/* Exact Word-for-Word Letter */}
        <div className="bg-[radial-gradient(#e7e5e4_1px,transparent_1px)] [background-size:20px_20px] bg-stone-50/40 px-6 py-7 sm:px-10 sm:py-9">
          <div className="rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs">
            <div className="space-y-4 text-[15.5px] sm:text-base leading-relaxed text-slate-700">
              {VAIBHAV_WELCOME_PARAGRAPHS.map((paragraph, pIdx) => {
                const isFirst = pIdx === 0;
                const isLast = pIdx === VAIBHAV_WELCOME_PARAGRAPHS.length - 1;
                return (
                  <p
                    key={pIdx}
                    className={`${
                      isFirst
                        ? 'font-display text-lg sm:text-xl font-bold text-indigo-950'
                        : isLast
                          ? 'whitespace-pre-line font-display text-base sm:text-lg font-semibold text-indigo-900 pt-2'
                          : ''
                    }`}
                  >
                    {paragraph.map((seg, sIdx) =>
                      seg.bold ? (
                        <strong
                          key={sIdx}
                          className="font-bold text-indigo-950 bg-amber-100/70 px-1 rounded"
                        >
                          {seg.text}
                        </strong>
                      ) : (
                        <React.Fragment key={sIdx}>{seg.text}</React.Fragment>
                      )
                    )}
                  </p>
                );
              })}
            </div>
          </div>

          {/* Highlight pills */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-slate-600">
              <BookOpenCheck className="h-4 w-4 shrink-0 text-indigo-600" />
              <span>Class 3–10 Basics Clearance</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-slate-600">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Lifetime Offline Vault</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-slate-600">
              <Sparkles className="h-4 w-4 shrink-0 text-amber-500" />
              <span>60-Q Banks + Unique Papers</span>
            </div>
          </div>

          {/* Primary CTA */}
          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={onEnterHub}
              className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-indigo-700 to-indigo-900 px-8 py-4 text-base font-bold text-white shadow-lg shadow-indigo-900/25 transition-all hover:from-indigo-600 hover:to-indigo-800 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              <span>Enter Study Hub &amp; Basics Clearance →</span>
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1 hidden" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
