import express from 'express';
import { getProducts, createProduct, updateProduct } from '../controllers/productController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(getProducts)
    .post(protect, authorizeRoles('farmer'), createProduct);

router.route('/:id')
    .put(protect, authorizeRoles('farmer'), updateProduct);

export default router;
