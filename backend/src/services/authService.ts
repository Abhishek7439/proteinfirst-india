/**
 * ProteinFirst India — Authentication Service
 * Handles registration, login, Google OAuth, and JWT/refresh token management
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';
import { db } from '../config/db';
import { redis } from '../config/redis';
import { env } from '../config/env';
import { calculateProteinGoal } from './goalService';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';

const SALT_ROUNDS = 12;
const REFRESH_TOKEN_PREFIX = 'refresh:';
const REFRESH_TOKEN_TTL = 30 * 24 * 60 * 60; // 30 days in seconds

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  age?: number;
  weightKg?: number;
  heightCm?: number;
  gender?: string;
  activityLevel?: string;
  dietType?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface AuthResponse {
  user: any;
  token: string;
  refreshToken: string;
}

/**
 * Generate JWT access token (short-lived)
 */
function generateAccessToken(userId: string, email: string): string {
  return jwt.sign(
    { userId, email },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions
  );
}

/**
 * Generate refresh token and store in Redis
 */
async function generateRefreshToken(userId: string): Promise<string> {
  const refreshToken = uuid();
  const key = `${REFRESH_TOKEN_PREFIX}${refreshToken}`;
  await redis.setex(key, REFRESH_TOKEN_TTL, userId);
  return refreshToken;
}

/**
 * Register a new user
 */
export async function register(input: RegisterInput): Promise<AuthResponse> {
  // Check if email already exists
  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError('Email already registered', 409);
  }

  // Hash password
  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  // Calculate protein goal if we have enough info
  let proteinGoalG: number | undefined;
  if (input.weightKg && input.activityLevel && input.age && input.dietType) {
    proteinGoalG = calculateProteinGoal({
      weightKg: input.weightKg,
      activityLevel: input.activityLevel,
      age: input.age,
      dietType: input.dietType,
    });
  }

  // Create user
  const user = await db.user.create({
    data: {
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
      age: input.age,
      weightKg: input.weightKg,
      heightCm: input.heightCm,
      gender: input.gender,
      activityLevel: input.activityLevel,
      dietType: input.dietType,
      proteinGoalG,
    },
    select: {
      id: true,
      name: true,
      email: true,
      age: true,
      weightKg: true,
      heightCm: true,
      gender: true,
      activityLevel: true,
      dietType: true,
      proteinGoalG: true,
      avatarUrl: true,
      createdAt: true,
    },
  });

  // Generate tokens
  const token = generateAccessToken(user.id, user.email);
  const refreshToken = await generateRefreshToken(user.id);

  logger.info(`New user registered: ${user.email} (goal: ${proteinGoalG}g)`);

  return { user, token, refreshToken };
}

/**
 * Login with email and password
 */
export async function login(input: LoginInput): Promise<AuthResponse> {
  const user = await db.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });

  if (!user || !user.passwordHash) {
    throw new AppError('Invalid email or password', 401);
  }

  const isValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = generateAccessToken(user.id, user.email);
  const refreshToken = await generateRefreshToken(user.id);

  // Return user without password hash
  const { passwordHash: _, ...safeUser } = user;

  logger.info(`User logged in: ${user.email}`);

  return { user: safeUser, token, refreshToken };
}

/**
 * Google OAuth sign-in / sign-up
 */
export async function googleAuth(googleData: {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string;
}): Promise<AuthResponse> {
  // Try to find existing user by Google ID or email
  let user = await db.user.findFirst({
    where: {
      OR: [
        { googleId: googleData.googleId },
        { email: googleData.email.toLowerCase() },
      ],
    },
  });

  if (user) {
    // Update Google ID if not set (email-registered user linking Google)
    if (!user.googleId) {
      user = await db.user.update({
        where: { id: user.id },
        data: {
          googleId: googleData.googleId,
          avatarUrl: googleData.avatarUrl || user.avatarUrl,
        },
      });
    }
  } else {
    // Create new user
    user = await db.user.create({
      data: {
        name: googleData.name,
        email: googleData.email.toLowerCase(),
        googleId: googleData.googleId,
        avatarUrl: googleData.avatarUrl,
      },
    });
    logger.info(`New Google user created: ${user.email}`);
  }

  const token = generateAccessToken(user.id, user.email);
  const refreshToken = await generateRefreshToken(user.id);

  const { passwordHash: _, ...safeUser } = user;

  return { user: safeUser, token, refreshToken };
}

/**
 * Refresh access token using refresh token
 */
export async function refreshAccessToken(refreshToken: string): Promise<{
  token: string;
  refreshToken: string;
}> {
  const key = `${REFRESH_TOKEN_PREFIX}${refreshToken}`;
  const userId = await redis.get(key);

  if (!userId) {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true },
  });

  if (!user) {
    // Clean up orphaned token
    await redis.del(key);
    throw new AppError('User not found', 401);
  }

  // Delete old refresh token
  await redis.del(key);

  // Generate new tokens (token rotation for security)
  const newToken = generateAccessToken(user.id, user.email);
  const newRefreshToken = await generateRefreshToken(user.id);

  return { token: newToken, refreshToken: newRefreshToken };
}

/**
 * Logout — invalidate refresh token
 */
export async function logout(refreshToken: string): Promise<void> {
  const key = `${REFRESH_TOKEN_PREFIX}${refreshToken}`;
  await redis.del(key);
}
