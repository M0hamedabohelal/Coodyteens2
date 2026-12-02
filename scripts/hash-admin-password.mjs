#!/usr/bin/env node
import crypto from 'node:crypto';
import readline from 'node:readline';

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

async function getPassword() {
  if (process.argv[2]) {
    return process.argv[2];
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question('Enter admin password to hash: ', (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

const password = await getPassword();
if (!password || password.trim().length === 0) {
  console.error('Error: Empty password provided.');
  process.exit(1);
}

const hash = hashPassword(password);
console.log('\nGenerated ADMIN_PASSWORD_HASH:');
console.log(hash);
console.log('\nAdd this to your environment or hosting variables:');
console.log(`ADMIN_PASSWORD_HASH="${hash}"\n`);
