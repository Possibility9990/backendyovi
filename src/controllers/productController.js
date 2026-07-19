import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import { ProductReview } from '../models/Review.js';

// @desc    Create a new product
// @route   POST /api/products
// @access  Private (Seller)
const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, category, stock, agentCommission } = req.body;

  let images = [];
  if (req.files) {
    images = req.files.map(file => file.path);
  }

  const product = new Product({
    seller: req.user._id,
    name,
    description,
    price,
    images,
    category,
    stock,
    agentCommission,
  });

  const createdProduct = await product.save();
  res.status(201).json(createdProduct);
});

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true }).populate('seller', 'storeName');
  res.json(products);
});

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('seller', 'storeName');

  if (product) {
    res.json(product);
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private (Seller/Owner)
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    if (product.seller.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('Not authorized to update this product');
    }

    product.name = req.body.name || product.name;
    product.description = req.body.description || product.description;
    product.price = req.body.price || product.price;
    
    if (req.files && req.files.length > 0) {
      product.images = req.files.map(file => file.path);
    } else if (req.body.images) {
      product.images = req.body.images;
    }

    product.category = req.body.category || product.category;
    product.stock = req.body.stock || product.stock;
    product.isActive = req.body.isActive !== undefined ? req.body.isActive : product.isActive;
    product.agentCommission = req.body.agentCommission || product.agentCommission;

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Create product review
// @route   POST /api/products/:id/reviews
// @access  Private (Customer)
const createProductReview = asyncHandler(async (req, res) => {
  const { rating, comment, orderId } = req.body;

  const product = await Product.findById(req.params.id);

  if (product) {
    // Check if user already reviewed this product for this order
    const alreadyReviewed = await ProductReview.findOne({
      customer: req.user._id,
      product: req.params.id,
      order: orderId,
    });

    if (alreadyReviewed) {
      res.status(400);
      throw new Error('Product already reviewed for this order');
    }

    const review = new ProductReview({
      customer: req.user._id,
      product: req.params.id,
      order: orderId,
      rating: Number(rating),
      comment,
    });

    await review.save();
    res.status(201).json({ message: 'Review added' });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Get product reviews
// @route   GET /api/products/:id/reviews
// @access  Public
const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await ProductReview.find({ product: req.params.id }).populate('customer', 'firstName lastName');
  res.json(reviews);
});

export {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  createProductReview,
  getProductReviews,
};
