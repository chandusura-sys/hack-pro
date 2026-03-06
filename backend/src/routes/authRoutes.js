import express from 'express';
import { registerUser, loginUser, searchUsers, getNearestFarmers, switchRole } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/search', searchUsers);
router.get('/nearest-farmers', getNearestFarmers);
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/switch-role', protect, switchRole);

export default router;
