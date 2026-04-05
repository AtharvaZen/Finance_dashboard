import { Request, Response, NextFunction } from 'express';
import { createUser, listUsers, updateUser, deleteUser } from './user.service';
import { createUserSchema, updateUserSchema, listUsersSchema } from './user.schema';
import { sendSuccess, sendCreated } from '../../utils/response';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { body } = createUserSchema.parse({ body: req.body });
    const user = await createUser(body);
    sendCreated(res, user, 'User created successfully');
  } catch (err) {
    next(err);
  }
};

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { query } = listUsersSchema.parse({ query: req.query });
    const result = await listUsers(query);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { body } = updateUserSchema.parse({ body: req.body });
    const user = await updateUser(req.params.id, body);
    sendSuccess(res, user, 'User updated successfully');
  } catch (err) {
    next(err);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await deleteUser(req.params.id);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
};
