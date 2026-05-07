const { Order, Cart, Gem } = require('../models');

// Generate order number
const generateOrderNumber = () => {
  return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
};

// Get user's orders
const getOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { buyerId: req.user.id },
      order: [['createdAt', 'DESC']],
    });

    // Enrich orders with gem details
    const enrichedOrders = await Promise.all(
      orders.map(async (order) => {
        const orderData = order.toJSON();
        
        if (orderData.items && Array.isArray(orderData.items)) {
          const itemsWithDetails = await Promise.all(
            orderData.items.map(async (item) => {
              const gem = await Gem.findByPk(item.gemId, {
                attributes: ['id', 'name', 'images', 'price'],
              });
              return {
                ...item,
                gem,
              };
            })
          );
          orderData.gems = itemsWithDetails.map((item) => item.gem).filter(Boolean);
        }

        return orderData;
      })
    );

    res.json(enrichedOrders);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get single order
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if user is the buyer
    if (order.buyerId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to view this order' });
    }

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Create order from cart
const createOrder = async (req, res) => {
  try {
    const { shippingAddress } = req.body;

    if (!shippingAddress) {
      return res.status(400).json({ error: 'Shipping address required' });
    }

    // Get user's cart
    const cart = await Cart.findOne({ where: { userId: req.user.id } });
    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Calculate total and fetch gem details
    let totalAmount = 0;
    const items = [];

    for (const cartItem of cart.items) {
      const gem = await Gem.findByPk(cartItem.gemId);
      if (!gem) {
        return res.status(404).json({ error: `Gem ${cartItem.gemId} not found` });
      }

      const itemTotal = gem.price * cartItem.quantity;
      totalAmount += itemTotal;

      items.push({
        gemId: cartItem.gemId,
        gemName: gem.name,
        quantity: cartItem.quantity,
        price: gem.price,
      });
    }

    // Create order
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      buyerId: req.user.id,
      items,
      totalAmount,
      shippingStreet: shippingAddress.street,
      shippingCity: shippingAddress.city,
      shippingState: shippingAddress.state,
      shippingZipCode: shippingAddress.zipCode,
      shippingCountry: shippingAddress.country,
      paymentStatus: 'pending',
      status: 'pending',
    });

    // Clear cart
    await cart.update({ items: [] });

    res.status(201).json({
      message: 'Order created successfully',
      order,
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Update order status (Admin/Seller only)
const updateOrder = async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;

    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check authorization
    if (order.buyerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this order' });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;

    await order.update(updateData);

    res.json({
      message: 'Order updated successfully',
      order,
    });
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getOrders,
  getOrderById,
  createOrder,
  updateOrder,
};
