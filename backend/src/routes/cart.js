const express = require('express');
const router = express.Router();
const { getCart, addToCart, updateCartItem, removeFromCart, clearCart } = require('../controllers/cartController');
const { authenticate } = require('../middleware/auth');

// GET cart
router.get('/', authenticate, getCart);

// ADD to cart
router.post('/', authenticate, addToCart);

// UPDATE cart item
router.put('/:gemId', authenticate, updateCartItem);

// DELETE from cart
router.delete('/:gemId', authenticate, removeFromCart);

// CLEAR cart
router.delete('/', authenticate, clearCart);

module.exports = router;
