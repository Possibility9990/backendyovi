import mongoose from 'mongoose';

const saveUpSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  targetAmount: { type: Number, required: true },
  currentAmount: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
  deposits: [
    {
      amount: { type: Number, required: true },
      date: { type: Date, default: Date.now },
      transaction: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
    },
  ],
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
}, { timestamps: true });

const SaveUp = mongoose.model('SaveUp', saveUpSchema);
export default SaveUp;
