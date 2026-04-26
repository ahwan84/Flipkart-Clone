const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dns = require('dns');

// Force Google DNS to bypass local provider blocks
dns.setServers(['8.8.8.8', '8.8.4.4']);
const User = require('./src/models/User');
const Product = require('./src/models/Product');
const Order = require('./src/models/Order');

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/shophub');

const users = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password123',
    isAdmin: true
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
  }
];

const products = [
  {
    name: 'iPhone 15 Pro Max (Titanium)',
    image: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?q=80&w=400',
    description: 'The latest iPhone 15 Pro Max with A17 Pro chip and Titanium design.',
    brand: 'Apple',
    category: 'Electronics',
    price: 159900,
    originalPrice: 179900,
    countInStock: 10,
    rating: 4.8,
    numReviews: 124,
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?q=80&w=400',
    description: 'Galaxy AI is here. The new Galaxy S24 Ultra with S-Pen.',
    brand: 'Samsung',
    category: 'Electronics',
    price: 129900,
    originalPrice: 149900,
    countInStock: 5,
    rating: 4.7,
    numReviews: 89,
  },
  {
    name: 'Sony WH-1000XM5 Headphones',
    image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?q=80&w=400',
    description: 'Industry leading noise cancellation with magnificent sound.',
    brand: 'Sony',
    category: 'Electronics',
    price: 26990,
    originalPrice: 34990,
    countInStock: 15,
    rating: 4.9,
    numReviews: 450,
  },
  {
    name: 'Nike Air Jordan 1 Low',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=400',
    description: 'Inspired by the original AJ1, the Air Jordan 1 Low offers a clean, classic look.',
    brand: 'Nike',
    category: 'Fashion',
    price: 8995,
    originalPrice: 11995,
    countInStock: 20,
    rating: 4.6,
    numReviews: 320,
  },
  {
    name: 'Logitech G502 LIGHTSPEED',
    image: 'https://images.unsplash.com/photo-1527814050087-379d0748ce6a?q=80&w=400',
    description: 'The best gaming mouse from Logitech with wireless freedom.',
    brand: 'Logitech',
    category: 'Electronics',
    price: 11495,
    originalPrice: 15995,
    countInStock: 25,
    rating: 4.8,
    numReviews: 1200,
  },
  {
    name: 'Dyson V11 Absolute Pro',
    image: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?q=80&w=400',
    description: 'Powerful suction to clean everywhere with long runtime.',
    brand: 'Dyson',
    category: 'Appliances',
    price: 52900,
    originalPrice: 59900,
    countInStock: 8,
    rating: 4.7,
    numReviews: 54,
  }
];

const importData = async () => {
  try {
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    const createdUsers = await User.insertMany(users);
    const adminUser = createdUsers[0]._id;

    const sampleProducts = products.map((product) => {
      return { ...product, user: adminUser };
    });

    await Product.insertMany(sampleProducts);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    console.log('Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
