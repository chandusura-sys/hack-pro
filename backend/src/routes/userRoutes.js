import express from 'express';
import { followFarmer, unfollowFarmer, getFarmerPublicProfile, getFarmerSubscribers, getCustomerSubscriptions, updateUserLocation } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/farmer/:id', getFarmerPublicProfile);
router.get('/farmer/:id/subscribers', protect, getFarmerSubscribers);
router.get('/customer/:id/subscriptions', protect, getCustomerSubscriptions);
router.post('/farmer/:farmerId/follow', protect, followFarmer);
router.post('/farmer/:farmerId/unfollow', protect, unfollowFarmer);
router.put('/location', protect, updateUserLocation);

export default router;
