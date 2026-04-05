import { Request, Response, NextFunction } from 'express';
import {
  registerUser,
  adminRegisterUser,
  loginUser,
  refreshTokens,
  logoutUser,
} from './auth.service';
import {
  registerSchema,
  adminRegisterSchema,
  loginSchema,
  refreshTokenSchema,
} from './auth.schema';
import { sendSuccess, sendCreated } from '../../utils/response';

// POST /auth/register — public, creates VIEWER account
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { body } = registerSchema.parse({ body: req.body });
    const user = await registerUser(body);
    sendCreated(res, user, 'Account created successfully');
  } catch (err) {
    next(err);
  }
};

// POST /auth/admin/register — ADMIN only, creates any role
export const adminRegister = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { body } = adminRegisterSchema.parse({ body: req.body });
    const user = await adminRegisterUser(body);
    sendCreated(res, user, 'User created successfully');
  } catch (err) {
    next(err);
  }
};

// POST /auth/login
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { body } = loginSchema.parse({ body: req.body });
    const result = await loginUser(body);
    sendSuccess(res, result, 'Login successful');
  } catch (err) {
    next(err);
  }
};

// POST /auth/refresh
export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { body } = refreshTokenSchema.parse({ body: req.body });
    const tokens = await refreshTokens(body);
    sendSuccess(res, tokens, 'Tokens refreshed');
  } catch (err) {
    next(err);
  }
};

// POST /auth/logout — requires valid access token
export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await logoutUser(req.user!.userId);
    sendSuccess(res, null, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};
