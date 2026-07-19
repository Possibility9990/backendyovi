import mongoose from 'mongoose';

const escrowSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['held', 'released_to_seller', 'refunded_to_customer'], default: 'held' },
  heldSince: { type: Date, default: Date.now },
  releasedAt: { type: Date },
  refundedAt: { type: Date },
  riderConfirmedDelivery: { type: Boolean, default: false },
  customerConfirmedReceipt: { type: Boolean, default: false },
}, { timestamps: true });

const Escrow = mongoose.model('Escrow', escrowSchema);
export default Escrow;
