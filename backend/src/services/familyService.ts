/**
 * ProteinFirst India — Family Tracking Service
 * CRUD for family member protein tracking with auto-calculated goals
 */

import { db } from '../config/db';
import { logger } from '../utils/logger';

interface AddMemberInput {
  name: string;
  age?: number;
  weightKg?: number;
  activityLevel?: string;
  dietType?: string;
}

interface UpdateMemberInput {
  name?: string;
  age?: number;
  weightKg?: number;
  activityLevel?: string;
  dietType?: string;
}

const MAX_FAMILY_MEMBERS = 4;

/**
 * Calculate protein goal using the podcast formula:
 * Base: 1.6g protein per kg bodyweight
 * Adjusted by activity level
 */
function calculateProteinGoal(weightKg?: number, activityLevel?: string): number | null {
  if (!weightKg) return null;

  const weight = Number(weightKg);
  let multiplier = 1.6; // Base from Figuring Out Podcast

  switch (activityLevel) {
    case 'sedentary':
      multiplier = 1.2;
      break;
    case 'light':
      multiplier = 1.4;
      break;
    case 'moderate':
      multiplier = 1.6;
      break;
    case 'active':
      multiplier = 1.8;
      break;
    case 'very_active':
      multiplier = 2.0;
      break;
    default:
      multiplier = 1.6;
  }

  return Math.round(weight * multiplier * 100) / 100;
}

/**
 * Add a family member (max 4 per user)
 */
export async function addMember(userId: string, input: AddMemberInput) {
  // Check existing count
  const existingCount = await db.familyMember.count({
    where: { userId },
  });

  if (existingCount >= MAX_FAMILY_MEMBERS) {
    throw new Error(`Maximum ${MAX_FAMILY_MEMBERS} family members allowed`);
  }

  const proteinGoalG = calculateProteinGoal(input.weightKg, input.activityLevel);

  const member = await db.familyMember.create({
    data: {
      userId,
      name: input.name,
      age: input.age,
      weightKg: input.weightKg,
      activityLevel: input.activityLevel,
      dietType: input.dietType,
      proteinGoalG,
    },
  });

  logger.info(`👨‍👩‍👧‍👦 Family member added: ${input.name} for user ${userId}`);
  return member;
}

/**
 * Get all family members for a user
 */
export async function getMembers(userId: string) {
  return db.familyMember.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
  });
}

/**
 * Update a family member and recalculate protein goal
 */
export async function updateMember(userId: string, memberId: string, input: UpdateMemberInput) {
  // Verify ownership
  const existing = await db.familyMember.findFirst({
    where: { id: memberId, userId },
  });

  if (!existing) {
    return null;
  }

  // Merge with existing values to recalculate goal
  const newWeightKg = input.weightKg !== undefined ? input.weightKg : Number(existing.weightKg) || undefined;
  const newActivityLevel = input.activityLevel !== undefined ? input.activityLevel : existing.activityLevel || undefined;
  const proteinGoalG = calculateProteinGoal(newWeightKg, newActivityLevel);

  const updated = await db.familyMember.update({
    where: { id: memberId },
    data: {
      ...input,
      proteinGoalG,
    },
  });

  logger.info(`👨‍👩‍👧‍👦 Family member updated: ${updated.name} (${memberId})`);
  return updated;
}

/**
 * Remove a family member
 */
export async function removeMember(userId: string, memberId: string) {
  // Verify ownership
  const existing = await db.familyMember.findFirst({
    where: { id: memberId, userId },
  });

  if (!existing) {
    return null;
  }

  await db.familyMember.delete({
    where: { id: memberId },
  });

  logger.info(`👨‍👩‍👧‍👦 Family member removed: ${existing.name} (${memberId})`);
  return existing;
}
