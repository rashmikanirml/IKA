const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { getSellerAnalytics, getOrderAnalytics } = require('../controllers/analyticsController');

// Get seller analytics (for sellers)
router.get('/seller', authenticate, getSellerAnalytics);

// Get order analytics (for all users)
router.get('/orders', authenticate, getOrderAnalytics);

module.exports = router;
