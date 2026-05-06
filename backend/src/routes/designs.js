const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { authenticate, authorize } = require('../middleware/auth');
const designController = require('../controllers/designController');

// Multer setup - save to ../uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    cb(null, `${base}${ext}`);
  },
});

const upload = multer({ storage });

// POST /api/designs/suggest - upload stone and receive design suggestions (mock)
router.post('/suggest', authenticate, authorize(['seller','admin']), upload.single('stoneImage'), designController.suggestDesigns);

// POST /api/designs/generate - upload stone and generate designs using external AI (Replicate)
router.post('/generate', authenticate, authorize(['seller','admin']), upload.single('stoneImage'), designController.generateDesigns);

// POST /api/designs/publish - publish selected design as a Gem
router.post('/publish', authenticate, authorize(['seller','admin']), designController.publishDesign);

module.exports = router;
