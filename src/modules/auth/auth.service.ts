import bcrypt from 'bcryptjs';
import { User } from '../user/user.model';
import { RegisterInput, AdminRegisterInput, LoginInput, RefreshTokenInput } from './auth.schema';
import { AppError } from '../../utils/appError';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../../utils/token';

// ─── Helpers ────────────────────────────────────────────────────────────────

const buildTokenPair = (userId: string, role: string) => ({
  accessToken: generateAccessToken({ userId, role }),
  refreshToken: generateRefreshToken({ userId, role }),
});

const safeUser = (user: InstanceType<typeof User>) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
});

// ─── Public register (VIEWER only) ──────────────────────────────────────────

export const registerUser = async (input: RegisterInput) => {
  const existing = await User.findOne({ email: input.email, isDeleted: false });
  if (existing) throw new AppError('Email already registered', 409);

  const hashedPassword = await bcrypt.hash(input.password, 12);

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: hashedPassword,
    role: 'VIEWER', // public signup is always VIEWER
  });

  return safeUser(user);
};

// ─── Admin register (any role) ───────────────────────────────────────────────

export const adminRegisterUser = async (input: AdminRegisterInput) => {
  const existing = await User.findOne({ email: input.email, isDeleted: false });
  if (existing) throw new AppError('Email already registered', 409);

  const hashedPassword = await bcrypt.hash(input.password, 12);

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: hashedPassword,
    role: input.role,
  });

  return safeUser(user);
};

// ─── Login ───────────────────────────────────────────────────────────────────

export const loginUser = async (input: LoginInput) => {
  const user = await User.findOne({ email: input.email, isDeleted: false });
  if (!user) throw new AppError('Invalid email or password', 401);

  if (user.status === 'INACTIVE') throw new AppError('Account is inactive. Contact an admin.', 403);

  const isMatch = await bcrypt.compare(input.password, user.password);
  if (!isMatch) throw new AppError('Invalid email or password', 401);

  const tokens = buildTokenPair(user._id.toString(), user.role);

  // Persist hashed refresh token in DB
  user.refreshToken = await bcrypt.hash(tokens.refreshToken, 10);
  await user.save();

  return { ...tokens, user: safeUser(user) };
};

// ─── Refresh ─────────────────────────────────────────────────────────────────

export const refreshTokens = async (input: RefreshTokenInput) => {
  const payload = verifyRefreshToken(input.refreshToken);

  const user = await User.findOne({ _id: payload.userId, isDeleted: false });
  if (!user || !user.refreshToken) throw new AppError('Refresh token invalid or revoked', 401);

  if (user.status === 'INACTIVE') throw new AppError('Account is inactive', 403);

  // Verify incoming token matches the stored hash
  const isValid = await bcrypt.compare(input.refreshToken, user.refreshToken);
  if (!isValid) throw new AppError('Refresh token mismatch', 401);

  const tokens = buildTokenPair(user._id.toString(), user.role);

  // Rotate: store the new refresh token hash
  user.refreshToken = await bcrypt.hash(tokens.refreshToken, 10);
  await user.save();

  return tokens;
};

// ─── Logout ──────────────────────────────────────────────────────────────────

export const logoutUser = async (userId: string) => {
  await User.findByIdAndUpdate(userId, { $set: { refreshToken: null } });
};
