const router = require('express').Router();
const { auth } = require('../middleware/auth');
const reviewController = require('../controllers/reviewController');

// Get reviews for a gem (public)
router.get('/gem/:gemId', reviewController.getReviewsByGem);

// Create review (authenticated)
router.post('/', auth, reviewController.createReview);

// Update review (authenticated)
router.put('/:reviewId', auth, reviewController.updateReview);

// Delete review (authenticated)
router.delete('/:reviewId', auth, reviewController.deleteReview);

module.exports = router;
