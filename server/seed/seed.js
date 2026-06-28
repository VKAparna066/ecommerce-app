require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

const users = [
  { name: 'Admin User', email: 'admin@example.com', password: 'admin123', role: 'admin' },
  { name: 'Jane Shopper', email: 'user@example.com', password: 'user123', role: 'user' },
];

const products = [
  {
    name: 'Wireless Headphones',
    description: 'Over-ear wireless headphones with active noise cancellation and 30-hour battery life.',
    price: 89.99,
    category: 'Electronics',
    imageUrl: 'https://placehold.co/400x400/2563eb/ffffff?text=Headphones',
    stock: 25,
  },
  {
    name: 'Mechanical Keyboard',
    description: 'Compact 75% mechanical keyboard with hot-swappable switches and RGB backlighting.',
    price: 64.5,
    category: 'Electronics',
    imageUrl: 'https://placehold.co/400x400/2563eb/ffffff?text=Keyboard',
    stock: 18,
  },
  {
    name: 'Ceramic Pour-Over Set',
    description: 'Hand-glazed ceramic pour-over coffee dripper with matching mug, holds 12oz.',
    price: 34.0,
    category: 'Home & Kitchen',
    imageUrl: 'https://placehold.co/400x400/b45309/ffffff?text=Coffee+Set',
    stock: 40,
  },
  {
    name: 'Cast Iron Skillet',
    description: '10-inch pre-seasoned cast iron skillet, oven-safe and built to last generations.',
    price: 28.75,
    category: 'Home & Kitchen',
    imageUrl: 'https://placehold.co/400x400/b45309/ffffff?text=Skillet',
    stock: 30,
  },
  {
    name: 'Trail Running Shoes',
    description: 'Lightweight trail running shoes with grippy lugged soles for technical terrain.',
    price: 79.99,
    category: 'Sportswear',
    imageUrl: 'https://placehold.co/400x400/15803d/ffffff?text=Running+Shoes',
    stock: 22,
  },
  {
    name: 'Insulated Water Bottle',
    description: '24oz stainless steel insulated bottle, keeps drinks cold for 24 hours.',
    price: 19.99,
    category: 'Sportswear',
    imageUrl: 'https://placehold.co/400x400/15803d/ffffff?text=Water+Bottle',
    stock: 60,
  },
  {
    name: 'Linen Throw Blanket',
    description: 'Soft washed-linen throw blanket, 50x60in, machine washable.',
    price: 42.0,
    category: 'Home & Kitchen',
    imageUrl: 'https://placehold.co/400x400/b45309/ffffff?text=Blanket',
    stock: 15,
  },
  {
    name: 'Bluetooth Speaker',
    description: 'Portable waterproof Bluetooth speaker with 12-hour playtime and deep bass.',
    price: 49.99,
    category: 'Electronics',
    imageUrl: 'https://placehold.co/400x400/2563eb/ffffff?text=Speaker',
    stock: 35,
  },
  {
    name: 'Yoga Mat',
    description: 'Extra-thick non-slip yoga mat with carrying strap, 72x24 inches.',
    price: 24.5,
    category: 'Sportswear',
    imageUrl: 'https://placehold.co/400x400/15803d/ffffff?text=Yoga+Mat',
    stock: 50,
  },
  {
    name: 'Desk Plant — Pothos',
    description: 'Low-maintenance live pothos plant in a ceramic pot, great for desks with indirect light.',
    price: 16.0,
    category: 'Home & Kitchen',
    imageUrl: 'https://placehold.co/400x400/b45309/ffffff?text=Plant',
    stock: 45,
  },
  {
    name: 'Smartwatch',
    description: 'Fitness smartwatch with heart-rate tracking, GPS, and 7-day battery life.',
    price: 129.99,
    category: 'Electronics',
    imageUrl: 'https://placehold.co/400x400/2563eb/ffffff?text=Smartwatch',
    stock: 12,
  },
  {
    name: 'Canvas Tote Bag',
    description: 'Heavy-duty canvas tote bag with reinforced handles, perfect for groceries or the gym.',
    price: 14.99,
    category: 'Accessories',
    imageUrl: 'https://placehold.co/400x400/7c3aed/ffffff?text=Tote+Bag',
    stock: 70,
  },
];

const seed = async () => {
  console.log('Clearing existing data...');
  await Promise.all([User.deleteMany({}), Product.deleteMany({}), Order.deleteMany({})]);

  console.log('Creating users...');
  const createdUsers = [];
  for (const u of users) {
    // Use .create() (not insertMany) so the pre-save password hashing hook runs
    const user = await User.create(u);
    createdUsers.push(user);
  }
  const admin = createdUsers.find((u) => u.role === 'admin');

  console.log('Creating products...');
  const productsWithCreator = products.map((p) => ({ ...p, createdBy: admin._id }));
  const createdProducts = await Product.insertMany(productsWithCreator);

  console.log('Creating a sample order...');
  const demoUser = createdUsers.find((u) => u.role === 'user');
  const sampleProduct = createdProducts[0];
  const sampleProduct2 = createdProducts[2];
  const itemsTotal = sampleProduct.price * 1 + sampleProduct2.price * 2;

  await Order.create({
    user: demoUser._id,
    items: [
      {
        product: sampleProduct._id,
        name: sampleProduct.name,
        price: sampleProduct.price,
        quantity: 1,
        imageUrl: sampleProduct.imageUrl,
      },
      {
        product: sampleProduct2._id,
        name: sampleProduct2.name,
        price: sampleProduct2.price,
        quantity: 2,
        imageUrl: sampleProduct2.imageUrl,
      },
    ],
    shippingAddress: {
      fullName: demoUser.name,
      addressLine: '123 Market Street',
      city: 'Springfield',
      postalCode: '62704',
      country: 'USA',
    },
    paymentMethod: 'cod',
    itemsTotal,
    shippingFee: 5,
    totalAmount: itemsTotal + 5,
    status: 'delivered',
  });

  console.log('\nSeed complete!');
  console.log('-----------------------------------');
  console.log('Admin login:  admin@example.com / admin123');
  console.log('User login:   user@example.com  / user123');
  console.log('-----------------------------------');
};

const seedInitialData = async () => {
  const existingProducts = await Product.countDocuments();
  if (existingProducts > 0) {
    console.log('Seed skipped: products already exist');
    return;
  }

  console.log('No products found, inserting initial demo data...');
  await seed();
};

if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = {
  seedInitialData,
};
