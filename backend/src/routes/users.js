const express = require('express');
const router = express.Router();
const { getUserProfile, updateUserProfile, changePassword, applyForSeller } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

// GET user profile
router.get('/profile', authenticate, getUserProfile);

// UPDATE user profile
router.put('/profile', authenticate, updateUserProfile);

// Change password
router.put('/change-password', authenticate, changePassword);

// Apply for seller status
router.post('/apply-seller', authenticate, applyForSeller);

module.exports = router;
