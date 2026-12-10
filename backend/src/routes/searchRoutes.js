import express from 'express';
import { searchPrompts } from '../controller/searchController.js';
import protectRoute from "../middleware/auth.middleware.js"
const router = express.Router();

router.get('/',protectRoute, searchPrompts);

export default router;