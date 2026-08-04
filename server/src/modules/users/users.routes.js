import express from 'express';
import { body } from 'express-validator';
import { validate } from '../../middleware/validate.js';
import * as usersController from './users.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import { auditLogMiddleware } from '../../middleware/auditLog.js';

const router = express.Router();

router.use(authenticate);
router.use(requireRole('ADMIN'));

router.get('/', usersController.getAllUsers);
router.get('/:id', usersController.getUserById);

router.post(
  '/',
  [
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    body('full_name').notEmpty(),
    body('role').isIn(['ADMIN', 'STAFF', 'SUPPLIER'])
  ],
  validate,
  auditLogMiddleware('CREATE', 'USER'),
  usersController.createUser
);

router.put(
  '/:id',
  auditLogMiddleware('UPDATE', 'USER'),
  usersController.updateUser
);

router.patch(
  '/:id/toggle-active',
  auditLogMiddleware('UPDATE', 'USER'),
  usersController.toggleActive
);

export default router;
