import { Router } from 'express';
import { register, adminRegister, login, refresh, logout } from './auth.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/role.middleware';

export const authRouter = Router();

// Public
authRouter.post('/register', register);           // self-signup → always VIEWER
authRouter.post('/login', login);                 // returns accessToken + refreshToken
authRouter.post('/refresh', refresh);             // swap refreshToken for new pair

// Protected
authRouter.post('/logout', authenticate, logout); // revokes refresh token
authRouter.post(
  '/admin/register',
  authenticate,
  authorize('ADMIN'),
  adminRegister,                                  // admin creates any role
);
