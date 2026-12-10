import jwt from 'jsonwebtoken';

const secret = process.env['SESSION_SECRET'] || 'fallback-secret-change-me';

export interface JwtPayload {
  userId: string;
  role: 'admin' | 'customer';
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, secret, { expiresIn: '7d' });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, secret) as JwtPayload;
  } catch {
    return null;
  }
}
