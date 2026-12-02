import type { AcademicSemesterId } from '@/lib/academicTermPolicy';
import type { AccessControlPolicy } from '@/lib/accessControlPolicy';
import { apiClient } from '@/lib/client/api';

export interface AdminStudentRecord {
  id: string;
  name: string;
  email: string;
  gradeId: string;
  studentPhone: string;
  parentPhone: string;
  subscriptionType: 'none' | 'unit' | 'term';
  subscribedUnitIds: string[];
  createdAt: number;
}

export interface AccessControlOverviewResponse {
  activeSemester: AcademicSemesterId;
  policy: AccessControlPolicy;
}

export interface UpdateStudentAccessPayload {
  studentId: string;
  gradeId?: 'grade-1' | 'grade-2';
  subscriptionType?: 'none' | 'unit' | 'term';
  subscribedUnitIds?: string[];
}

/**
 * Unified client service adapter for Admin dashboard control actions.
 * Currently backed by Next.js API routes + SQLite; swap BASE_PREFIX or individual
 * endpoints when connecting the external backend without rewriting UI components.
 * All requests go through the central client (`@/lib/client/api`), which
 * resolves the API base URL and throws a typed `ApiError` on non-OK responses.
 */
export const adminControlService = {
  async getAccessControl(): Promise<AccessControlOverviewResponse> {
    return apiClient.get<AccessControlOverviewResponse>('/api/admin/access-control', {
      cache: 'no-store',
    });
  },

  async saveAccessControl(
    policy: AccessControlPolicy,
    activeSemester?: AcademicSemesterId,
  ): Promise<AccessControlOverviewResponse & { success: true }> {
    return apiClient.put<AccessControlOverviewResponse & { success: true }>(
      '/api/admin/access-control',
      { policy, activeSemester },
    );
  },

  async setActiveSemester(
    activeSemester: AcademicSemesterId,
  ): Promise<{ success: boolean; activeSemester: AcademicSemesterId }> {
    return apiClient.post<{ success: boolean; activeSemester: AcademicSemesterId }>(
      '/api/admin/term',
      { activeSemester },
    );
  },

  async updateStudentAccess(
    payload: UpdateStudentAccessPayload,
  ): Promise<{ success: boolean; message: string; student: AdminStudentRecord }> {
    return apiClient.patch<{ success: boolean; message: string; student: AdminStudentRecord }>(
      '/api/admin/students',
      payload,
    );
  },
};
