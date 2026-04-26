const express = require('express');
const router = express.Router();
const { 
  getProducts, 
  getProductById, 
  getAutocomplete, 
  deleteProduct,
  createProduct,
  updateProduct
} = require('../controllers/productController');
const { protect, admin, sellerOrAdmin } = require('../middleware/authMiddleware');

router.route('/')
  .get(getProducts)
  .post(protect, sellerOrAdmin, createProduct);

router.route('/autocomplete').get(getAutocomplete);

router.route('/:id')
  .get(getProductById)
  .delete(protect, sellerOrAdmin, deleteProduct)
  .put(protect, sellerOrAdmin, updateProduct);

module.exports = router;
