import { FinanceRecord } from '../finance/finance.model';

export const getDashboardSummary = async () => {
  const baseMatch = { isDeleted: false };

  // 1. Total income, total expense, net balance
  const totalsAgg = await FinanceRecord.aggregate([
    { $match: baseMatch },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
      },
    },
  ]);

  const totals = { INCOME: 0, EXPENSE: 0 };
  for (const t of totalsAgg) {
    totals[t._id as 'INCOME' | 'EXPENSE'] = t.total;
  }
  const netBalance = totals.INCOME - totals.EXPENSE;

  // 2. Category-wise totals
  const categoryTotals = await FinanceRecord.aggregate([
    { $match: baseMatch },
    {
      $group: {
        _id: { type: '$type', category: '$category' },
        total: { $sum: '$amount' },
      },
    },
    {
      $project: {
        _id: 0,
        type: '$_id.type',
        category: '$_id.category',
        total: 1,
      },
    },
    { $sort: { total: -1 } },
  ]);

  // 3. Last 5 transactions
  const lastTransactions = await FinanceRecord.find(baseMatch)
    .sort({ date: -1 })
    .limit(5)
    .populate('userId', 'name email')
    .select('amount type category date note userId');

  // 4. Monthly trends (last 12 months)
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
  twelveMonthsAgo.setDate(1);
  twelveMonthsAgo.setHours(0, 0, 0, 0);

  const monthlyTrends = await FinanceRecord.aggregate([
    {
      $match: {
        ...baseMatch,
        date: { $gte: twelveMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
      },
    },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        type: '$_id.type',
        total: 1,
      },
    },
    { $sort: { year: 1, month: 1 } },
  ]);

  return {
    totalIncome: totals.INCOME,
    totalExpense: totals.EXPENSE,
    netBalance,
    categoryTotals,
    lastTransactions,
    monthlyTrends,
  };
};
