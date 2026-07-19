import asyncHandler from 'express-async-handler';
import SaveUp from '../models/SaveUp.js';
import Product from '../models/Product.js';
import Transaction from '../models/Transaction.js';

// @desc    Create a new Save Up goal
// @route   POST /api/saveup
// @access  Private (Customer)
const createSaveUp = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const saveUp = new SaveUp({
    customer: req.user._id,
    product: productId,
    targetAmount: product.price,
  });

  const createdSaveUp = await saveUp.save();
  res.status(201).json(createdSaveUp);
});

// @desc    Deposit into Save Up goal
// @route   POST /api/saveup/:id/deposit
// @access  Private (Customer)
const depositSaveUp = asyncHandler(async (req, res) => {
  const { amount, paymentGatewayRef } = req.body;

  const saveUp = await SaveUp.findById(req.params.id);

  if (saveUp) {
    if (saveUp.customer.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('Not authorized');
    }

    const transaction = new Transaction({
      sender: req.user._id,
      amount,
      type: 'save_up_deposit',
      status: 'completed',
      paymentGatewayRef,
      description: `Deposit for Save Up goal: ${saveUp._id}`
    });
    await transaction.save();

    saveUp.currentAmount += Number(amount);
    saveUp.deposits.push({
      amount: Number(amount),
      transaction: transaction._id,
    });

    if (saveUp.currentAmount >= saveUp.targetAmount) {
      saveUp.status = 'completed';
      // In a real app, this would trigger order creation automatically
    }

    const updatedSaveUp = await saveUp.save();
    res.json(updatedSaveUp);
  } else {
    res.status(404);
    throw new Error('Save Up goal not found');
  }
});

// @desc    Get user's Save Up goals
// @route   GET /api/saveup/me
// @access  Private (Customer)
const getMySaveUps = asyncHandler(async (req, res) => {
  const saveUps = await SaveUp.find({ customer: req.user._id }).populate('product', 'name price images');
  res.json(saveUps);
});

export { createSaveUp, depositSaveUp, getMySaveUps };
