import express from 'express';

import {
  getDashboardStats,
  getAllUsers,
  getAllOrders,
  getAllTransactions
} from '../controllers/adminController.js';

import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.get('/orders', getAllOrders);
router.get('/transactions', getAllTransactions);

export default router;
