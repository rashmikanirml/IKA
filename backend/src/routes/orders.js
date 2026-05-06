const express = require('express');
const router = express.Router();
const { getOrders, getOrderById, createOrder, updateOrder } = require('../controllers/orderController');
const { authenticate } = require('../middleware/auth');

// GET all user orders
router.get('/', authenticate, getOrders);

// CREATE order
router.post('/', authenticate, createOrder);

// GET order details
router.get('/:id', authenticate, getOrderById);

// UPDATE order status
router.put('/:id', authenticate, updateOrder);

module.exports = router;
