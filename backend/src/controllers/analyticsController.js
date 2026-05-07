const { Order, Gem, User } = require('../models');
const { Op } = require('sequelize');

// Get seller analytics (sales, revenue, top products)
exports.getSellerAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);

    // Only sellers can view their analytics
    if (user.role !== 'seller' && user.role !== 'admin') {
      return res.status(403).json({ error: 'Only sellers can view analytics' });
    }

    // Get seller's gems
    const gems = await Gem.findAll({
      where: { sellerId: userId },
      attributes: ['id', 'name', 'price'],
    });

    if (gems.length === 0) {
      return res.json({
        totalSales: 0,
        totalRevenue: 0,
        topProducts: [],
        salesByDate: [],
      });
    }

    const gemIds = gems.map((g) => g.id);

    // Get all orders containing seller's gems (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const orders = await Order.findAll({
      where: { createdAt: { [Op.gte]: thirtyDaysAgo } },
    });

    // Process orders to extract seller's sales
    let totalSales = 0;
    let totalRevenue = 0;
    const productSales = {};
    const salesByDate = {};

    for (const order of orders) {
      if (!order.items || !Array.isArray(order.items)) continue;

      for (const item of order.items) {
        if (gemIds.includes(item.gemId)) {
          totalSales += item.quantity || 1;
          totalRevenue += (item.price || 0) * (item.quantity || 1);

          // Track product sales
          const gemName = gems.find((g) => g.id === item.gemId)?.name || 'Unknown';
          productSales[gemName] = (productSales[gemName] || 0) + (item.quantity || 1);

          // Track sales by date
          const date = new Date(order.createdAt).toISOString().split('T')[0];
          salesByDate[date] = (salesByDate[date] || 0) + (item.quantity || 1);
        }
      }
    }

    // Convert to arrays for charts
    const topProducts = Object.entries(productSales)
      .map(([name, sales]) => ({ name, sales }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);

    const salesByDateArray = Object.entries(salesByDate)
      .map(([date, sales]) => ({ date, sales }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    res.json({
      totalSales,
      totalRevenue: totalRevenue.toFixed(2),
      topProducts,
      salesByDate: salesByDateArray,
    });
  } catch (error) {
    console.error('Get seller analytics error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get buyer order analytics (orders by date, status breakdown)
exports.getOrderAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user's orders (last 90 days)
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    const orders = await Order.findAll({
      where: {
        buyerId: userId,
        createdAt: { [Op.gte]: ninetyDaysAgo },
      },
    });

    // Process order analytics
    let totalOrders = orders.length;
    let totalSpent = 0;
    const ordersByDate = {};
    const statusBreakdown = {};

    for (const order of orders) {
      totalSpent += parseFloat(order.totalAmount || 0);

      // Track orders by date
      const date = new Date(order.createdAt).toISOString().split('T')[0];
      ordersByDate[date] = (ordersByDate[date] || 0) + 1;

      // Track status breakdown
      const status = order.status || 'unknown';
      statusBreakdown[status] = (statusBreakdown[status] || 0) + 1;
    }

    // Convert to arrays for charts
    const ordersByDateArray = Object.entries(ordersByDate)
      .map(([date, count]) => ({ date, orders: count }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    const statusArray = Object.entries(statusBreakdown).map(([status, count]) => ({
      status,
      count,
    }));

    res.json({
      totalOrders,
      totalSpent: totalSpent.toFixed(2),
      ordersByDate: ordersByDateArray,
      statusBreakdown: statusArray,
    });
  } catch (error) {
    console.error('Get order analytics error:', error);
    res.status(500).json({ error: error.message });
  }
};
