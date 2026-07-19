import express from 'express';
import {
  createOrder,
  getOrderById,
  updateOrderToPaid,
  updateOrderStatus,
  confirmDelivery
} from '../controllers/orderController.js';
import {
  createSaveUp,
  depositSaveUp,
  getMySaveUps
} from '../controllers/saveUpController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Order routes
router.route('/')
  .post(protect, authorize('customer'), createOrder);

router.route('/:id')
  .get(protect, getOrderById);

router.route('/:id/pay')
  .put(protect, authorize('customer'), updateOrderToPaid);

router.route('/:id/status')
  .put(protect, authorize('seller', 'admin'), updateOrderStatus);

router.route('/:id/delivery-confirm')
  .post(protect, confirmDelivery); // In real app, authorize for riders

// Save Up routes
router.route('/saveup')
  .post(protect, authorize('customer'), createSaveUp)
  .get(protect, authorize('customer'), getMySaveUps);

router.route('/saveup/:id/deposit')
  .post(protect, authorize('customer'), depositSaveUp);

export default router;
