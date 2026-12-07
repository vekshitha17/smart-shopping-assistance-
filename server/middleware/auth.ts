import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { NextFunction, Request, Response } from 'express';

const BCRYPT_ROUNDS = 10;
export const SESSION_COOKIE_NAME = 'ssa_session';

export interface JwtClaims {
  jti: string;
  sub: string;
  email: string;
  username: string;
  name: string;
  role: 'user' | 'admin';
}

export interface AuthedRequest extends Request {
  auth?: JwtClaims;
  token?: string;
  authSource?: 'bearer' | 'cookie';
}

export async function hashPasswordBcrypt(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPasswordBcrypt(password: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}

export function verifyPlainSecretTimingSafe(candidate: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(candidate, 'utf8').digest();
  const b = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

export class JwtSessionService {
  private readonly secret: string;
  private readonly revoked = new Set<string>();

  constructor(secretOverride?: string) {
    const envSecret = secretOverride ?? process.env.JWT_SECRET;
    this.secret = envSecret && envSecret.length >= 16
      ? envSecret
      : crypto.randomBytes(32).toString('hex');
  }

  sign(user: Omit<JwtClaims, 'jti'>, rememberMe = false): string {
    const jti = crypto.randomUUID();
    const expiresIn = rememberMe ? '7d' : '24h';
    return jwt.sign({ ...user, jti }, this.secret, { expiresIn });
  }

  verify(token: string): JwtClaims | null {
    try {
      const decoded = jwt.verify(token, this.secret) as JwtClaims;
      if (!decoded?.jti || !decoded?.sub) return null;
      if (this.revoked.has(decoded.jti)) return null;
      return decoded;
    } catch {
      return null;
    }
  }

  revoke(token: string): boolean {
    const claims = this.verify(token);
    if (!claims) return false;
    this.revoked.add(claims.jti);
    return true;
  }
}

export function extractBearer(authHeader?: string): string | null {
  if (!authHeader || typeof authHeader !== 'string') return null;
  const match = /^Bearer\s+([A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+)$/.exec(authHeader.trim());
  return match ? match[1] : null;
}

export function extractCookieToken(cookieHeader?: string): string | null {
  if (!cookieHeader || typeof cookieHeader !== 'string') return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    if (name !== SESSION_COOKIE_NAME) continue;
    const rawVal = part.slice(idx + 1).trim();
    try {
      const val = decodeURIComponent(rawVal);
      if (/^[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/.test(val)) {
        return val;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function extractSessionToken(req: Request): { token: string; source: 'bearer' | 'cookie' } | null {
  const bearer = extractBearer(req.headers.authorization);
  if (bearer) return { token: bearer, source: 'bearer' };
  const cookieToken = extractCookieToken(req.headers.cookie);
  if (cookieToken) return { token: cookieToken, source: 'cookie' };
  return null;
}

function isHttpsRequest(req: Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') return true;
  return Boolean(req.secure);
}

export function setSessionCookie(req: Request, res: Response, token: string, rememberMe = false): void {
  const maxAgeSeconds = rememberMe ? 7 * 24 * 60 * 60 : 24 * 60 * 60;
  const secure = isHttpsRequest(req);
  const segments = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSeconds}`,
    secure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (secure) {
    segments.push('Secure', 'Partitioned');
  }
  res.setHeader('Set-Cookie', segments.join('; '));
}

export function clearSessionCookie(req: Request, res: Response): void {
  const secure = isHttpsRequest(req);
  const segments = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    secure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (secure) {
    segments.push('Secure', 'Partitioned');
  }
  res.setHeader('Set-Cookie', segments.join('; '));
}

export function isCookieMutationCsrfSafe(req: Request): boolean {
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
  const host = typeof req.headers.host === 'string' ? req.headers.host : '';
  if (origin && host) {
    try {
      const parsed = new URL(origin);
      if (parsed.host === host) return true;
    } catch {
      return false;
    }
  }
  return false;
}

// Strip NoSQL injection operators ($-prefixed or dotted keys) recursively from request bodies/queries
export function sanitizeNoSqlPayload<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeNoSqlPayload(item)) as unknown as T;
  }
  if (input && typeof input === 'object') {
    const cleaned: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      if (key.startsWith('$') || key.includes('.')) continue;
      cleaned[key] = sanitizeNoSqlPayload(val);
    }
    return cleaned as T;
  }
  return input;
}

export function noSqlSanitizerMiddleware(req: Request, _res: Response, next: NextFunction) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeNoSqlPayload(req.body);
  }
  next();
}

export function validateEmailAddress(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const normalized = val.trim().toLowerCase();
  if (normalized.length < 5 || normalized.length > 254) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized) ? normalized : null;
}

export function validateUsername(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const normalized = val.trim().toLowerCase();
  return /^[a-z0-9_.-]{3,30}$/.test(normalized) ? normalized : null;
}

export function validatePasswordStrength(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  if (val.length < 8 || val.length > 128) return null;
  return val;
}
