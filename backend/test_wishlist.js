const mongoose = require('mongoose');
require('dotenv').config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const { toggleWishlist } = require('./src/controllers/userController');
const User = require('./src/models/User');

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/shophub').then(async () => {
  const user = await User.findOne({ email: 'seller@123' });
  if (!user) {
    console.log("User not found");
    process.exit();
  }

  const req = {
    user: { _id: user._id },
    params: { id: '69ecafe8f515dc929f38d686' } // Example valid dummy hex string
  };

  const res = {
    status: (code) => ({
      json: (data) => {
        console.log(`Status: ${code}`);
        console.log('Response:', data);
      }
    }),
    json: (data) => {
      console.log('Status: 200');
      console.log('Response (array length):', data.length);
    }
  };

  await toggleWishlist(req, res);
  process.exit();
});
