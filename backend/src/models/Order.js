import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        quantity: { type: Number, required: true },
        price: { type: Number, required: true }
    }],
    total: { type: Number, required: true },
    deliveryAddress: { type: String },
    status: { type: String, enum: ['pending', 'accepted', 'rejected', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'], default: 'pending' },
    statusHistory: [{
        status: { type: String },
        timestamp: { type: Date, default: Date.now }
    }],
    currentLocation: {
        lat: { type: Number },
        lng: { type: Number }
    },
    locationTracking: { type: String, default: 'Preparing for shipment' },
    orderTime: { type: Date, default: Date.now },
    createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

const Order = mongoose.model('Order', orderSchema);
export default Order;
