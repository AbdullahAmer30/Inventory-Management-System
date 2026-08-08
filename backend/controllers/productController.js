const Product = require('../models/Product');
const StockLog = require('../models/StockLog');

// GET /api/products?search=&category=&lowStock=true&page=&limit=
const getProducts = async (req, res) => {
  try {
    const { search, category, lowStock, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) filter.category = category;

    let query = Product.find(filter).populate('category', 'name').sort({ createdAt: -1 });

    if (lowStock === 'true') {
      // fetch all matching, filter in JS since threshold is per-doc
      const all = await query;
      const filtered = all.filter((p) => p.quantity <= p.lowStockThreshold);
      return res.json({ products: filtered, total: filtered.length });
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      query.skip(skip).limit(Number(limit)),
      Product.countDocuments(filter),
    ]);

    res.json({ products, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getProduct = async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name');
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
};

const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'A product with this SKU already exists' });
    }
    res.status(400).json({ message: err.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  await StockLog.deleteMany({ product: product._id });
  res.json({ message: 'Product deleted' });
};

// PATCH /api/products/:id/stock  { type: 'IN'|'OUT', quantity, reason }
const adjustStock = async (req, res) => {
  try {
    const { type, quantity, reason } = req.body;
    const qty = Number(quantity);

    if (!['IN', 'OUT'].includes(type) || !qty || qty <= 0) {
      return res.status(400).json({ message: 'Provide a valid type (IN/OUT) and a positive quantity' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (type === 'OUT' && product.quantity < qty) {
      return res.status(400).json({ message: 'Insufficient stock for this operation' });
    }

    product.quantity += type === 'IN' ? qty : -qty;
    await product.save();

    await StockLog.create({
      product: product._id,
      type,
      quantity: qty,
      reason: reason || '',
      performedBy: req.user?._id,
    });

    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getStockLogs = async (req, res) => {
  const filter = req.params.id ? { product: req.params.id } : {};
  const logs = await StockLog.find(filter)
    .populate('product', 'name sku')
    .populate('performedBy', 'name')
    .sort({ createdAt: -1 })
    .limit(100);
  res.json(logs);
};

// GET /api/products/stats/summary
const getStats = async (req, res) => {
  const products = await Product.find();
  const totalProducts = products.length;
  const totalUnits = products.reduce((sum, p) => sum + p.quantity, 0);
  const totalValue = products.reduce((sum, p) => sum + p.quantity * p.price, 0);
  const lowStockItems = products.filter((p) => p.quantity <= p.lowStockThreshold);

  res.json({
    totalProducts,
    totalUnits,
    totalValue: Math.round(totalValue * 100) / 100,
    lowStockCount: lowStockItems.length,
    lowStockItems: lowStockItems.slice(0, 10),
  });
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  adjustStock,
  getStockLogs,
  getStats,
};
