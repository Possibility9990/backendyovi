import express from 'express';
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  createProductReview,
  getProductReviews,
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

router.route('/')
  .get(getProducts)
  .post(protect, authorize('seller'), upload.array('images', 5), createProduct);

router.route('/:id')
  .get(getProductById)
  .put(protect, authorize('seller'), upload.array('images', 5), updateProduct);

router.route('/:id/reviews')
  .get(getProductReviews)
  .post(protect, authorize('customer'), createProductReview);

export default router;
