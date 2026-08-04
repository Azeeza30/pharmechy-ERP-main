import express from 'express';
import * as portalController from './portal.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';

const router = express.Router();

router.use(authenticate);
router.use(requireRole('SUPPLIER'));

router.get('/orders', portalController.getOrders);
router.get('/orders/:id', portalController.getOrderDetails);
router.patch('/orders/:id/status', portalController.updateOrderStatus);
router.get('/profile', portalController.getProfile);

export default router;
