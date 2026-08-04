import express from 'express';
import { body } from 'express-validator';
import { validate } from '../../middleware/validate.js';
import * as purchasesController from './purchases.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import { auditLogMiddleware } from '../../middleware/auditLog.js';

const router = express.Router();

router.use(authenticate);

router.get('/', purchasesController.getAllPurchases);
router.get('/:id', purchasesController.getPurchaseById);

router.post(
  '/',
  requireRole('ADMIN'),
  [
    body('supplier_id').notEmpty(),
    body('items').isArray({ min: 1 })
  ],
  validate,
  auditLogMiddleware('CREATE', 'PURCHASE'),
  purchasesController.createPurchase
);

router.put('/:id', requireRole('ADMIN'), auditLogMiddleware('UPDATE', 'PURCHASE'), purchasesController.updatePurchase);
router.patch('/:id/status', requireRole('ADMIN', 'SUPPLIER'), auditLogMiddleware('UPDATE_STATUS', 'PURCHASE'), purchasesController.updatePurchaseStatus);

export default router;
