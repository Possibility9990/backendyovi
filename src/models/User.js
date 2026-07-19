import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  phoneNumber: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['customer', 'seller', 'agent', 'admin'], default: 'customer'},
  firstName: { type: String },
  lastName: { type: String },
  email: { type: String, unique: true, sparse: true },
  address: { type: String },
  city: { type: String },
  state: { type: String },
  // Seller specific fields
  isVerified: { type: Boolean, default: false },
  governmentId: { type: String }, 
  facialRecognitionData: { type: String }, 
  storeName: { type: String, unique: true, sparse: true },
  bankAccountDetails: {
    bankName: String,
    accountNumber: String,
    accountName: String,
  },
  // Agent specific fields
  referralCode: { type: String, unique: true, sparse: true },
  referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
