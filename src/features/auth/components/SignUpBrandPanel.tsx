'use client';

import React from 'react';
import Image from 'next/image';
import { ShieldCheck } from 'lucide-react';

export const SignUpBrandPanel: React.FC = () => (
  <div className="hidden lg:flex w-6/12 xl:w-7/12 bg-gradient-to-br from-[#0B2E24] via-[#103D30] to-[#081F18] text-white p-10 lg:p-14 flex-col justify-between relative overflow-hidden">
    <div className="absolute top-1/4 -start-20 w-80 h-80 rounded-full border border-white/10 pointer-events-none" />
    <div className="absolute top-1/4 -start-10 w-60 h-60 rounded-full border border-amber-400/10 pointer-events-none" />
    <div className="absolute bottom-10 end-10 w-96 h-96 rounded-full border border-white/10 pointer-events-none" />

    <div className="relative z-10 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="relative w-11 h-11 rounded-full border-2 border-amber-400/80 shadow-md shadow-amber-500/20 overflow-hidden shrink-0 bg-white/10 flex items-center justify-center">
          <Image
            src="/logo-mascot-characters-v2.webp"
            alt="شعار CodyTeens"
            width={44}
            height={44}
            className="w-full h-full object-contain p-0.5 select-none"
            priority
          />
        </div>
        <div>
          <span className="font-heading font-extrabold text-2xl tracking-tight text-white leading-none block">
            CodyTeens
          </span>
        </div>
      </div>
    </div>

    <div className="relative z-10 my-auto py-5 flex flex-col items-center text-center">
      <div className="relative w-56 h-56 sm:w-64 sm:h-64 mb-5 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-400/30 via-emerald-400/20 to-teal-400/20 blur-3xl pointer-events-none" />

        <div className="relative w-full h-full rounded-full border-4 border-amber-400/90 shadow-2xl shadow-black/60 overflow-hidden bg-gradient-to-b from-[#0F382C] to-[#07241B] flex items-center justify-center">
          <Image
            src="/logo-mascot-characters-v2.webp"
            alt="شخصيات منصة المتفوق CodyTeens"
            fill
            priority
            sizes="(max-width: 640px) 224px, 256px"
            className="object-contain select-none p-3 drop-shadow-xl"
          />
        </div>
      </div>

      <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-white leading-snug mb-3 max-w-md">
        خطوتك الأولى نحو التفوق
        <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-emerald-200 to-white">
          في الحاسب والبرمجة
        </span>
      </h2>
      <p className="text-white/80 text-sm leading-relaxed mb-5 max-w-md font-body">
        بمجرد التسجيل، يفتح لك نظام التعلم الذكي المنهج المقرر لصفك الدراسي، مع شروحات نواتج التعلم
        وتدريب برمجي واقعي يحاكي امتحان التابلت.
      </p>

      <div className="grid grid-cols-3 gap-2.5 w-full max-w-md pt-4 border-t border-white/10 text-xs">
        <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10 text-center backdrop-blur-sm transition-transform hover:scale-[1.02]">
          <span className="font-bold text-white block font-heading">منهج معتمد</span>
          <span className="text-xs text-white/75 block mt-0.5">أولى وتانية ثانوي</span>
        </div>
        <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10 text-center backdrop-blur-sm transition-transform hover:scale-[1.02]">
          <span className="font-bold text-white block font-heading">محرر كود</span>
          <span className="text-xs text-white/75 block mt-0.5">Python مباشر</span>
        </div>
        <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10 text-center backdrop-blur-sm transition-transform hover:scale-[1.02]">
          <span className="font-bold text-white block font-heading">امتحان تابلت</span>
          <span className="text-xs text-white/75 block mt-0.5">تصحيح فوري</span>
        </div>
      </div>
    </div>

    <div className="relative z-10 flex items-center justify-between text-xs text-white/60 pt-4 border-t border-white/10">
      <span className="flex items-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span>منظومة التعليم الثانوي التفاعلية</span>
      </span>
      <span>مطابق لوزارة التربية والتعليم 2026</span>
    </div>
  </div>
);
