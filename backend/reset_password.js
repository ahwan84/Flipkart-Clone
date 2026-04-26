const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const dns = require('dns');

dns.setServers(['8.8.8.8']);
dotenv.config();

const User = require('./src/models/User');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const seller = await User.findOne({ email: 'seller@123' });
  if (seller) {
    const salt = await bcrypt.genSalt(10);
    seller.password = await bcrypt.hash('seller', salt);
    // Use updateOne to bypass the pre('save') hook just in case, or just use save() since we fixed the hook
    await User.updateOne({ email: 'seller@123' }, { password: seller.password, isApproved: true });
    console.log('Password reset successfully for seller@123');
  } else {
    console.log('Seller not found');
  }
  process.exit();
});
