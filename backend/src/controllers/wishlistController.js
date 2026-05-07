const { Wishlist, Gem } = require('../models');

exports.getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const wishlistItems = await Wishlist.findAll({
      where: { userId },
      include: [
        {
          model: Gem,
          attributes: ['id', 'name', 'category', 'price', 'images', 'description'],
        },
      ],
    });

    res.json(wishlistItems);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.addToWishlist = async (req, res) => {
  try {
    const { gemId } = req.body;
    const userId = req.user.id;

    // Check if gem exists
    const gem = await Gem.findByPk(gemId);
    if (!gem) {
      return res.status(404).json({ error: 'Gem not found' });
    }

    // Check if already in wishlist
    const existing = await Wishlist.findOne({
      where: { userId, gemId },
    });

    if (existing) {
      return res.status(409).json({ error: 'Already in wishlist' });
    }

    const wishlistItem = await Wishlist.create({
      userId,
      gemId,
    });

    res.status(201).json(wishlistItem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.removeFromWishlist = async (req, res) => {
  try {
    const { gemId } = req.params;
    const userId = req.user.id;

    const wishlistItem = await Wishlist.findOne({
      where: { userId, gemId },
    });

    if (!wishlistItem) {
      return res.status(404).json({ error: 'Not in wishlist' });
    }

    await wishlistItem.destroy();
    res.json({ message: 'Removed from wishlist' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.checkWishlist = async (req, res) => {
  try {
    const { gemId } = req.params;
    const userId = req.user.id;

    const wishlistItem = await Wishlist.findOne({
      where: { userId, gemId },
    });

    res.json({ inWishlist: !!wishlistItem });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
