import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';

export const authorize = (...allowedRoles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Not authenticated', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(`Access denied. Required roles: ${allowedRoles.join(', ')}`, 403),
      );
    }

    next();
  };
};
