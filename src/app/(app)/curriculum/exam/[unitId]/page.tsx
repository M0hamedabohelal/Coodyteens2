import { notFound } from 'next/navigation';
import { mockUnits } from '@/features/curriculum/data/mockCurriculum';
import { UnitExamClient } from '@/features/quiz/pages/UnitExamClient';

export default async function ExamPage({ params }: { params: Promise<{ unitId: string }> }) {
  const { unitId } = await params;

  const unit = mockUnits.find((u) => u.id === unitId);

  if (!unit || !unit.examQuestions || unit.examQuestions.length === 0) {
    notFound();
  }

  return <UnitExamClient unitId={unitId} />;
}
