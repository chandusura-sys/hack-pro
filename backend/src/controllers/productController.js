import Product from '../models/Product.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

export const getProducts = async (req, res) => {
    try {
        const { lat, lng, radius, category, minPrice, maxPrice } = req.query;

        let query = {};
        if (category) query.category = category;
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        let products = await Product.find(query).populate('farmerId', 'name email address location phone');

        // Geospatial filtering if location is provided
        if (lat && lng && radius) {
            const radiusKm = Number(radius);
            products = products.filter((p) => {
                if (!p.farmerId || !p.farmerId.location || !p.farmerId.location.coordinates || p.farmerId.location.coordinates.length < 2) return false;
                const [pLng, pLat] = p.farmerId.location.coordinates;
                const dist = getDistanceFromLatLonInKm(Number(lat), Number(lng), pLat, pLng);
                return dist <= radiusKm;
            });
        }

        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createProduct = async (req, res) => {
    try {
        const { name, category, price, quantity, unit, description, imageURL } = req.body;

        const product = await Product.create({
            farmerId: req.user._id,
            name,
            category,
            price: Number(price),
            quantity: Number(quantity),
            unit,
            description,
            imageURL
        });

        // --- Notification Logic ---
        const farmer = await User.findById(req.user._id);
        if (farmer && farmer.followers && farmer.followers.length > 0) {
            const notifications = farmer.followers.map(followerId => ({
                userId: followerId,
                message: `${farmer.name} just added a new product: ${product.name}!`,
                type: 'new_product',
                relatedId: product._id
            }));
            await Notification.insertMany(notifications);
        }
        // --------------------------

        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        if (product.farmerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedProduct);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return d;
}

function deg2rad(deg) {
    return deg * (Math.PI / 180);
}
