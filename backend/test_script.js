import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import Order from './src/models/Order.js';

async function checkOrders() {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/farmdirect');
    const orders = await Order.find().sort({ createdAt: -1 }).limit(1).populate('items.productId');
    console.log(JSON.stringify(orders, null, 2));
    process.exit(0);
}
checkOrders();
