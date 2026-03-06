import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    unit: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String },
    harvestDate: { type: Date },
    badges: { type: [String], default: [] },
    status: { type: String, enum: ['available', 'sold_out'], default: 'available' },
    imageURL: { type: String },
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);
export default Product;
