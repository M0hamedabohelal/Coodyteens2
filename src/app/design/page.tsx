'use client';

import { useState } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button, Tabs } from '@/shared/ui';
import { useTheme } from '@/shared/context';
import { DesignSystemSections } from '@/features/design/components/DesignSystemSections';
import { ArrowRight, Moon, Sun } from 'lucide-react';

const COLOR_TOKENS = [
  { name: 'bg', cssVar: 'var(--bg)', light: '#FAF6EF', dark: '#0B1411', bordered: true },
  { name: 'surface', cssVar: 'var(--surface)', light: '#FFFFFF', dark: '#14211C', bordered: true },
  { name: 'primary', cssVar: 'var(--primary)', light: '#0E5E4E', dark: '#5BB9A0', bordered: false },
  { name: 'accent', cssVar: 'var(--accent)', light: '#A84A2C', dark: '#E08A6A', bordered: false },
  { name: 'gold', cssVar: 'var(--gold)', light: '#966208', dark: '#E5AF4A', bordered: false },
  { name: 'line', cssVar: 'var(--line)', light: '#E5DED2', dark: '#24352D', bordered: false },
] as const;

const DESIGN_TABS = [
  { id: 'buttons', label: 'الأزرار (Buttons)' },
  { id: 'inputs', label: 'الحقول (Inputs & Select)' },
  { id: 'cards', label: 'البطاقات والوسوم (Cards & Badges)' },
  { id: 'tables', label: 'الجداول (Tables)' },
  { id: 'misc', label: 'متفرقات (Skeleton, Switch, Avatar)' },
];

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('buttons');
  const [switchChecked, setSwitchChecked] = useState(true);
  const [inputText, setInputText] = useState('');
  const [selectValue, setSelectValue] = useState('python');

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-body py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 mb-8 border-b border-[var(--line)]">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link
                href="/"
                className="text-xs text-[var(--primary)] hover:underline inline-flex items-center gap-1"
              >
                <ArrowRight className="w-3.5 h-3.5 ltr:rotate-180" aria-hidden="true" /> العودة
                للرئيسية
              </Link>
              <span className="text-xs text-[var(--ink-muted)]">•</span>
              <span className="text-xs text-[var(--ink-muted)]">
                معرض نظام التصميم (Nile Modern)
              </span>
            </div>
            <h1 className="text-3xl font-bold font-heading text-[var(--ink)]">
              نظام تصميم «نيل مودرن»
            </h1>
            <p className="text-sm text-[var(--ink-muted)] mt-1">
              لوحة فحص واختبار جميع مكوّنات الواجهة، الألوان، والحالات التفاعلية.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              icon={
                theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-[var(--gold)]" />
                ) : (
                  <Moon className="w-4 h-4 text-[var(--primary)]" />
                )
              }
              onClick={toggleTheme}
            >
              الوضع: {theme === 'dark' ? 'داكن' : 'فاتح'}
            </Button>
          </div>
        </div>

        <section className="mb-12">
          <h2 className="text-lg font-bold font-heading mb-4 text-[var(--ink)]">
            لوحة الألوان الأساسية (Tokens)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {COLOR_TOKENS.map((token) => (
              <div
                key={token.name}
                className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-center"
              >
                <div
                  className={`h-8 rounded-lg mb-2 ${token.bordered ? 'border border-[var(--line)]' : ''}`}
                  style={{ backgroundColor: token.cssVar }}
                />
                <span className="text-xs font-semibold block text-[var(--ink)]">{token.name}</span>
                <span className="text-xs text-[var(--ink-muted)] font-mono">
                  {theme === 'dark' ? token.dark : token.light}
                </span>
              </div>
            ))}
          </div>
        </section>

        <Tabs tabs={DESIGN_TABS} activeTab={activeTab} onChange={setActiveTab} className="mb-8" />

        <DesignSystemSections
          activeTab={activeTab}
          inputText={inputText}
          onInputTextChange={setInputText}
          selectValue={selectValue}
          onSelectValueChange={setSelectValue}
          switchChecked={switchChecked}
          onSwitchCheckedChange={setSwitchChecked}
        />
      </div>
    </div>
  );
}
