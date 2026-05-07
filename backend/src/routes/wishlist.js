const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const wishlistController = require('../controllers/wishlistController');

// Get user's wishlist (authenticated)
router.get('/', authenticate, wishlistController.getWishlist);

// Add to wishlist (authenticated)
router.post('/', authenticate, wishlistController.addToWishlist);

// Check if gem is in wishlist (authenticated)
router.get('/check/:gemId', authenticate, wishlistController.checkWishlist);

// Remove from wishlist (authenticated)
router.delete('/:gemId', authenticate, wishlistController.removeFromWishlist);

module.exports = router;
