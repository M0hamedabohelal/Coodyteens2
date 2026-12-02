export interface EnvValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateEnvironment(): EnvValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. SESSION_SECRET check
  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret) {
    errors.push('SESSION_SECRET is missing. It must be set.');
  } else if (sessionSecret.length < 32) {
    errors.push(
      `SESSION_SECRET length is ${sessionSecret.length}, but must be at least 32 characters.`,
    );
  }

  // 2. ADMIN_EMAILS check
  const adminEmails = process.env.ADMIN_EMAILS;
  if (!adminEmails || adminEmails.trim().length === 0) {
    errors.push('ADMIN_EMAILS is missing or empty.');
  } else {
    const list = adminEmails
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean);
    if (list.length === 0) {
      errors.push('ADMIN_EMAILS must contain at least one valid email address.');
    }
  }

  // 3. ADMIN_PASSWORD_HASH or ADMIN_PASSWORD check
  const adminHash = process.env.ADMIN_PASSWORD_HASH;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminHash && !adminPassword) {
    errors.push('Neither ADMIN_PASSWORD_HASH nor ADMIN_PASSWORD is set.');
  } else if (adminHash) {
    const parts = adminHash.split(':');
    if (parts.length !== 2 || parts[0].length !== 32 || parts[1].length !== 128) {
      errors.push('ADMIN_PASSWORD_HASH format is invalid (expected salt:derivedKey hex).');
    }
  } else if (adminPassword && adminPassword.length < 12) {
    errors.push(
      `ADMIN_PASSWORD is too short (${adminPassword.length} chars). Minimum is 12 characters.`,
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export async function register() {
  // Only execute on server side
  if (process.env.NEXT_RUNTIME === 'nodejs' || !process.env.NEXT_RUNTIME) {
    const result = validateEnvironment();
    for (const w of result.warnings) {
      console.warn(`[Instrumentation Warning] ${w}`);
    }
    if (!result.valid) {
      for (const err of result.errors) {
        console.error(`[Instrumentation Error] ${err}`);
      }
      if (process.env.NODE_ENV === 'production') {
        throw new Error(
          `[Instrumentation Fatal] Environment validation failed: ${result.errors.join('; ')}`,
        );
      }
    }
  }
}
