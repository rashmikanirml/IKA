const { Cart, Gem } = require('../models');

// Get user's cart
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ where: { userId: req.user.id } });

    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }

    // Fetch gem details for cart items
    const cartWithGems = await Cart.findByPk(cart.id);

    res.json(cartWithGems);
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Add item to cart
const addToCart = async (req, res) => {
  try {
    const { gemId, quantity } = req.body;

    if (!gemId || !quantity || quantity < 1) {
      return res.status(400).json({ error: 'Invalid gem ID or quantity' });
    }

    // Verify gem exists
    const gem = await Gem.findByPk(gemId);
    if (!gem) {
      return res.status(404).json({ error: 'Gem not found' });
    }

    let cart = await Cart.findOne({ where: { userId: req.user.id } });
    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }

    const items = cart.items || [];
    const existingItem = items.find(item => item.gemId === gemId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      items.push({ gemId, quantity });
    }

    await cart.update({ items });

    res.json({
      message: 'Item added to cart',
      cart,
    });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Update cart item quantity
const updateCartItem = async (req, res) => {
  try {
    const { gemId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'Invalid quantity' });
    }

    const cart = await Cart.findOne({ where: { userId: req.user.id } });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    const items = cart.items || [];
    const item = items.find(item => item.gemId === gemId);

    if (!item) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    item.quantity = quantity;
    await cart.update({ items });

    res.json({
      message: 'Cart item updated',
      cart,
    });
  } catch (error) {
    console.error('Update cart item error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Remove from cart
const removeFromCart = async (req, res) => {
  try {
    const { gemId } = req.params;

    const cart = await Cart.findOne({ where: { userId: req.user.id } });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    const items = (cart.items || []).filter(item => item.gemId !== gemId);
    await cart.update({ items });

    res.json({
      message: 'Item removed from cart',
      cart,
    });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Clear cart
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ where: { userId: req.user.id } });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    await cart.update({ items: [] });

    res.json({ message: 'Cart cleared' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};
