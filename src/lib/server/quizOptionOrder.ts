import crypto from 'node:crypto';
import type { Question } from '@/shared/types';
import { getSessionSecret } from '@/lib/session';

interface QuizOptionOrderPayload {
  version: 1;
  quizId: string;
  userKey: string;
  expiresAt: number;
  orders: Record<string, number[]>;
}

const TOKEN_LIFETIME_MS = 60 * 60 * 1000;

function secret(): string {
  const value = getSessionSecret();
  if (!value) throw new Error('session_secret_not_configured');
  return value;
}

function encryptionKey(): Buffer {
  return crypto.createHash('sha256').update(secret()).digest();
}

function shuffleIndexes(length: number): number[] {
  const indexes = Array.from({ length }, (_, index) => index);
  for (let i = indexes.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [indexes[i], indexes[j]] = [indexes[j], indexes[i]];
  }
  return indexes;
}

function encodeToken(payload: QuizOptionOrderPayload): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  return [
    iv.toString('base64url'),
    cipher.getAuthTag().toString('base64url'),
    encrypted.toString('base64url'),
  ].join('.');
}

function decodeToken(token: string): QuizOptionOrderPayload | null {
  const [ivPart, tagPart, encryptedPart, extra] = token.split('.');
  if (!ivPart || !tagPart || !encryptedPart || extra) return null;
  try {
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      encryptionKey(),
      Buffer.from(ivPart, 'base64url'),
    );
    decipher.setAuthTag(Buffer.from(tagPart, 'base64url'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(encryptedPart, 'base64url')),
      decipher.final(),
    ]);
    const payload = JSON.parse(decrypted.toString('utf8')) as QuizOptionOrderPayload;
    if (
      payload.version !== 1 ||
      typeof payload.quizId !== 'string' ||
      typeof payload.userKey !== 'string' ||
      typeof payload.expiresAt !== 'number' ||
      payload.expiresAt <= Date.now() ||
      !payload.orders ||
      typeof payload.orders !== 'object' ||
      Array.isArray(payload.orders)
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function isValidOrder(order: unknown, optionCount: number): order is number[] {
  if (!Array.isArray(order) || order.length !== optionCount) return false;
  const values = new Set(order);
  return (
    values.size === optionCount &&
    order.every((value) => Number.isInteger(value) && value >= 0 && value < optionCount)
  );
}

/**
 * Issues a fresh option shuffle for an attempt. Option-order tokens are
 * NEVER reused across attempts: reusing one would let a student map the
 * revealed answers from a previous attempt onto the next attempt's layout.
 * The `reusableToken` parameter is accepted for call-site compatibility but
 * is deliberately ignored.
 */
export function prepareQuizOptionOrder(
  quizId: string,
  userKey: string,
  questions: Question[],
  _reusableToken?: string | null,
): { questions: Question[]; optionOrderToken: string } {
  const payload: QuizOptionOrderPayload = {
    version: 1,
    quizId,
    userKey,
    expiresAt: Date.now() + TOKEN_LIFETIME_MS,
    orders: Object.fromEntries(
      questions.map((question) => [question.id, shuffleIndexes(question.options.length)]),
    ),
  };

  return {
    questions: questions.map(({ id, text, options }) => ({
      id,
      text,
      options: payload.orders[id].map((index) => options[index]),
    })),
    optionOrderToken: encodeToken(payload),
  };
}

export function verifyQuizOptionOrder(
  quizId: string,
  userKey: string,
  questions: Question[],
  token: string,
): Record<string, number[]> | null {
  const payload = decodeToken(token);
  if (!payload || payload.quizId !== quizId || payload.userKey !== userKey) return null;

  const orders: Record<string, number[]> = {};
  for (const question of questions) {
    const order = payload.orders[question.id];
    if (!isValidOrder(order, question.options.length)) return null;
    orders[question.id] = order;
  }
  return orders;
}

export function mapDisplayAnswersToOriginal(
  answers: Record<string, number>,
  questions: Question[],
  orders: Record<string, number[]>,
): Record<string, number> | null {
  const byId = new Map(questions.map((question) => [question.id, question]));
  const mapped: Record<string, number> = {};
  for (const [questionId, displayIndex] of Object.entries(answers)) {
    const question = byId.get(questionId);
    const order = orders[questionId];
    if (!question || !isValidOrder(order, question.options.length)) return null;
    if (!Number.isInteger(displayIndex) || displayIndex < 0 || displayIndex >= order.length)
      return null;
    mapped[questionId] = order[displayIndex];
  }
  return mapped;
}
