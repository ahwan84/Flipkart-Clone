const express = require('express');
const router = express.Router();
const {
  addOrderItems,
  getOrderById,
  getMyOrders,
  getSellerOrders,
  getSellerStats
} = require('../controllers/orderController');
const { protect, sellerOrAdmin } = require('../middleware/authMiddleware');

router.route('/').post(protect, addOrderItems);
router.route('/myorders').get(protect, getMyOrders);
router.route('/seller').get(protect, sellerOrAdmin, getSellerOrders);
router.route('/seller/stats').get(protect, sellerOrAdmin, getSellerStats);
router.route('/:id').get(protect, getOrderById);

module.exports = router;
