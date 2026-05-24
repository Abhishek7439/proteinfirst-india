/**
 * ProteinFirst India — Auth Controller
 * Handles HTTP requests for authentication endpoints
 */

import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/authService';
import { z } from 'zod';

// Validation schemas
export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  age: z.number().int().min(10).max(120).optional(),
  weightKg: z.number().min(20).max(300).optional(),
  heightCm: z.number().min(100).max(250).optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']).optional(),
  dietType: z.enum(['vegetarian', 'vegan', 'non_vegetarian', 'eggetarian']).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const googleAuthSchema = z.object({
  idToken: z.string(),
});

export const refreshSchema = z.object({
  refreshToken: z.string(),
});

/**
 * POST /api/v1/auth/register
 */
export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await authService.register(req.body);

    res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to ProteinFirst India 🇮🇳',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/auth/login
 */
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await authService.login(req.body);

    res.json({
      success: true,
      message: 'Login successful!',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/auth/google
 */
export async function googleAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // In a full implementation, we'd verify the Google ID token here
    // For now, we accept the decoded payload from the client
    const { idToken } = req.body;

    // TODO: Verify Google ID token using Google's tokeninfo endpoint
    // const decoded = await verifyGoogleIdToken(idToken);
    // For development, accept a mock payload
    const googleData = {
      googleId: req.body.googleId || 'mock-google-id',
      email: req.body.email,
      name: req.body.name,
      avatarUrl: req.body.avatarUrl,
    };

    const result = await authService.googleAuth(googleData);

    res.json({
      success: true,
      message: 'Google authentication successful!',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/auth/refresh
 */
export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refreshAccessToken(refreshToken);

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/auth/logout
 */
export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await authService.logout(refreshToken);
    }

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
}
