/**
 * ProteinFirst India — Family Controller
 * CRUD handlers for family member protein tracking
 */

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth';
import * as familyService from '../services/familyService';

/** POST /api/v1/family */
export async function addMember(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, age, weightKg, activityLevel, dietType } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      res.status(400).json({ success: false, message: 'Name is required' });
      return;
    }

    const member = await familyService.addMember(req.userId!, {
      name: name.trim(),
      age: age ? Number(age) : undefined,
      weightKg: weightKg ? Number(weightKg) : undefined,
      activityLevel,
      dietType,
    });

    res.status(201).json({
      success: true,
      message: `${member.name} added to your family! 👨‍👩‍👧‍👦`,
      data: member,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('Maximum')) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }
    next(error);
  }
}

/** GET /api/v1/family */
export async function getMembers(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const members = await familyService.getMembers(req.userId!);
    res.json({ success: true, data: members });
  } catch (error) {
    next(error);
  }
}

/** PUT /api/v1/family/:id */
export async function updateMember(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const memberId = req.params['id'] as string;
    const { name, age, weightKg, activityLevel, dietType } = req.body;

    const updated = await familyService.updateMember(req.userId!, memberId, {
      name: name ? String(name).trim() : undefined,
      age: age !== undefined ? Number(age) : undefined,
      weightKg: weightKg !== undefined ? Number(weightKg) : undefined,
      activityLevel,
      dietType,
    });

    if (!updated) {
      res.status(404).json({ success: false, message: 'Family member not found' });
      return;
    }

    res.json({
      success: true,
      message: `${updated.name} updated! 👍`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/** DELETE /api/v1/family/:id */
export async function removeMember(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const memberId = req.params['id'] as string;
    const removed = await familyService.removeMember(req.userId!, memberId);

    if (!removed) {
      res.status(404).json({ success: false, message: 'Family member not found' });
      return;
    }

    res.json({
      success: true,
      message: `${removed.name} removed from family`,
    });
  } catch (error) {
    next(error);
  }
}
