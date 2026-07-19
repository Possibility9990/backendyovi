import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Transaction from '../models/Transaction.js';

// @desc    Get agent stats and commissions
// @route   GET /api/agents/stats
// @access  Private (Agent)
const getAgentStats = asyncHandler(async (req, res) => {
  const agentId = req.user._id;

  // In a real app, you'd track which orders were referred by this agent
  // For this demo, we'll return a placeholder
  const totalReferrals = await User.countDocuments({ referredBy: agentId });
  
  // Find completed transactions where this agent was the receiver (commissions)
  const commissions = await Transaction.find({
    receiver: agentId,
    type: 'commission_payout',
    status: 'completed'
  });

  const totalEarnings = commissions.reduce((acc, item) => acc + item.amount, 0);

  res.json({
    totalReferrals,
    totalEarnings,
    commissions
  });
});

// @desc    Generate referral link
// @route   POST /api/agents/referral-code
// @access  Private (Agent)
const generateReferralCode = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user && user.role === 'agent') {
    if (!user.referralCode) {
      user.referralCode = `YOVI-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      await user.save();
    }
    res.json({ referralCode: user.referralCode });
  } else {
    res.status(404);
    throw new Error('Agent not found');
  }
});

export { getAgentStats, generateReferralCode };
