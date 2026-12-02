import React from 'react';
import { Topic } from '@/shared/types';

interface TopicConceptSectionsProps {
  description?: string;
  contentSections?: Topic['contentSections'];
}

export const TopicConceptSections: React.FC<TopicConceptSectionsProps> = ({
  description,
  contentSections,
}) => {
  if (!description && (!contentSections || contentSections.length === 0)) {
    return null;
  }

  return (
    <section className="space-y-4">
      {description && (
        <div className="p-6 rounded-card bg-[var(--surface)] border border-[var(--line)] shadow-nile-1">
          <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-[1.85]">
            {description}
          </p>
        </div>
      )}

      {contentSections && contentSections.length > 0 && (
        <div className="space-y-4">
          {contentSections.map((sec) => (
            <div
              key={sec.id}
              className="p-6 rounded-card bg-[var(--surface)] border border-[var(--line)] shadow-nile-1 space-y-3"
            >
              <h2 className="text-base sm:text-lg font-heading font-bold text-[var(--ink)]">
                {sec.title}
              </h2>
              <p className="text-sm text-[var(--ink-muted)] leading-[1.8]">{sec.body}</p>
              {sec.codeSnippet && (
                <pre
                  dir="ltr"
                  className="p-4 rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs overflow-x-auto border border-slate-800"
                >
                  {sec.codeSnippet}
                </pre>
              )}
              {sec.tip && (
                <div className="p-3 rounded-xl bg-[var(--primary-soft)]/50 border border-[var(--primary)]/20 text-xs text-[var(--ink)]">
                  <strong className="text-[var(--primary)]">ملاحظة: </strong>
                  {sec.tip}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
