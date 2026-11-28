const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');
const { createOrder, getOrders, myOrders, deleteMyOrder, cancelMyOrder, returnMyOrder, updateOrderStatus } = require('../controller/orderController.js');
const router = express.Router();

router.route('/').post(protect, createOrder).get(protect, admin, getOrders);
router.route('/myorders').get(protect, myOrders);
router.route('/:id').delete(protect, deleteMyOrder);
router.route('/:id/cancel').put(protect, cancelMyOrder);
router.route('/:id/return').put(protect, returnMyOrder);
router.route('/:id/status').put(protect, admin, updateOrderStatus);

module.exports = router;
