/**
 * ProteinFirst India — Auth Routes
 */

import { Router } from 'express';
import * as authController from '../controllers/authController';
import { validate } from '../middlewares/validate';
import { authLimiter } from '../middlewares/rateLimit';

const router = Router();

// Rate limit all auth endpoints
router.use(authLimiter);

router.post('/register', validate(authController.registerSchema), authController.register);
router.post('/login', validate(authController.loginSchema), authController.login);
router.post('/google', validate(authController.googleAuthSchema), authController.googleAuth);
router.post('/refresh', validate(authController.refreshSchema), authController.refresh);
router.post('/logout', authController.logout);

export default router;
