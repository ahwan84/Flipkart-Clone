const express = require('express');
const router = express.Router();
const {
  authUser,
  registerUser,
  getSellers,
  updateSellerStatus,
  toggleWishlist,
  getWishlist,
  getUserProfile,
  updateUserProfile
} = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').post(registerUser);
router.post('/login', authUser);
router.route('/profile').get(protect, getUserProfile).put(protect, updateUserProfile);
router.route('/sellers').get(getSellers);
router.route('/sellers/:id/status').put(protect, admin, updateSellerStatus);
router.route('/wishlist').get(protect, getWishlist);
router.route('/wishlist/:id').post(protect, toggleWishlist);

module.exports = router;
