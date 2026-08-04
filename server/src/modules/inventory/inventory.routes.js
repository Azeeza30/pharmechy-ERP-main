import express from 'express';
import { body } from 'express-validator';
import { validate } from '../../middleware/validate.js';
import * as inventoryController from './inventory.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import { auditLogMiddleware } from '../../middleware/auditLog.js';

const router = express.Router();

router.use(authenticate);

router.get('/', inventoryController.getAllInventory);
router.get('/expiry-tracker', inventoryController.getExpiryTracker);
router.get('/alerts', inventoryController.getAlerts);

router.put('/:id', requireRole('ADMIN', 'STAFF'), auditLogMiddleware('UPDATE', 'INVENTORY'), inventoryController.updateInventory);
router.put('/alerts/:id/read', inventoryController.markAlertRead);
router.post('/batch/:id/dispose', requireRole('ADMIN'), auditLogMiddleware('DISPOSE', 'INVENTORY'), inventoryController.disposeBatch);

export default router;
