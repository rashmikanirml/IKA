// Auth Routes (To be implemented)
const express = require('express');
const router = express.Router();
const { validateUserRegister } = require('../middleware/validation');

// Register
router.post('/register', validateUserRegister, (req, res) => {
  res.status(201).json({ message: 'Register - to be implemented' });
});

// Login
router.post('/login', (req, res) => {
  res.json({ message: 'Login - to be implemented' });
});

// Logout
router.post('/logout', (req, res) => {
  res.json({ message: 'Logout - to be implemented' });
});

// Refresh Token
router.post('/refresh', (req, res) => {
  res.json({ message: 'Refresh token - to be implemented' });
});

module.exports = router;
