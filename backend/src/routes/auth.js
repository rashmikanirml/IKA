const express = require('express');
const router = express.Router();
const { register, login, getCurrentUser, logout } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validateUserRegister } = require('../middleware/validation');

// Register
router.post('/register', validateUserRegister, register);

// Login
router.post('/login', login);

// Get current user
router.get('/me', authenticate, getCurrentUser);

// Logout
router.post('/logout', authenticate, logout);

module.exports = router;
