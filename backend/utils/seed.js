// Run with: npm run seed
// Creates a default admin account if one doesn't already exist.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const email = 'admin@swapwear.com';
  const existing = await User.findOne({ email });

  if (existing) {
    console.log('Admin already exists:', email);
  } else {
    await User.create({
      name: 'SwapWear Admin',
      email,
      password: 'Admin@12345', // change immediately after first login
      role: 'admin',
      isEmailVerified: true,
    });
    console.log('Admin created:', email, '/ password: Admin@12345');
  }

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
