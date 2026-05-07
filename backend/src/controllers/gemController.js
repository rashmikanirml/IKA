const { Gem, User, Review } = require('../models');

// Get all gems with pagination and filtering
const getGems = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const category = req.query.category;
    const search = req.query.search;
    const minPrice = req.query.minPrice ? parseFloat(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice) : null;
    const sellerId = req.query.sellerId;

    let where = { isActive: true };
    if (category) where.category = category;
    if (minPrice !== null) where.price = { ...where.price, [require('sequelize').Op.gte]: minPrice };
    if (maxPrice !== null) where.price = { ...where.price, [require('sequelize').Op.lte]: maxPrice };
    if (sellerId) where.sellerId = sellerId;

    if (search) {
      where = {
        ...where,
        [require('sequelize').Op.or]: [
          { name: { [require('sequelize').Op.iLike]: `%${search}%` } },
          { description: { [require('sequelize').Op.iLike]: `%${search}%` } },
        ],
      };
    }

    const { count, rows } = await Gem.findAndCountAll({
      where,
      limit,
      offset,
      include: [{ model: User, as: 'seller', attributes: ['id', 'firstName', 'lastName', 'sellerRating'] }],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      gems: rows,
      pagination: {
        total: count,
        page,
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error('Get gems error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get single gem by ID
const getGemById = async (req, res) => {
  try {
    const gem = await Gem.findByPk(req.params.id, {
      include: [
        { model: User, as: 'seller', attributes: ['id', 'firstName', 'lastName', 'sellerRating', 'sellerTotalSales'] },
        { model: Review, as: 'reviews', attributes: ['id', 'rating', 'title', 'comment', 'createdAt'] },
      ],
    });

    if (!gem) {
      return res.status(404).json({ error: 'Gem not found' });
    }

    res.json(gem);
  } catch (error) {
    console.error('Get gem error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Create gem (Seller only)
const createGem = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      price,
      weight,
      color,
      clarity,
      stock,
      certificateNumber,
      origin,
      images,
      treatmentInfo,
      originalPrice,
    } = req.body;

    // Validate required fields
    if (!name || !description || !category || !price || !weight) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const gem = await Gem.create({
      name,
      description,
      category,
      price,
      originalPrice: originalPrice || null,
      weight,
      color,
      clarity,
      stock: stock || 1,
      certificateNumber,
      origin,
      treatmentInfo,
      images: Array.isArray(images)
        ? images.filter(Boolean)
        : typeof images === 'string'
          ? images.split(/[\n,]/).map((image) => image.trim()).filter(Boolean)
          : [],
      sellerId: req.user.id,
    });

    res.status(201).json({
      message: 'Gem created successfully',
      gem,
    });
  } catch (error) {
    console.error('Create gem error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Update gem (Seller only)
const updateGem = async (req, res) => {
  try {
    const gem = await Gem.findByPk(req.params.id);

    if (!gem) {
      return res.status(404).json({ error: 'Gem not found' });
    }

    // Check if user is the seller
    if (gem.sellerId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to update this gem' });
    }

    await gem.update(req.body);

    res.json({
      message: 'Gem updated successfully',
      gem,
    });
  } catch (error) {
    console.error('Update gem error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Delete gem (Seller only)
const deleteGem = async (req, res) => {
  try {
    const gem = await Gem.findByPk(req.params.id);

    if (!gem) {
      return res.status(404).json({ error: 'Gem not found' });
    }

    // Check if user is the seller
    if (gem.sellerId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this gem' });
    }

    await gem.destroy();

    res.json({ message: 'Gem deleted successfully' });
  } catch (error) {
    console.error('Delete gem error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getGems,
  getGemById,
  createGem,
  updateGem,
  deleteGem,
};
