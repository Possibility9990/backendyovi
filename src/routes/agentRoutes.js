import express from 'express';
import { getAgentStats, generateReferralCode } from '../controllers/agentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/stats', protect, authorize('agent'), getAgentStats);
router.post('/referral-code', protect, authorize('agent'), generateReferralCode);

export default router;
