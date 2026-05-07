const { Review, Gem, User } = require('../models');

exports.getReviewsByGem = async (req, res) => {
  try {
    const { gemId } = req.params;
    const reviews = await Review.findAll({
      where: { gemId },
      include: [
        {
          model: User,
          attributes: ['id', 'username'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    const averageRating = reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

    res.json({
      reviews,
      averageRating,
      totalReviews: reviews.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createReview = async (req, res) => {
  try {
    const { gemId, rating, title, comment } = req.body;
    const userId = req.user.id;

    // Check if user has purchased this gem
    const { Order } = require('../models');
    const purchasedOrders = await Order.findAll({
      where: { buyerId: userId },
    });

    let hasPurchased = false;
    for (const order of purchasedOrders) {
      if (order.items && Array.isArray(order.items)) {
        if (order.items.some((item) => item.gemId === gemId)) {
          hasPurchased = true;
          break;
        }
      }
    }

    if (!hasPurchased) {
      return res.status(403).json({ error: 'Can only review purchased gems' });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({
      where: { gemId, userId },
    });

    if (existingReview) {
      return res.status(409).json({ error: 'Review already submitted for this gem' });
    }

    const review = await Review.create({
      gemId,
      userId,
      rating,
      title,
      comment,
      isVerifiedPurchase: true,
    });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { rating, title, comment } = req.body;
    const userId = req.user.id;

    const review = await Review.findByPk(reviewId);
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (review.userId !== userId) {
      return res.status(403).json({ error: 'Can only update own reviews' });
    }

    await review.update({ rating, title, comment });
    res.json(review);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.id;

    const review = await Review.findByPk(reviewId);
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (review.userId !== userId) {
      return res.status(403).json({ error: 'Can only delete own reviews' });
    }

    await review.destroy();
    res.json({ message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
