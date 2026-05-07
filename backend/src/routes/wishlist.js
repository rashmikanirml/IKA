const router = require('express').Router();
const { auth } = require('../middleware/auth');
const wishlistController = require('../controllers/wishlistController');

// Get user's wishlist (authenticated)
router.get('/', auth, wishlistController.getWishlist);

// Add to wishlist (authenticated)
router.post('/', auth, wishlistController.addToWishlist);

// Check if gem is in wishlist (authenticated)
router.get('/check/:gemId', auth, wishlistController.checkWishlist);

// Remove from wishlist (authenticated)
router.delete('/:gemId', auth, wishlistController.removeFromWishlist);

module.exports = router;
