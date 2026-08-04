import express from 'express';
import { body } from 'express-validator';
import { validate } from '../../middleware/validate.js';
import * as salesController from './sales.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import { auditLogMiddleware } from '../../middleware/auditLog.js';

const router = express.Router();

router.use(authenticate);

router.get('/', salesController.getAllSales);
router.get('/today', salesController.getTodaySales);
router.get('/:id', salesController.getSaleById);
router.get('/:id/receipt', salesController.getSaleReceipt);

router.post(
  '/',
  requireRole('ADMIN', 'STAFF'),
  [
    body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
    body('items.*.medicine_id').notEmpty(),
    body('items.*.quantity').isInt({ gt: 0 }),
    body('payment_method').isIn(['CASH','CARD','UPI','INSURANCE'])
  ],
  validate,
  auditLogMiddleware('CREATE', 'SALE'),
  salesController.createSale
);

export default router;
