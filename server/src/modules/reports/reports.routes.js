import express from 'express';
import * as reportsController from './reports.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';

const router = express.Router();

router.use(authenticate);
router.use(requireRole('ADMIN', 'STAFF'));

router.get('/dashboard', reportsController.getDashboard);
router.get('/daily-sales', reportsController.getDailySales);
router.get('/monthly-sales', reportsController.getMonthlySales);
router.get('/stock', reportsController.getStock);
router.get('/expired', reportsController.getExpired);
router.get('/supplier-purchases', reportsController.getSupplierPurchases);
router.get('/export/:type', reportsController.exportReport);

export default router;
