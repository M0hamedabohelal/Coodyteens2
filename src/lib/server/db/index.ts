export { getDb, resetTestDbForTesting } from './connection';
export {
  type UserRecord,
  type VoucherRecord,
  type VoucherView,
  type QuizAttemptRecord,
} from './schema';
export {
  hashPassword,
  verifyPassword,
  getUserByEmail,
  getUserById,
  createUser,
  changeUserPassword,
  updateUserSubscription,
} from './users';
export { getSetting, setSetting } from './settings';
export {
  revokeSessionJti,
  isSessionJtiRevoked,
  pruneExpiredRevokedJtis,
} from './sessionRevocations';
export { resolveSubscriptionEntitlements } from './entitlements';
export {
  getVoucher,
  listVouchers,
  createVoucherBatch,
  setVoucherActive,
  updateVoucherMaxUses,
  redeemVoucherTransaction,
} from './vouchers';
export {
  checkRateLimit,
  consumeRateLimits,
  recordFailedAttempt,
  recordFailedAttemptChecked,
  clearRateLimit,
} from './rateLimit';
export { listStudents, updateStudentAdminControls, updateStudentGrade } from './students';
export {
  getUserProgress,
  updateUserPreferencesProgress,
  countQuizAttempts,
  getQuizAttemptsForUser,
  recordQuizAttemptAndProgress,
  setUserProgressForTesting,
} from './progress';
