/**
 * ProteinFirst India — Family Routes
 */

import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth';
import { addMember, getMembers, updateMember, removeMember } from '../controllers/familyController';

const router = Router();

// All family routes require authentication
router.use(authMiddleware);

router.post('/', addMember);
router.get('/', getMembers);
router.put('/:id', updateMember);
router.delete('/:id', removeMember);

export default router;
