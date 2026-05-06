// Gem Routes (To be implemented)
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { validateGemCreate } = require('../middleware/validation');

// GET all gems
router.get('/', (req, res) => {
  res.json({ message: 'Get all gems - to be implemented' });
});

// GET gem by ID
router.get('/:id', (req, res) => {
  res.json({ message: 'Get gem details - to be implemented' });
});

// CREATE gem (Seller only)
router.post('/', authenticate, validateGemCreate, (req, res) => {
  res.status(201).json({ message: 'Create gem - to be implemented' });
});

// UPDATE gem
router.put('/:id', authenticate, (req, res) => {
  res.json({ message: 'Update gem - to be implemented' });
});

// DELETE gem
router.delete('/:id', authenticate, (req, res) => {
  res.status(204).send();
});

module.exports = router;
