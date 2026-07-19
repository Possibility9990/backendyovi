import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Escrow from '../models/Escrow.js';
import Transaction from '../models/Transaction.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Customer)
const createOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod } = req.body;

  if (orderItems && orderItems.length === 0) {
    res.status(400);
    throw new Error('No order items');
  }

  // Calculate total amount and verify stock
  let totalAmount = 0;
  const productsToUpdate = [];

  for (const item of orderItems) {
    const product = await Product.findById(item.product);
    if (!product) {
      res.status(404);
      throw new Error(`Product ${item.product} not found`);
    }
    if (product.stock < item.quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for product ${product.name}`);
    }
    totalAmount += product.price * item.quantity;
    productsToUpdate.push({ product, quantity: item.quantity });
  }

  const order = new Order({
    customer: req.user._id,
    products: orderItems.map(item => ({
      product: item.product,
      quantity: item.quantity,
      priceAtOrder: 0, // Will update below
    })),
    totalAmount,
    shippingAddress,
    paymentMethod,
  });

  // Update prices at order
  for (let i = 0; i < order.products.length; i++) {
    const p = await Product.findById(order.products[i].product);
    order.products[i].priceAtOrder = p.price;
  }

  const createdOrder = await order.save();

  // Deduct stock
  for (const item of productsToUpdate) {
    item.product.stock -= item.quantity;
    await item.product.save();
  }

  // Create Escrow record
  const escrow = new Escrow({
    order: createdOrder._id,
    amount: totalAmount,
  });
  await escrow.save();

  // Create initial transaction
  const transaction = new Transaction({
    order: createdOrder._id,
    sender: req.user._id,
    amount: totalAmount,
    type: 'escrow_deposit',
    status: 'pending',
  });
  await transaction.save();

  res.status(201).json(createdOrder);
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('customer', 'firstName lastName phoneNumber').populate('products.product', 'name price');

  if (order) {
    // Check if user is authorized to see this order
    if (order.customer._id.toString() !== req.user._id.toString() && req.user.role !== 'admin' && req.user.role !== 'seller') {
        res.status(401);
        throw new Error('Not authorized to view this order');
    }
    res.json(order);
  } else {
    res.status(404);
    throw new Error('Order not found');
  }
});

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private (Customer)
const updateOrderToPaid = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (order) {
    order.paymentStatus = 'paid';
    const updatedOrder = await order.save();

    // Update transaction status
    await Transaction.findOneAndUpdate(
        { order: order._id, type: 'escrow_deposit' },
        { status: 'completed', paymentGatewayRef: req.body.paymentGatewayRef }
    );

    res.json(updatedOrder);
  } else {
    res.status(404);
    throw new Error('Order not found');
  }
});

// @desc    Update order status (shipped)
// @route   PUT /api/orders/:id/status
// @access  Private (Seller)
const updateOrderStatus = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);

    if (order) {
        order.status = req.body.status;
        if (req.body.status === 'shipped') {
            order.logisticsPartner = req.body.logisticsPartner;
            order.trackingNumber = req.body.trackingNumber;
        }
        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});

// @desc    Rider confirms delivery (Escrow Release)
// @route   POST /api/orders/:id/delivery-confirm
// @access  Private (Rider/Logistics)
const confirmDelivery = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);

    if (order) {
        order.status = 'delivered';
        order.riderConfirmation = true;
        order.deliveredAt = Date.now();
        await order.save();

        // Release Escrow
        const escrow = await Escrow.findOne({ order: order._id });
        if (escrow && escrow.status === 'held') {
            escrow.status = 'released_to_seller';
            escrow.riderConfirmedDelivery = true;
            escrow.releasedAt = Date.now();
            await escrow.save();

            // Create Release Transaction
            const releaseTransaction = new Transaction({
                order: order._id,
                receiver: order.products[0].product.seller, // Simplified: assumes one seller per order
                amount: order.totalAmount * 0.95, // 5% commission deducted
                type: 'escrow_release',
                status: 'completed',
                description: 'Payment released to seller after rider confirmation'
            });
            await releaseTransaction.save();
        }

        res.json({ message: 'Delivery confirmed and payment released to seller' });
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});

export {
  createOrder,
  getOrderById,
  updateOrderToPaid,
  updateOrderStatus,
  confirmDelivery
};
