import express from 'express';
import { body } from 'express-validator';
import { validate } from '../../middleware/validate.js';
import * as medicinesController from './medicines.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import { auditLogMiddleware } from '../../middleware/auditLog.js';

const router = express.Router();

router.use(authenticate);

router.get('/', medicinesController.getAllMedicines);
router.get('/stats', medicinesController.getStats);
router.get('/categories', medicinesController.getCategories);
router.get('/:id', medicinesController.getMedicineById);

router.post(
  '/',
  requireRole('ADMIN'),
  [
    body('name').notEmpty(),
    body('sku').notEmpty(),
    body('category').notEmpty(),
    body('unit_price').isFloat({ gt: 0 }),
    body('cost_price').isFloat({ gt: 0 }),
  ],
  validate,
  auditLogMiddleware('CREATE', 'MEDICINE'),
  medicinesController.createMedicine
);

router.put('/:id', requireRole('ADMIN'), auditLogMiddleware('UPDATE', 'MEDICINE'), medicinesController.updateMedicine);
router.delete('/:id', requireRole('ADMIN'), auditLogMiddleware('DELETE', 'MEDICINE'), medicinesController.deleteMedicine);

export default router;
