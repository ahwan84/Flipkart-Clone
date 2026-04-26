const User = require('../models/User');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// @desc    Auth user & get token
// @route   POST /api/users/login
const authUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      if (user.role === 'seller' && !user.isApproved) {
        res.status(401).json({ message: 'Your account is pending approval by admin' });
        return;
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        role: user.role,
        isApproved: user.isApproved,
        token: generateToken(user._id),
        addresses: user.addresses || [],
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Register a new user
// @route   POST /api/users
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    // Sellers need approval, users and admins don't (admin creation usually handled differently but following logic)
    const isApproved = role === 'seller' ? false : true;
    const isAdmin = role === 'admin' ? true : false;

    const user = await User.create({ 
      name, 
      email, 
      password, 
      role: role || 'user',
      isAdmin,
      isApproved
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        role: user.role,
        isApproved: user.isApproved,
        token: generateToken(user._id),
        addresses: user.addresses || [],
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all sellers
// @route   GET /api/users/sellers
const getSellers = async (req, res) => {
  try {
    const sellers = await User.find({ role: 'seller' });
    res.json(sellers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update seller approval status
// @route   PUT /api/users/sellers/:id/status
const updateSellerStatus = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id, 
      { isApproved: req.body.isApproved },
      { new: true }
    );

    if (user && user.role === 'seller') {
      res.json({ message: `Seller status updated to ${user.isApproved ? 'Approved' : 'Pending'}` });
    } else {
      res.status(404).json({ message: 'Seller not found' });
    }
  } catch (error) {
    console.error('Error in updateSellerStatus:', error);
    res.status(500).json({ message: 'Debug: ' + error.message });
  }
};

// @desc    Toggle product in wishlist
// @route   POST /api/users/wishlist/:id
// @access  Private
const toggleWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const productId = req.params.id;

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if it's a valid ObjectId (to prevent dummy product crashes or cast errors)
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Cannot wishlist dummy products or invalid ID' });
    }

    // Initialize if undefined to prevent Cannot read properties of undefined
    if (!user.wishlist) {
      user.wishlist = [];
    }

    // Filter out any nulls that might have corrupted the array previously
    user.wishlist = user.wishlist.filter(id => id != null);

    // Convert ObjectIds to strings for safe comparison
    const wishlistStrings = user.wishlist.map(id => id?.toString());
    const isLiked = wishlistStrings.includes(productId);
    
    if (isLiked) {
      user.wishlist = user.wishlist.filter(id => id?.toString() !== productId);
    } else {
      user.wishlist.push(productId);
    }

    await user.save();
    
    // Repopulate so the frontend always has objects
    await user.populate('wishlist');
    res.json(user.wishlist);
  } catch (error) {
    console.error("Wishlist toggle error:", error);
    require('fs').appendFileSync('error_log.txt', new Date().toISOString() + '\n' + error.stack + '\n\n');
    res.status(500).json({ message: error.message || 'Internal Server Error' });
  }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        role: user.role,
        addresses: user.addresses || [],
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error("Profile fetch error:", error);
    require('fs').appendFileSync('error_log.txt', new Date().toISOString() + ' [Profile Fetch Error]\n' + error.stack + '\n\n');
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      if (req.body.password) {
        user.password = req.body.password;
      }
      if (req.body.addresses) {
        user.addresses = req.body.addresses;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        isAdmin: updatedUser.isAdmin,
        role: updatedUser.role,
        token: generateToken(updatedUser._id),
        addresses: updatedUser.addresses || [],
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error("Profile update error:", error);
    require('fs').appendFileSync('error_log.txt', new Date().toISOString() + ' [Profile Update Error]\n' + error.stack + '\n\n');
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user wishlist products
// @route   GET /api/users/wishlist
// @access  Private
const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { 
  authUser, 
  registerUser, 
  getSellers, 
  updateSellerStatus,
  toggleWishlist,
  getWishlist,
  getUserProfile,
  updateUserProfile
};
