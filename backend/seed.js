// Optional: run `node seed.js` after setting up .env to create a demo admin user,
// a couple of categories, and sample products.
require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');

const run = async () => {
  await connectDB();

  await Promise.all([User.deleteMany({}), Category.deleteMany({}), Product.deleteMany({})]);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
  });

  await User.create({
    name: 'Staff User',
    email: 'staff@example.com',
    password: 'staff123',
    role: 'staff',
  });

  const [electronics, groceries] = await Category.create([
    { name: 'Electronics', description: 'Gadgets and devices' },
    { name: 'Groceries', description: 'Everyday food items' },
  ]);

  await Product.create([
    { name: 'Wireless Mouse', sku: 'ELEC-001', category: electronics._id, price: 19.99, quantity: 50, lowStockThreshold: 10 },
    { name: 'USB-C Cable', sku: 'ELEC-002', category: electronics._id, price: 9.99, quantity: 5, lowStockThreshold: 15 },
    { name: 'Basmati Rice 5kg', sku: 'GROC-001', category: groceries._id, price: 12.5, quantity: 100, lowStockThreshold: 20 },
  ]);

  console.log('Seed complete.');
  console.log('Admin login: admin@example.com / admin123');
  console.log('Staff login: staff@example.com / staff123');
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
