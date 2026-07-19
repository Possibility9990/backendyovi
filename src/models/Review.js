import mongoose from 'mongoose';

const productReviewSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String },
}, { timestamps: true });

const logisticsReviewSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  logisticsPartner: { type: String, required: true },
  riderId: { type: String },
  speedRating: { type: Number, min: 1, max: 5 },
  professionalismRating: { type: Number, min: 1, max: 5 },
  packagingRating: { type: Number, min: 1, max: 5 },
  comment: { type: String },
}, { timestamps: true });

export const ProductReview = mongoose.model('ProductReview', productReviewSchema);
export const LogisticsReview = mongoose.model('LogisticsReview', logisticsReviewSchema);
