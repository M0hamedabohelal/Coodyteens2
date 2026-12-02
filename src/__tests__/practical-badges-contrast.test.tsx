import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';

const authState = {
  isAuthenticated: false,
  user: null as { id: string; gradeId?: string } | null,
  setGrade: vi.fn(),
};

const progressState = {
  isTopicCompleted: () => false,
  isTrackTermLocked: () => false,
  isTerm2Locked: false,
  progress: { selectedGradeId: 'grade-1' },
  setSelectedGradeId: vi.fn(),
};

vi.mock('@/features/curriculum', async () => {
  const actual =
    await vi.importActual<typeof import('@/features/curriculum')>('@/features/curriculum');
  return {
    ...actual,
    useCurriculum: () => ({
      programmingLanguages: [
        { id: 'python', gradeId: 'grade-1', termId: 'term-1', name: 'Python', topics: [] },
        { id: 'scratch', gradeId: 'grade-1', termId: 'term-2', name: 'Scratch', topics: [] },
        { id: 'html', gradeId: 'grade-1', termId: 'term-2', name: 'HTML5', topics: [] },
        { id: 'javascript', gradeId: 'grade-1', termId: 'term-2', name: 'JavaScript', topics: [] },
      ],
    }),
  };
});

vi.mock('@/features/progress', () => ({
  useProgress: () => progressState,
}));

vi.mock('@/features/auth', () => ({
  useAuth: () => authState,
}));

// NOTE: vitest runs with `isolate: false`, so the component module can
// already sit in the shared module registry (bound to the real
// `useCurriculum`) from another test file. Import it dynamically after
// `vi.resetModules()` so this file's mocks apply.
async function loadPage() {
  vi.resetModules();
  const mod = await import('@/features/programming/pages/PracticalCurriculumPage');
  return mod.PracticalCurriculumPage;
}

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((idx) => {
    const val = parseInt(hex.slice(idx, idx + 2), 16) / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe('PracticalCurriculumPage WCAG AA badge contrast (V6-04)', () => {
  it('renders accessible contrast colors for Python, Scratch, HTML, and JS badges', async () => {
    const PracticalCurriculumPage = await loadPage();
    const html = renderToStaticMarkup(
      <PracticalCurriculumPage onNavigate={vi.fn()} onSelectLanguage={vi.fn()} />,
    );

    expect(html).toContain('text-[#2B5F8A]');
    expect(html).toContain('text-orange-700');
    // The HTML badge now uses the --danger token (light #B4443A) instead of
    // the off-token rose-700, as part of the design-token sweep.
    expect(html).toContain('text-[var(--danger)]');
    expect(html).toContain('text-[#856404]');

    expect(html).not.toContain('text-[#3776AB]');
    expect(html).not.toContain('text-orange-600');
    expect(html).not.toContain('text-rose-600');
    expect(html).not.toContain('text-rose-700');

    // Verify mathematical WCAG AA (>= 4.5:1) against light surfaces
    expect(contrastRatio('#2B5F8A', '#E1EAF2')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#C2410C', '#FFEDD5')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#B4443A', '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#856404', '#FDF9D2')).toBeGreaterThanOrEqual(4.5);
  });
});
