import express from 'express';
import protectRoute from '../middleware/auth.middleware.js';
import { getAnalyticsStats } from '../controller/analytics.controller.js';

const router = express.Router();

router.get("/stats", protectRoute, getAnalyticsStats);

export default router;