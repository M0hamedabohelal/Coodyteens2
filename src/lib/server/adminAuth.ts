import crypto from 'node:crypto';
import { verifyPassword } from './db';

/**
 * Timing-safe string comparison.
 * Compares two strings in constant time, preventing timing-leak attacks.
 */
export function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Dummy comparison to prevent timing discrepancies on different lengths
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Validates admin password against ADMIN_PASSWORD_HASH (scrypt) or ADMIN_PASSWORD (timing-safe).
 * Returns true if valid, false otherwise.
 */
export function verifyAdminPassword(candidate: string): boolean {
  if (!candidate || typeof candidate !== 'string') {
    return false;
  }

  const adminHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (adminHash) {
    return verifyPassword(candidate, adminHash);
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminPassword) {
    return timingSafeCompare(candidate, adminPassword);
  }

  return false;
}
