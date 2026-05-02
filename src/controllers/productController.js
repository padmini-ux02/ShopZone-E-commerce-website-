const Product = require('../models/Product');

/**
 * @desc    Get all products with search, filter, sort, pagination
 * @route   GET /api/products
 * @access  Public
 */
const getAllProducts = async (req, res) => {
  try {
    const {
      keyword,
      category,
      brand,
      minPrice,
      maxPrice,
      rating,
      sort = '-createdAt',
      page = 1,
      limit = 12,
    } = req.query;

    const query = { isActive: true };

    // Full-text keyword search
    if (keyword) {
      query.$text = { $search: keyword };
    }

    // Category filter
    if (category) query.category = category;

    // Brand filter
    if (brand) query.brand = new RegExp(brand, 'i');

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Rating filter
    if (rating) {
      query['ratings.average'] = { $gte: Number(rating) };
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(query).sort(sort).skip(skip).limit(limitNum).lean(),
      Product.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      products,
    });
  } catch (error) {
    console.error('Get products error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching products' });
  }
};

/**
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, product });
  } catch (error) {
    console.error('Get product error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching product' });
  }
};

/**
 * @desc    Create new product (Admin)
 * @route   POST /api/products
 * @access  Admin
 */
const createProduct = async (req, res) => {
  try {
    const { name, description, price, discountPrice, category, brand, images, stock, tags } =
      req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, price and category are required',
      });
    }

    const product = await Product.create({
      name,
      description,
      price,
      discountPrice: discountPrice || 0,
      category,
      brand: brand || 'Generic',
      images: images || [],
      stock: stock || 0,
      tags: tags || [],
      createdBy: req.user.id,
    });

    res.status(201).json({ success: true, message: 'Product created successfully', product });
  } catch (error) {
    console.error('Create product error:', error.message);
    res.status(500).json({ success: false, message: 'Server error creating product' });
  }
};

/**
 * @desc    Update product (Admin)
 * @route   PUT /api/products/:id
 * @access  Admin
 */
const updateProduct = async (req, res) => {
  try {
    const updates = req.body;
    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, message: 'Product updated successfully', product });
  } catch (error) {
    console.error('Update product error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating product' });
  }
};

/**
 * @desc    Delete product (Admin - soft delete)
 * @route   DELETE /api/products/:id
 * @access  Admin
 */
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error.message);
    res.status(500).json({ success: false, message: 'Server error deleting product' });
  }
};

/**
 * @desc    Add product review
 * @route   POST /api/products/:id/reviews
 * @access  Private
 */
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || !comment) {
      return res.status(400).json({ success: false, message: 'Rating and comment are required' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Prevent duplicate review from same user
    const alreadyReviewed = product.reviews.find(
      (r) => r.userId.toString() === req.user.id.toString()
    );

    if (alreadyReviewed) {
      return res.status(409).json({ success: false, message: 'You have already reviewed this product' });
    }

    product.reviews.push({
      userId: req.user.id,
      name: req.user.name || 'Anonymous',
      rating: Number(rating),
      comment,
    });

    product.updateRatings();
    await product.save();

    res.status(201).json({ success: true, message: 'Review added successfully', product });
  } catch (error) {
    console.error('Add review error:', error.message);
    res.status(500).json({ success: false, message: 'Server error adding review' });
  }
};

/**
 * @desc    Get product categories list
 * @route   GET /api/products/categories
 * @access  Public
 */
const getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct('category', { isActive: true });
    res.status(200).json({ success: true, categories });
  } catch (error) {
    console.error('Get categories error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching categories' });
  }
};

/**
 * @desc    Admin analytics — total, per category, low stock
 * @route   GET /api/products/analytics
 * @access  Admin
 */
const getProductAnalytics = async (req, res) => {
  try {
    const [total, byCategory, lowStock] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      Product.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$category', count: { $sum: 1 }, totalStock: { $sum: '$stock' } } },
        { $sort: { count: -1 } },
      ]),
      Product.find({ isActive: true, stock: { $lt: 10 } })
        .select('name stock category')
        .lean(),
    ]);

    res.status(200).json({ success: true, total, byCategory, lowStock });
  } catch (error) {
    console.error('Product analytics error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching analytics' });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addReview,
  getCategories,
  getProductAnalytics,
};
