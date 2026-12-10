import express from 'express';
import { createCollection, addPromptToCollection } from '../controller/collectionController.js';
import protectRoute from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/', protectRoute, createCollection);
router.post('/:id/add-prompt', protectRoute, addPromptToCollection);

export default router;