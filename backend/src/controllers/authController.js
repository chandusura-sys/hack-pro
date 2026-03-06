import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'fallback_secret', {
        expiresIn: '30d',
    });
};

export const registerUser = async (req, res) => {
    try {
        const { name, email, password, role, phone, address, lat, lng } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            phone,
            address,
            location: {
                type: 'Point',
                coordinates: [lng || 0, lat || 0]
            }
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id, user.role),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Search users
export const searchUsers = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.json([]);
        }

        const searchTerm = q.toLowerCase();
        const users = await User.find({
            $or: [
                { name: { $regex: searchTerm, $options: 'i' } },
                { email: { $regex: searchTerm, $options: 'i' } }
            ]
        });

        const results = users.map(u => ({
            _id: u._id,
            name: u.name,
            email: u.email,
            role: u.role,
            address: u.address,
            // Mock data for search embellishment
            image: u.role === 'farmer' ? 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100&q=80' : null,
            tagline: u.role === 'farmer' ? 'Local Farm' : null
        }));

        res.json(results);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id, user.role),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Calculate Haversine distance
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in km
    return distance;
};

// Get nearest farmers
export const getNearestFarmers = async (req, res) => {
    try {
        const { lat, lng, radius = 50 } = req.query; // default radius 50km

        if (!lat || !lng) {
            return res.status(400).json({ message: 'Latitude and longitude are required' });
        }

        const userLat = parseFloat(lat);
        const userLng = parseFloat(lng);
        const searchRadius = parseFloat(radius);

        const farmers = await User.find({ role: 'farmer' });

        const nearbyFarmers = farmers.map(farmer => {
            if (!farmer.location || !farmer.location.coordinates || farmer.location.coordinates.length < 2) {
                return null;
            }
            const farmerLng = farmer.location.coordinates[0];
            const farmerLat = farmer.location.coordinates[1];

            const distance = calculateDistance(userLat, userLng, farmerLat, farmerLng);

            if (distance <= searchRadius) {
                return {
                    _id: farmer._id,
                    name: farmer.name,
                    email: farmer.email,
                    role: farmer.role,
                    address: farmer.address,
                    distance: distance.toFixed(1), // keep 1 decimal place
                    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100&q=80', // Dummy image
                    tagline: 'Local Farm'
                };
            }
            return null;
        }).filter(f => f !== null);

        // Sort by closest distance
        nearbyFarmers.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));

        res.json(nearbyFarmers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Switch user role
export const switchRole = async (req, res) => {
    try {
        const { targetRole } = req.body;

        if (!['farmer', 'customer'].includes(targetRole)) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.role = targetRole;
        await user.save();

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id, user.role),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
