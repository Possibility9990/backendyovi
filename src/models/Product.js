import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  images: [{ type: String }],
  category: { type: String },
  stock: { type: Number, required: true, min: 0 },
  isActive: { type: Boolean, default: true },
  agentCommission: { type: Number, default: 0 },
  // Collective buying fields
  isCollectiveBuyingActive: { type: Boolean, default: false },
  collectiveBuyingMinParticipants: { type: Number },
  collectiveBuyingDiscount: { type: Number },
  collectiveBuyingExpiresAt: { type: Date },
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);
export default Product;
