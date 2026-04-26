const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dns = require('dns');

// Force Google DNS to bypass local provider blocks
dns.setServers(['8.8.8.8', '8.8.4.4']);
const Product = require('./src/models/Product');

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/shophub').then(async () => {
  const products = await Product.find();

  // Mapping of old broken amazon URLs (or parts of them) to new unsplash URLs
  const fallbacks = [
    'https://images.unsplash.com/photo-1696446701796-da61225697cc?q=80&w=400', // iPhone
    'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?q=80&w=400', // Samsung
    'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?q=80&w=400', // Headphones
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=400', // Nike
    'https://images.unsplash.com/photo-1527814050087-379d0748ce6a?q=80&w=400', // Mouse
    'https://images.unsplash.com/photo-1558317374-067fb5f30001?q=80&w=400', // Dyson
  ];

  let updatedCount = 0;
  for (let i = 0; i < products.length; i++) {
    if (products[i].image && products[i].image.includes('media-amazon.com')) {
      products[i].image = fallbacks[i % fallbacks.length];
      await products[i].save();
      updatedCount++;
    }
  }

  console.log(`Updated ${updatedCount} products with broken Amazon images to Unsplash CDNs!`);
  process.exit();
}).catch(err => {
  console.error(err);
  process.exit(1);
});
