import { FinanceRecord } from './finance.model';
import { CreateRecordInput, UpdateRecordInput, ListRecordsQuery } from './finance.schema';
import { AppError } from '../../utils/appError';

export const createRecord = async (userId: string, input: CreateRecordInput) => {
  const record = await FinanceRecord.create({
    userId,
    ...input,
    date: new Date(input.date),
  });
  return record;
};

export const listRecords = async (query: ListRecordsQuery) => {
  const page = parseInt(query.page ?? '1', 10);
  const limit = parseInt(query.limit ?? '10', 10);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { isDeleted: false };

  if (query.type) filter.type = query.type;
  if (query.category) filter.category = { $regex: query.category, $options: 'i' };

  if (query.startDate || query.endDate) {
    const dateFilter: Record<string, Date> = {};
    if (query.startDate) dateFilter.$gte = new Date(query.startDate);
    if (query.endDate) dateFilter.$lte = new Date(query.endDate);
    filter.date = dateFilter;
  }

  const [records, total] = await Promise.all([
    FinanceRecord.find(filter)
      .populate('userId', 'name email')
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit),
    FinanceRecord.countDocuments(filter),
  ]);

  return {
    records,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

export const updateRecord = async (id: string, input: UpdateRecordInput) => {
  const updateData: Record<string, unknown> = { ...input };
  if (input.date) updateData.date = new Date(input.date);

  const record = await FinanceRecord.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $set: updateData },
    { new: true },
  );

  if (!record) throw new AppError('Record not found', 404);
  return record;
};

export const deleteRecord = async (id: string) => {
  const record = await FinanceRecord.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $set: { isDeleted: true } },
    { new: true },
  );

  if (!record) throw new AppError('Record not found', 404);
  return { message: 'Record deleted successfully' };
};
