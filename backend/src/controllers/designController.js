const path = require('path');
const fs = require('fs');
const { Gem } = require('../models');

// Suggest designs for an uploaded uncut stone image.
// Currently returns mocked suggestions derived from the uploaded image URL.
exports.suggestDesigns = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Stone image is required' });

    const uploadedUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

    // Mock three suggestions by returning the same image with different design ids.
    const suggestions = [1, 2, 3].map((n) => ({
      id: `design-${Date.now()}-${n}`,
      previewUrl: `${uploadedUrl}?design=${n}`,
      title: `Design ${n}`,
      description: `Auto-suggested design option ${n}`,
      estimatedPrice: Math.round((Math.random() * 400 + 100) * 100) / 100,
    }));

    return res.json({ stone: uploadedUrl, suggestions });
  } catch (err) {
    next(err);
  }
};

// Publish a selected design as a marketplace gem
exports.publishDesign = async (req, res, next) => {
  try {
    const { designId, previewUrl, name, description, price, weight, category } = req.body;

    if (!designId || !previewUrl || !name) {
      return res.status(400).json({ error: 'designId, previewUrl and name are required' });
    }

    const gem = await Gem.create({
      name,
      description: description || '',
      price: price || 0,
      weight: weight || 0,
      category: category || 'uncategorized',
      images: [previewUrl],
      sellerId: req.user?.id || null,
    });

    return res.json({ gem });
  } catch (err) {
    next(err);
  }
};
