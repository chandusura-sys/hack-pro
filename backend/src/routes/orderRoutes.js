import express from 'express';
import { createOrder, getMyOrders, updateOrderStatus, getOrderById, updateOrderLocation } from '../controllers/orderController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .post(protect, authorizeRoles('customer'), createOrder)
    .get(protect, getMyOrders);

router.route('/:id')
    .get(protect, getOrderById);

router.route('/:id/status')
    .put(protect, authorizeRoles('farmer'), updateOrderStatus);

router.route('/:id/accept')
    .put(protect, authorizeRoles('farmer'), updateOrderStatus);

router.route('/:id/reject')
    .put(protect, authorizeRoles('farmer'), updateOrderStatus);

router.route('/:id/location')
    .put(protect, authorizeRoles('farmer'), updateOrderLocation);

export default router;
