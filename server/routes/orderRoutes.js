const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

const SHIPPING_FEE = 5;

// @route   POST /api/orders
// @desc    Create an order from cart items (checkout)
// @access  Private
//
// Note: this uses a manual check-then-decrement-with-rollback approach rather
// than a MongoDB multi-document transaction, because transactions require a
// replica set deployment. A standalone `mongod` (the default for local/basic
// setups) does not support them, so relying on transactions would break
// checkout out of the box for most people running this locally.
router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item' });
    }
    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.addressLine) {
      return res.status(400).json({ message: 'A complete shipping address is required' });
    }

    const orderItems = [];
    const decrementedProducts = []; // { productId, quantity } — for rollback on failure
    let itemsTotal = 0;

    try {
      for (const item of items) {
        const quantity = Number(item.quantity) || 0;
        if (quantity <= 0) {
          throw Object.assign(new Error('Each item must have a quantity of at least 1'), { statusCode: 400 });
        }

        // Atomically decrement stock only if enough is available — this avoids
        // a race condition between checking stock and decrementing it when
        // two requests for the same product happen at the same time.
        const product = await Product.findOneAndUpdate(
          { _id: item.productId, stock: { $gte: quantity } },
          { $inc: { stock: -quantity } },
          { new: true }
        );

        if (!product) {
          const existing = await Product.findById(item.productId);
          if (!existing) {
            throw Object.assign(new Error(`Product not found: ${item.productId}`), { statusCode: 404 });
          }
          throw Object.assign(
            new Error(`Not enough stock for "${existing.name}". Only ${existing.stock} left.`),
            { statusCode: 400 }
          );
        }

        decrementedProducts.push({ productId: product._id, quantity });
        orderItems.push({
          product: product._id,
          name: product.name,
          price: product.price,
          quantity,
          imageUrl: product.imageUrl,
        });
        itemsTotal += product.price * quantity;
      }

      const totalAmount = itemsTotal + SHIPPING_FEE;

      const order = await Order.create({
        user: req.user._id,
        items: orderItems,
        shippingAddress,
        paymentMethod: paymentMethod === 'card' ? 'card' : 'cod',
        itemsTotal,
        shippingFee: SHIPPING_FEE,
        totalAmount,
      });

      return res.status(201).json({ order });
    } catch (err) {
      // Roll back any stock we already decremented before the failure
      for (const { productId, quantity } of decrementedProducts) {
        await Product.findByIdAndUpdate(productId, { $inc: { stock: quantity } });
      }
      throw err;
    }
  })
);

// @route   GET /api/orders/my
// @desc    Get the logged-in user's own orders
// @access  Private
router.get(
  '/my',
  protect,
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  })
);

// @route   GET /api/orders/:id
// @desc    Get a single order — owner or admin only
// @access  Private
router.get(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    const isOwner = order.user._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You do not have permission to view this order' });
    }
    res.json({ order });
  })
);

// @route   GET /api/orders
// @desc    List all orders (admin only). Supports ?status=
// @access  Private/Admin
router.get(
  '/',
  protect,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const { status } = req.query;
    const query = {};
    if (status && status !== 'all') {
      query.status = status;
    }
    const orders = await Order.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json({ orders });
  })
);

// @route   PUT /api/orders/:id/status
// @desc    Update order status (admin only)
// @access  Private/Admin
router.put(
  '/:id/status',
  protect,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    await order.save();

    res.json({ order });
  })
);

module.exports = router;
