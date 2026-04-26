const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dns = require('dns');
dns.setServers(['8.8.8.8']);
dotenv.config();

const User = require('./src/models/User');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const users = await User.find({});
  console.log('Users in DB:', users.map(u => ({ id: u._id, name: u.name, email: u.email, role: u.role, isAdmin: u.isAdmin, isApproved: u.isApproved })));
  process.exit();
});
