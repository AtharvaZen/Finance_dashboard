import { Request, Response, NextFunction } from 'express';
import { getDashboardSummary } from './dashboard.service';
import { sendSuccess } from '../../utils/response';

export const summary = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await getDashboardSummary();
    sendSuccess(res, data, 'Dashboard summary fetched');
  } catch (err) {
    next(err);
  }
};
