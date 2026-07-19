import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Transaction from '../models/Transaction.js';
import Product from '../models/Product.js';

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getDashboardStats = asyncHandler(async (req, res) => {
  const userCount = await User.countDocuments();
  const sellerCount = await User.countDocuments({ role: 'seller' });
  const agentCount = await User.countDocuments({ role: 'agent' });
  const orderCount = await Order.countDocuments();
  const productCount = await Product.countDocuments();

  const totalGMV = await Order.aggregate([
    { $match: { paymentStatus: 'paid' } },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } }
  ]);

  res.json({
    userCount,
    sellerCount,
    agentCount,
    orderCount,
    productCount,
    totalGMV: totalGMV[0] ? totalGMV[0].total : 0,
    yoviRevenue: totalGMV[0] ? totalGMV[0].total * 0.05 : 0,
  });
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password');
  res.json(users);
});

// @desc    Get all orders
// @route   GET /api/admin/orders
// @access  Private (Admin)
const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({}).populate('customer', 'firstName lastName');
  res.json(orders);
});

// @desc    Get all transactions
// @route   GET /api/admin/transactions
// @access  Private (Admin)
const getAllTransactions = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find({}).populate('sender receiver', 'firstName lastName');
  res.json(transactions);
});

export {
  getDashboardStats,
  getAllUsers,
  getAllOrders,
  getAllTransactions
};
