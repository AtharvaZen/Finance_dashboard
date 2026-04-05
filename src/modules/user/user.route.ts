import { Router } from 'express';
import { create, list, update, remove } from './user.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/role.middleware';

export const userRouter = Router();

// All user routes require authentication
userRouter.use(authenticate);

userRouter.post('/', authorize('ADMIN'), create);
userRouter.get('/', authorize('ADMIN', 'ANALYST'), list);
userRouter.patch('/:id', authorize('ADMIN'), update);
userRouter.delete('/:id', authorize('ADMIN'), remove);
