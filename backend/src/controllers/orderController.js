const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Get seller orders
// @route   GET /api/orders/seller
// @access  Private/Seller
const getSellerOrders = async (req, res) => {
  try {
    const products = await Product.find({ user: req.user._id });
    const productIds = products.map(p => p._id);

    const orders = await Order.find({
      'orderItems.product': { $in: productIds }
    }).populate('user', 'name email');

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get seller stats
// @route   GET /api/orders/seller/stats
// @access  Private/Seller
const getSellerStats = async (req, res) => {
  try {
    const products = await Product.find({ user: req.user._id });
    const productIds = products.map(p => p._id);

    const orders = await Order.find({
      'orderItems.product': { $in: productIds }
    });

    let totalSales = 0;
    let totalItems = 0;

    orders.forEach(order => {
      order.orderItems.forEach(item => {
        if (productIds.some(pid => pid.toString() === item.product.toString())) {
          totalSales += item.price * item.qty;
          totalItems += item.qty;
        }
      });
    });

    const uniqueUserIds = new Set(orders.map(order => order.user._id.toString()));

    res.json({
      totalOrders: orders.length,
      totalEarnings: totalSales,
      totalProductsSold: totalItems,
      totalCustomers: uniqueUserIds.size,
      activeProducts: products.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res) => {
  const {
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    totalPrice
  } = req.body;

  if (orderItems && orderItems.length === 0) {
    res.status(400).json({ message: 'No order items' });
    return;
  } else {
    // 1. Check stock for all items
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product) {
        res.status(404).json({ message: `Product ${item.name} not found` });
        return;
      }
      if (product.countInStock < item.qty) {
        res.status(400).json({ message: `Insufficient stock for ${item.name}. Only ${product.countInStock} available.` });
        return;
      }
    }

    // 2. Create Order
    const order = new Order({
      orderItems,
      user: req.user._id,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice,
      isPaid: paymentMethod === 'COD' ? false : true,
      paidAt: paymentMethod === 'COD' ? null : Date.now()
    });

    const createdOrder = await order.save();

    // 3. Decrement stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { countInStock: -item.qty }
      });
    }

    res.status(201).json(createdOrder);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (order) {
    res.json(order);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id });
  res.json(orders);
};

module.exports = {
  addOrderItems,
  getOrderById,
  getMyOrders,
  getSellerOrders,
  getSellerStats
};
