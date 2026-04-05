import { Request, Response, NextFunction } from 'express';
import { createRecord, listRecords, updateRecord, deleteRecord } from './finance.service';
import { createRecordSchema, updateRecordSchema, listRecordsSchema } from './finance.schema';
import { sendSuccess, sendCreated } from '../../utils/response';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { body } = createRecordSchema.parse({ body: req.body });
    const record = await createRecord(req.user!.userId, body);
    sendCreated(res, record, 'Record created successfully');
  } catch (err) {
    next(err);
  }
};

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { query } = listRecordsSchema.parse({ query: req.query });
    const result = await listRecords(query);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { body } = updateRecordSchema.parse({ body: req.body });
    const record = await updateRecord(req.params.id, body);
    sendSuccess(res, record, 'Record updated successfully');
  } catch (err) {
    next(err);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await deleteRecord(req.params.id);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
};
