import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { mockUnits } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';

const ROOT = process.cwd();

function verifyPdfBacked(pdfUrl: string): boolean {
  if (!pdfUrl) return true;
  if (/^https?:\/\//i.test(pdfUrl)) return true;
  if (pdfUrl.startsWith('/materials/')) {
    const filename = pdfUrl.slice('/materials/'.length);
    const fullPath = path.join(ROOT, 'public', 'materials', filename);
    if (!fs.existsSync(fullPath)) return false;
    return fs.statSync(fullPath).size >= 1024;
  }
  return false;
}

describe('Honest Content Policy Regression Gate (V5-05)', () => {
  it('ensures no theoretical lesson advertises videoDuration or pdfPages/pdfSize without backing files', () => {
    for (const unit of mockUnits) {
      for (const lesson of unit.lessons) {
        if (!lesson.videoUrl) {
          expect(
            lesson.videoDuration,
            `Lesson ${lesson.id} has videoDuration without videoUrl`,
          ).toBe('');
        }
        if (!lesson.pdfUrl) {
          expect(lesson.pdfPages, `Lesson ${lesson.id} has pdfPages without pdfUrl`).toBe(0);
          expect(lesson.pdfSize, `Lesson ${lesson.id} has pdfSize without pdfUrl`).toBe('');
          expect(lesson.pdfTitle, `Lesson ${lesson.id} has pdfTitle without pdfUrl`).toBe('');
        } else {
          expect(
            verifyPdfBacked(lesson.pdfUrl),
            `Lesson ${lesson.id} points to missing/dummy PDF ${lesson.pdfUrl}`,
          ).toBe(true);
        }
      }
    }
  });

  it('ensures no practical topic advertises videoDuration or pdfPages without backing files', () => {
    for (const lang of mockProgrammingLanguages) {
      for (const topic of lang.topics) {
        if (!topic.videoUrl) {
          expect(topic.videoDuration, `Topic ${topic.id} has videoDuration without videoUrl`).toBe(
            '',
          );
        }
        if (!topic.pdfUrl) {
          expect(topic.pdfPages, `Topic ${topic.id} has pdfPages without pdfUrl`).toBe(0);
          expect(topic.pdfTitle, `Topic ${topic.id} has pdfTitle without pdfUrl`).toBe('');
        } else {
          expect(
            verifyPdfBacked(topic.pdfUrl),
            `Topic ${topic.id} points to missing/dummy PDF ${topic.pdfUrl}`,
          ).toBe(true);
        }
      }
    }
  });

  it('ensures /pricing and marketing surfaces do not promise unbacked video/PDF features when no lesson videos exist', () => {
    const hasAnyVideo =
      mockUnits.some((u) => u.lessons.some((l) => Boolean(l.videoUrl))) ||
      mockProgrammingLanguages.some((l) => l.topics.some((t) => Boolean(t.videoUrl)));
    const hasAnyPdf =
      mockUnits.some((u) => u.lessons.some((l) => Boolean(l.pdfUrl))) ||
      mockProgrammingLanguages.some((l) => l.topics.some((t) => Boolean(t.pdfUrl)));

    const storefrontFiles = [
      'src/features/billing/pages/PricingPage.tsx',
      'src/features/billing/components/pricing/PricingHeroTabs.tsx',
      'src/features/billing/components/pricing/PricingGrade1Plans.tsx',
      'src/features/billing/components/pricing/PricingGrade2Plans.tsx',
      'src/features/billing/components/pricing/PricingProgrammingSection.tsx',
      'src/features/billing/components/pricing/PricingComparisonFaq.tsx',
      'src/features/marketing/components/sections/PricingSection.tsx',
      'src/features/marketing/components/sections/TracksSection.tsx',
      'src/features/marketing/components/hero/HeroSection.tsx',
      'src/features/marketing/components/sections/FaqSection.tsx',
      'src/shell/layouts/Footer.tsx',
    ];

    for (const relPath of storefrontFiles) {
      const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
      if (!hasAnyVideo) {
        expect(content, `${relPath} mentions unbacked video promises`).not.toMatch(/فيديو/);
      }
      if (!hasAnyPdf) {
        expect(content, `${relPath} mentions unbacked PDF promises`).not.toMatch(/PDF/);
      }
    }
  });
});
