import express from 'express';
import { verifySeller, getPendingVerifications, approveSeller } from '../controllers/sellerController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

// Seller routes
router.post('/sellers/verify', protect, authorize('seller'), upload.fields([
  { name: 'governmentId', maxCount: 1 },
  { name: 'facialRecognitionData', maxCount: 1 }
]), verifySeller);

// Admin routes
router.get('/admin/sellers/pending-verification', protect, authorize('admin'), getPendingVerifications);
router.put('/admin/sellers/:id/verify', protect, authorize('admin'), approveSeller);

export default router;
