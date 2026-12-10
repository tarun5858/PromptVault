import express from 'express'
import { register, login, getMe } from '../controller/auth.controller.js'
import  protectRoute  from '../middleware/auth.middleware.js'

const router = express.Router();

router.post('/register',register);
router.post('/login', login);
router.get('/me', protectRoute,getMe);

export default router;