const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dns = require('dns');
dns.setServers(['8.8.8.8']);
dotenv.config();

const User = require('./src/models/User');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const seller = await User.findOne({ email: 'seller@123' });
  console.log('Seller ID:', seller ? seller._id : 'Not found');
  process.exit();
});
