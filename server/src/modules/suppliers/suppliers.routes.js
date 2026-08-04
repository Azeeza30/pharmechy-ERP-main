import express from 'express';
import { body } from 'express-validator';
import { validate } from '../../middleware/validate.js';
import * as suppliersController from './suppliers.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import { auditLogMiddleware } from '../../middleware/auditLog.js';

const router = express.Router();

router.use(authenticate);

router.get('/', suppliersController.getAllSuppliers);
router.get('/:id', suppliersController.getSupplierById);

router.post(
  '/',
  requireRole('ADMIN'),
  [
    body('company_name').notEmpty()
  ],
  validate,
  auditLogMiddleware('CREATE', 'SUPPLIER'),
  suppliersController.createSupplier
);

router.put('/:id', requireRole('ADMIN'), auditLogMiddleware('UPDATE', 'SUPPLIER'), suppliersController.updateSupplier);
router.delete('/:id', requireRole('ADMIN'), auditLogMiddleware('DELETE', 'SUPPLIER'), suppliersController.deleteSupplier);

export default router;
