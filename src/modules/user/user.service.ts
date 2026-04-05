import bcrypt from 'bcryptjs';
import { User } from './user.model';
import { CreateUserInput, UpdateUserInput, ListUsersQuery } from './user.schema';
import { AppError } from '../../utils/appError';

export const createUser = async (input: CreateUserInput) => {
  const existing = await User.findOne({ email: input.email, isDeleted: false });
  if (existing) throw new AppError('Email already registered', 409);

  const hashedPassword = await bcrypt.hash(input.password, 12);

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: hashedPassword,
    role: input.role ?? 'VIEWER',
  });

  return sanitizeUser(user);
};

export const listUsers = async (query: ListUsersQuery) => {
  const page = parseInt(query.page ?? '1', 10);
  const limit = parseInt(query.limit ?? '10', 10);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { isDeleted: false };
  if (query.role) filter.role = query.role;
  if (query.status) filter.status = query.status;

  const [users, total] = await Promise.all([
    User.find(filter).select('-password').skip(skip).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

export const updateUser = async (id: string, input: UpdateUserInput) => {
  const user = await User.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $set: input },
    { new: true },
  ).select('-password');

  if (!user) throw new AppError('User not found', 404);
  return user;
};

export const deleteUser = async (id: string) => {
  // Soft delete
  const user = await User.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $set: { isDeleted: true, status: 'INACTIVE' } },
    { new: true },
  );

  if (!user) throw new AppError('User not found', 404);
  return { message: 'User deleted successfully' };
};

// Strip password from returned objects
const sanitizeUser = (user: InstanceType<typeof User>) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  createdAt: user.createdAt,
});
