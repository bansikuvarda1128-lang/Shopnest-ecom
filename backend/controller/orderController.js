const Order = require('../model/Order');

const sendEmail = require('../utils/sendEmail');

// Create a new order
const createOrder = async (req, res) => {
    try {
            const { items, totalAmount, address, paymentId } = req.body;
            if (!items || items.length === 0 || !totalAmount || !address) {
                return res.status(400).json({ message: 'Invalid order data' });
            }
            else {
                const order = new Order({
                    user: req.user._id,
                    items,
                    totalPrice: totalAmount,
                    address,
                    paymentId,
                });
                await order.save();
const message = 'Dear ${req.user.name},\n\nThank you for your order! Your order has been successfully created with the following details:\n\nOrder ID: ${order._id}\nTotal Amount: ${order.totalAmount}\n\nWe will notify you once your order is shipped.\n\nThank you for shopping with us!\n\nBest regards,\nShopenest Team';

                await sendEmail(req.user.email, 'Order created', message);
                res .status(201).json({ message: 'Order created successfully', order });    
        }
    } catch (error) {
        res.status(500).json({ message: 'Error creating oeder',erroe });
    }
};

const myOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).populate('items.productId', 'name price');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders', error });
    }
};

const deleteMyOrder = async (req, res) => {
    try {
        const order = await Order.findOne({ _id: req.params.id, user: req.user._id });

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.status !== 'pending') {
            return res.status(400).json({ message: 'Only pending orders can be deleted' });
        }

        await order.deleteOne();
        res.json({ message: 'Order deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting order', error });
    }
};

const cancelMyOrder = async (req, res) => {
    try {
        const order = await Order.findOne({ _id: req.params.id, user: req.user._id });

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (!['pending', 'confirmed'].includes(order.status)) {
            return res.status(400).json({ message: 'This order can no longer be cancelled' });
        }

        order.status = 'cancelled';
        await order.save();
        res.json({ message: 'Order cancelled successfully', order });
    } catch (error) {
        res.status(500).json({ message: 'Error cancelling order', error });
    }
};

const returnMyOrder = async (req, res) => {
    try {
        const order = await Order.findOne({ _id: req.params.id, user: req.user._id });

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        const sevenDays = 7 * 24 * 60 * 60 * 1000;
        const deliveredAt = order.deliveredAt ? new Date(order.deliveredAt).getTime() : 0;
        const withinReturnWindow = deliveredAt && Date.now() - deliveredAt <= sevenDays && Date.now() >= deliveredAt;

        if (order.status !== 'delivered' || !withinReturnWindow) {
            return res.status(400).json({ message: 'This order is outside the 7-day return window' });
        }

        order.status = 'returned';
        await order.save();
        res.json({ message: 'Return requested successfully', order });
    } catch (error) {
        res.status(500).json({ message: 'Error requesting return', error });
    }
};

const getOrders = async (req, res) => {
    try {
        const orders = await Order.find().populate('user', 'id name')
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders', error });
    }
};
 const updateOrderStatus = async (req, res) => {
    try{
        const { status } = req.body;
        const order = await Order.findById(req.params.id);
        if(order && ['pending', 'confirmed', 'shipped', 'delivered', 'returned', 'cancelled'].includes(status)) {
            order.status = status;
            if (status === 'delivered' && !order.deliveredAt) {
                order.deliveredAt = new Date();
            }
            await order.save();
            res.json({ message: 'Order status updated', order });
        }
        else if (!order) {
            res.status(404).json({ message: 'Order not found' });
        }
        else {
            res.status(400).json({ message: 'Invalid order status' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error updating order status', error});
    }
 };

module.exports = {
    createOrder,
    myOrders,
    deleteMyOrder,
    cancelMyOrder,
    returnMyOrder,
    getOrders,
    updateOrderStatus,
};
