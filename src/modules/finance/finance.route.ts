import { Router } from 'express';
import { create, list, update, remove } from './finance.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/role.middleware';

export const financeRouter = Router();

financeRouter.use(authenticate);

financeRouter.post('/', authorize('ADMIN'), create);
financeRouter.get('/', authorize('ADMIN', 'ANALYST', 'VIEWER'), list);
financeRouter.patch('/:id', authorize('ADMIN'), update);
financeRouter.delete('/:id', authorize('ADMIN'), remove);
