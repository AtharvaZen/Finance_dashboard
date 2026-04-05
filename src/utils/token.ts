import jwt from 'jsonwebtoken';
import { AppError } from './appError';

export interface TokenPayload {
  userId: string;
  role: string;
}

// Short-lived — used for API calls (15 minutes)
export const generateAccessToken = (payload: TokenPayload): string => {
  const secret = process.env.JWT_ACCESS_SECRET as string;
  if (!secret) throw new AppError('JWT_ACCESS_SECRET is not defined', 500);

  return jwt.sign(payload, secret, { expiresIn: '15m' } as jwt.SignOptions);
};

// Long-lived — used only to obtain a new access token (7 days)
export const generateRefreshToken = (payload: TokenPayload): string => {
  const secret = process.env.JWT_REFRESH_SECRET as string;
  if (!secret) throw new AppError('JWT_REFRESH_SECRET is not defined', 500);

  return jwt.sign(payload, secret, { expiresIn: '7d' } as jwt.SignOptions);
};

export const verifyAccessToken = (token: string): TokenPayload => {
  const secret = process.env.JWT_ACCESS_SECRET as string;
  try {
    return jwt.verify(token, secret) as TokenPayload;
  } catch {
    throw new AppError('Invalid or expired access token', 401);
  }
};

export const verifyRefreshToken = (token: string): TokenPayload => {
  const secret = process.env.JWT_REFRESH_SECRET as string;
  try {
    return jwt.verify(token, secret) as TokenPayload;
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }
};
