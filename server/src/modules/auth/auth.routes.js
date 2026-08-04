import express from 'express';
import { body } from 'express-validator';
import { validate } from '../../middleware/validate.js';
import * as authController from './auth.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { auditLogMiddleware } from '../../middleware/auditLog.js';

const router = express.Router();

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  auditLogMiddleware('LOGIN', 'USER'),
  authController.login
);

router.get('/me', authenticate, authController.getMe);
router.post('/logout', authenticate, auditLogMiddleware('LOGOUT', 'USER'), authController.logout);

export default router;
