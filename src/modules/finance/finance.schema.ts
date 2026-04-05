import { z } from 'zod';

export const createRecordSchema = z.object({
  body: z.object({
    amount: z.number().positive('Amount must be a positive number'),
    type: z.enum(['INCOME', 'EXPENSE']),
    category: z.string().min(1, 'Category is required'),
    date: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date format' }),
    note: z.string().optional(),
  }),
});

export const updateRecordSchema = z.object({
  body: z.object({
    amount: z.number().positive().optional(),
    type: z.enum(['INCOME', 'EXPENSE']).optional(),
    category: z.string().min(1).optional(),
    date: z
      .string()
      .refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid date format' })
      .optional(),
    note: z.string().optional(),
  }),
});

export const listRecordsSchema = z.object({
  query: z.object({
    type: z.enum(['INCOME', 'EXPENSE']).optional(),
    category: z.string().optional(),
    startDate: z
      .string()
      .refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid startDate' })
      .optional(),
    endDate: z
      .string()
      .refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid endDate' })
      .optional(),
    page: z.string().regex(/^\d+$/).optional(),
    limit: z.string().regex(/^\d+$/).optional(),
  }),
});

export type CreateRecordInput = z.infer<typeof createRecordSchema>['body'];
export type UpdateRecordInput = z.infer<typeof updateRecordSchema>['body'];
export type ListRecordsQuery = z.infer<typeof listRecordsSchema>['query'];
