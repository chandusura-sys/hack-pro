import Order from '../models/Order.js';

export const createOrder = async (req, res) => {
    try {
        const { farmerId, orderItems, totalPrice, deliveryAddress } = req.body;

        if (orderItems && orderItems.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        }

        const order = await Order.create({
            customerId: req.user._id,
            farmerId,
            items: orderItems,
            total: totalPrice,
            deliveryAddress,
            status: 'pending'
        });

        res.status(201).json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getMyOrders = async (req, res) => {
    try {
        const isFarmer = req.user.role === 'farmer';
        const query = isFarmer ? { farmerId: req.user._id } : { customerId: req.user._id };

        const orders = await Order.find(query)
            .populate('customerId', 'name email address phone')
            .populate('farmerId', 'name email address phone')
            .populate('items.productId', 'name imageURL');

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateOrderStatus = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.farmerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Add to status history
        order.statusHistory.push({
            status: req.body.status,
            timestamp: new Date()
        });

        const updatedOrder = await order.save();

        // Emit Socket.IO event for real-time tracking
        const io = req.app.get('io');
        if (io) {
            io.to(order._id.toString()).emit('orderStatusUpdated', {
                orderId: order._id,
                status: updatedOrder.status,
                statusHistory: updatedOrder.statusHistory
            });
        }

        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Order Location (For Tracking)
export const updateOrderLocation = async (req, res) => {
    try {
        const { lat, lng } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Only farmer can update location
        if (order.farmerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (lat && lng) {
            order.currentLocation = { lat, lng };
            await order.save();

            // Emit Socket.IO event for real-time map tracking
            const io = req.app.get('io');
            if (io) {
                io.to(order._id.toString()).emit('orderLocationUpdated', {
                    orderId: order._id,
                    currentLocation: order.currentLocation
                });
            }
        }

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('customerId', 'name email address phone')
            .populate('farmerId', 'name email address phone')
            .populate('items.productId', 'name imageURL');

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Check ownership
        if (order.customerId._id.toString() !== req.user._id.toString() && order.farmerId._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
