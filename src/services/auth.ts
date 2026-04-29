// DRIFT (intentional): docs say this lives at `src/lib/auth.ts`, but it's at `src/services/auth.ts`.
import { createHash } from 'node:crypto';

export function hashPassword(pw: string): string {
  return createHash('sha256').update(pw).digest('hex');
}

export function verifyPassword(pw: string, hash: string): boolean {
  return hashPassword(pw) === hash;
}

export function issueToken(username: string): string {
  // very fake token for the demo
  return Buffer.from(`${username}:${Date.now()}`).toString('base64');
}
