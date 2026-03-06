import User from '../models/User.js';

export const followFarmer = async (req, res) => {
    try {
        const { farmerId } = req.params;
        const customerId = req.user._id;

        if (farmerId.toString() === customerId.toString()) {
            return res.status(400).json({ message: "You cannot follow yourself" });
        }

        const farmer = await User.findOne({ _id: farmerId, role: 'farmer' });
        if (!farmer) {
            return res.status(404).json({ message: "Farmer not found" });
        }

        if (farmer.followers && farmer.followers.includes(customerId)) {
            return res.status(400).json({ message: "Already following this farmer" });
        }

        farmer.followers.push(customerId);
        await farmer.save();

        res.json({ message: "Successfully followed farmer" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const unfollowFarmer = async (req, res) => {
    try {
        const { farmerId } = req.params;
        const customerId = req.user._id;

        const farmer = await User.findOne({ _id: farmerId, role: 'farmer' });
        if (!farmer) {
            return res.status(404).json({ message: "Farmer not found" });
        }

        if (!farmer.followers || !farmer.followers.includes(customerId)) {
            return res.status(400).json({ message: "Not following this farmer" });
        }

        farmer.followers = farmer.followers.filter(id => id.toString() !== customerId.toString());
        await farmer.save();

        res.json({ message: "Successfully unfollowed farmer" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getFarmerPublicProfile = async (req, res) => {
    try {
        const { id } = req.params;

        const farmer = await User.findOne({ _id: id, role: 'farmer' }).select('-password');
        if (!farmer) {
            return res.status(404).json({ message: "Farmer not found" });
        }

        res.json(farmer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getFarmerSubscribers = async (req, res) => {
    try {
        const { id } = req.params;

        const farmer = await User.findOne({ _id: id, role: 'farmer' }).populate('followers', 'name email location image address phone');
        if (!farmer) {
            return res.status(404).json({ message: "Farmer not found" });
        }

        res.json(farmer.followers || []);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getCustomerSubscriptions = async (req, res) => {
    try {
        const { id } = req.params;

        // Find all farmers where the customer's ID is in their followers array
        const subscriptions = await User.find({
            role: 'farmer',
            followers: id
        }).select('name email location image address phone tagline rating reviewCount');

        res.json(subscriptions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateUserLocation = async (req, res) => {
    try {
        const { lat, lng } = req.body;

        if (lat === undefined || lng === undefined) {
            return res.status(400).json({ message: "Latitude and longitude are required" });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.location = {
            type: 'Point',
            coordinates: [lng, lat] // GeoJSON format: [longitude, latitude]
        };

        const updatedUser = await user.save();

        // Return user without password
        const userToReturn = await User.findById(updatedUser._id).select('-password');
        res.json(userToReturn);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
