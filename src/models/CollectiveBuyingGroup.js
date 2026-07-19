import mongoose from 'mongoose';

const collectiveBuyingGroupSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  initiator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  currentParticipants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  requiredParticipants: { type: Number, required: true },
  discountPercentage: { type: Number, required: true },
  status: { type: String, enum: ['open', 'completed', 'failed'], default: 'open' },
  expiresAt: { type: Date, required: true },
  completedAt: { type: Date },
}, { timestamps: true });

const CollectiveBuyingGroup = mongoose.model('CollectiveBuyingGroup', collectiveBuyingGroupSchema);
export default CollectiveBuyingGroup;
