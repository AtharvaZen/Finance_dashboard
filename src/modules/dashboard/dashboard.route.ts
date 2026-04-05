import { Router } from 'express';
import { summary } from './dashboard.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/role.middleware';

export const dashboardRouter = Router();

dashboardRouter.use(authenticate);

dashboardRouter.get('/summary', authorize('ADMIN', 'ANALYST', 'VIEWER'), summary);
