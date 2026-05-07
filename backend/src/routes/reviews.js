const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const reviewController = require('../controllers/reviewController');

// Get reviews for a gem (public)
router.get('/gem/:gemId', reviewController.getReviewsByGem);

// Create review (authenticated)
router.post('/', authenticate, reviewController.createReview);

// Update review (authenticated)
router.put('/:reviewId', authenticate, reviewController.updateReview);

// Delete review (authenticated)
router.delete('/:reviewId', authenticate, reviewController.deleteReview);

module.exports = router;
