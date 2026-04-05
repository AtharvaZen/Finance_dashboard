import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../modules/user/user.model';
import { FinanceRecord } from '../modules/finance/finance.model';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/finance-dashboard';

const categories = ['Salary', 'Freelance', 'Rent', 'Groceries', 'Utilities', 'Entertainment', 'Travel', 'Healthcare'];

const randomDate = (start: Date, end: Date) =>
  new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));

const seed = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await User.deleteMany({});
  await FinanceRecord.deleteMany({});
  console.log('Cleared existing data');

  const hashedPassword = await bcrypt.hash('password123', 12);

  // Seed users
  const users = await User.insertMany([
    { name: 'Alice Admin', email: 'admin@example.com', password: hashedPassword, role: 'ADMIN', status: 'ACTIVE' },
    { name: 'Bob Analyst', email: 'analyst@example.com', password: hashedPassword, role: 'ANALYST', status: 'ACTIVE' },
    { name: 'Carol Viewer', email: 'viewer@example.com', password: hashedPassword, role: 'VIEWER', status: 'ACTIVE' },
  ]);
  console.log(`✅ Seeded ${users.length} users`);

  // Seed finance records
  const records = [];
  const startDate = new Date('2024-01-01');
  const endDate = new Date();

  for (let i = 0; i < 60; i++) {
    const type = Math.random() > 0.45 ? 'EXPENSE' : 'INCOME';
    const category = type === 'INCOME'
      ? ['Salary', 'Freelance'][Math.floor(Math.random() * 2)]
      : categories.slice(2)[Math.floor(Math.random() * (categories.length - 2))];

    records.push({
      userId: users[Math.floor(Math.random() * users.length)]._id,
      amount: parseFloat((Math.random() * 4900 + 100).toFixed(2)),
      type,
      category,
      date: randomDate(startDate, endDate),
      note: `Seed record #${i + 1}`,
    });
  }

  await FinanceRecord.insertMany(records);
  console.log(`✅ Seeded ${records.length} finance records`);

  console.log('\n🔑 Test credentials:');
  console.log('  Admin:    admin@example.com   / password123');
  console.log('  Analyst:  analyst@example.com / password123');
  console.log('  Viewer:   viewer@example.com  / password123');

  await mongoose.disconnect();
  console.log('\n✅ Seed complete.');
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
