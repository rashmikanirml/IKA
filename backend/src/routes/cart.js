// Cart Routes (To be implemented)
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');

// GET cart
router.get('/', authenticate, (req, res) => {
  res.json({ message: 'Get cart - to be implemented' });
});

// ADD to cart
router.post('/', authenticate, (req, res) => {
  res.status(201).json({ message: 'Add to cart - to be implemented' });
});

// UPDATE cart item
router.put('/:itemId', authenticate, (req, res) => {
  res.json({ message: 'Update cart item - to be implemented' });
});

// DELETE from cart
router.delete('/:itemId', authenticate, (req, res) => {
  res.status(204).send();
});

module.exports = router;
