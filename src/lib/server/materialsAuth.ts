import { mockUnits } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import {
  type AcademicSemesterId,
  DEFAULT_ACTIVE_SEMESTER,
  isTermLockedForGrade,
} from '@/lib/academicTermPolicy';
import {
  type AccessControlPolicy,
  DEFAULT_ACCESS_CONTROL_POLICY,
  getTrackAccessOverride,
  getUnitAccessOverride,
  resolveAdminLockReason,
} from '@/lib/accessControlPolicy';
import type { UserAuthContext } from './quizCatalog';

export interface MaterialDescriptor {
  filename: string;
  gradeId?: string;
  semesterId?: string;
  unitId?: string;
  languageId?: string;
  requiresTerm: boolean;
  isFreePreview: boolean;
}

export interface MaterialAuthResult {
  allowed: boolean;
  status: number;
  error?: string;
  message?: string;
  isPublicCacheable?: boolean;
}

const MATERIAL_MAP = new Map<string, MaterialDescriptor>();

function buildMaterialMap() {
  if (MATERIAL_MAP.size > 0) return;

  for (const unit of mockUnits) {
    for (const lesson of unit.lessons) {
      if (lesson.pdfUrl && lesson.pdfUrl.startsWith('/materials/')) {
        const filename = lesson.pdfUrl.slice('/materials/'.length);
        MATERIAL_MAP.set(filename, {
          filename,
          gradeId: unit.gradeId,
          semesterId: unit.semesterId,
          unitId: unit.id,
          requiresTerm: false,
          isFreePreview: lesson.id === 'g1-u1-l1' || lesson.id === 'u1-l1',
        });
      }
    }
  }

  for (const lang of mockProgrammingLanguages) {
    const semesterId =
      lang.gradeId === 'grade-1' ? (lang.termId === 'term-2' ? 'sem-2' : 'sem-1') : 'all';
    for (const topic of lang.topics) {
      if (topic.pdfUrl && topic.pdfUrl.startsWith('/materials/')) {
        const filename = topic.pdfUrl.slice('/materials/'.length);
        MATERIAL_MAP.set(filename, {
          filename,
          gradeId: lang.gradeId,
          semesterId,
          languageId: lang.id,
          requiresTerm: false,
          isFreePreview: false,
        });
      }
    }
  }
}

/** Resolves material entitlement metadata from the curriculum mapping only. */
export function resolveMaterialDescriptor(filename: string): MaterialDescriptor {
  buildMaterialMap();
  const mapped = MATERIAL_MAP.get(filename);
  if (mapped) return mapped;

  // A filename that starts with a real curriculum unit id
  // (`<unitId>-<rest>.pdf`, e.g. `unit-1-test-summary.pdf`) belongs to that
  // unit: the prefix is resolved against the curriculum data, never guessed.
  // Anything else stays unmapped and fails closed below.
  const inferredUnit = [...mockUnits]
    .sort((a, b) => b.id.length - a.id.length)
    .find((unit) => filename.startsWith(`${unit.id}-`));
  if (inferredUnit) {
    return {
      filename,
      gradeId: inferredUnit.gradeId,
      semesterId: inferredUnit.semesterId,
      unitId: inferredUnit.id,
      requiresTerm: false,
      isFreePreview: false,
    };
  }

  // No curriculum unit matches this filename: an unmapped file must never
  // be reachable through a guessed unit/track name. Fail closed instead.
  return {
    filename,
    requiresTerm: true,
    isFreePreview: false,
  };
}

/** Enforces session, term-lock, and unit/track/term entitlements before serving any material file. */
export function authorizeMaterialAccess(
  user: UserAuthContext | null | undefined,
  filename: string,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
): MaterialAuthResult {
  const descriptor = resolveMaterialDescriptor(filename);

  if (user?.role === 'admin') {
    return { allowed: true, status: 200, isPublicCacheable: false };
  }

  const override = descriptor.unitId
    ? getUnitAccessOverride(accessPolicy, descriptor.unitId)
    : descriptor.languageId
      ? getTrackAccessOverride(accessPolicy, descriptor.languageId)
      : undefined;

  if (override?.mode === 'locked') {
    return {
      allowed: false,
      status: 403,
      error: 'admin_locked',
      message: resolveAdminLockReason(override),
      isPublicCacheable: false,
    };
  }

  if (descriptor.isFreePreview) {
    return { allowed: true, status: 200, isPublicCacheable: true };
  }

  if (!user) {
    return {
      allowed: false,
      status: 401,
      error: 'unauthorized',
      message: 'يرجى تسجيل الدخول للوصول إلى هذا الملف.',
    };
  }

  if (override?.mode === 'free_preview') {
    return { allowed: true, status: 200, isPublicCacheable: false };
  }

  if (
    descriptor.gradeId &&
    isTermLockedForGrade(descriptor.gradeId, descriptor.semesterId, activeSemester)
  ) {
    return {
      allowed: false,
      status: 403,
      error: 'term_locked',
      message: 'ملفات الترم الثاني مقفولة حالياً أثناء الفصل الدراسي الأول.',
    };
  }

  const subType = user.subscription_type || 'none';
  let userUnits: string[] = [];
  try {
    userUnits = JSON.parse(user.subscribed_unit_ids || '[]');
  } catch {
    userUnits = [];
  }

  const hasTerm = subType === 'term';
  if (hasTerm) {
    return { allowed: true, status: 200, isPublicCacheable: false };
  }

  // Explicit requiresTerm enforcement: a material flagged requiresTerm is
  // only reachable with a term subscription (or admin, handled above) —
  // a single-unit subscription is not enough.
  if (descriptor.requiresTerm) {
    return {
      allowed: false,
      status: 403,
      error: 'subscription_required',
      message: 'الوصول إلى هذا الملف يتطلب اشتراك الترم الكامل.',
    };
  }

  if (descriptor.unitId && userUnits.includes(descriptor.unitId)) {
    return { allowed: true, status: 200, isPublicCacheable: false };
  }

  if (descriptor.languageId && userUnits.includes(`track-${descriptor.languageId}`)) {
    return { allowed: true, status: 200, isPublicCacheable: false };
  }

  return {
    allowed: false,
    status: 403,
    error: 'subscription_required',
    message: 'الوصول إلى هذا الملف يتطلب اشتراكاً سارياً بالوحدة أو الترم.',
  };
}
