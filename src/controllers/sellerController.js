import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

// @desc    Initiate seller verification
// @route   POST /api/sellers/verify
// @access  Private (Seller)
const verifySeller = asyncHandler(async (req, res) => {
  const { storeName, bankAccountDetails } = req.body;

  const user = await User.findById(req.user._id);

  if (user && user.role === 'seller') {
    if (req.files) {
      if (req.files.governmentId) {
        user.governmentId = req.files.governmentId[0].path;
      }
      if (req.files.facialRecognitionData) {
        user.facialRecognitionData = req.files.facialRecognitionData[0].path;
      }
    }

    user.storeName = storeName;
    user.bankAccountDetails = bankAccountDetails;
    
    await user.save();

    res.json({
      message: 'Verification initiated. It will be completed within 24 hours.',
      status: 'pending'
    });
  } else {
    res.status(404);
    throw new Error('Seller not found');
  }
});

// @desc    Get pending verifications for admin
// @route   GET /api/admin/sellers/pending-verification
// @access  Private (Admin)
const getPendingVerifications = asyncHandler(async (req, res) => {
  const pendingSellers = await User.find({ role: 'seller', isVerified: false, governmentId: { $exists: true } });
  res.json(pendingSellers);
});

// @desc    Approve seller verification
// @route   PUT /api/admin/sellers/:id/verify
// @access  Private (Admin)
const approveSeller = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user && user.role === 'seller') {
    user.isVerified = true;
    await user.save();
    res.json({ message: 'Seller verified successfully' });
  } else {
    res.status(404);
    throw new Error('Seller not found');
  }
});

export { verifySeller, getPendingVerifications, approveSeller };
