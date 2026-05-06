const express = require('express');
const router = express.Router();
const { getGems, getGemById, createGem, updateGem, deleteGem } = require('../controllers/gemController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateGemCreate } = require('../middleware/validation');

// GET all gems
router.get('/', getGems);

// GET gem by ID
router.get('/:id', getGemById);

// CREATE gem (Seller only)
router.post('/', authenticate, authorize(['seller', 'admin']), validateGemCreate, createGem);

// UPDATE gem
router.put('/:id', authenticate, authorize(['seller', 'admin']), updateGem);

// DELETE gem
router.delete('/:id', authenticate, authorize(['seller', 'admin']), deleteGem);

module.exports = router;
