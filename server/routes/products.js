import express from 'express';
import Product from '../models/Product.js';
import Shop from '../models/Shop.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/products/:shopId
// @desc    Get products by shop
// @access  Public
router.get('/:shopId', async (req, res) => {
  try {
    const products = await Product.find({ shopId: req.params.shopId }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/products
// @desc    Create a product
// @access  Private (Shop Owner or Admin)
router.post('/', protect, authorize('shop_owner', 'admin'), async (req, res) => {
  try {
    const { shopId, name, price, image, stock, description } = req.body;

    if (!shopId || !name || !price) {
      return res.status(400).json({ message: 'Please provide shopId, name, and price' });
    }

    // Check if shop exists and user is owner
    const shop = await Shop.findById(shopId);
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    if (shop.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to add products to this shop' });
    }

    const product = await Product.create({
      shopId,
      name,
      price,
      image: image || '',
      stock: stock || 0,
      description: description || '',
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/products/:id
// @desc    Update a product
// @access  Private (Shop Owner or Admin)
router.put('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('shopId');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const shop = product.shopId;
    if (shop.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this product' });
    }

    const { name, price, image, stock, description } = req.body;

    product.name = name || product.name;
    product.price = price !== undefined ? price : product.price;
    product.image = image || product.image;
    product.stock = stock !== undefined ? stock : product.stock;
    product.description = description !== undefined ? description : product.description;

    await product.save();
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;

