/**
 * ProteinFirst India — User Routes
 */

import { Router } from 'express';
import * as userController from '../controllers/userController';
import { validate } from '../middlewares/validate';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// All user routes require authentication
router.use(authMiddleware);

router.get('/me', userController.getMe);
router.put('/me', validate(userController.updateProfileSchema), userController.updateMe);
router.put('/me/fcm-token', validate(userController.fcmTokenSchema), userController.updateFcmToken);
router.put('/me/notify-prefs', validate(userController.notifyPrefsSchema), userController.updateNotifyPrefs);

export default router;
