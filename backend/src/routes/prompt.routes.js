import express from "express";
import {
  createPrompt,
  getPrompts,
  getPromptById,
  updatePrompt,
  deletePrompt,
  toggleFavorite,
  executePromptWithAI,
  togglePublicStatus,
  getPublicPrompts,
  forkPrompt,
  toggleUpvote
} from "../controller/prompt.controller.js";
import protectRoute from '../middleware/auth.middleware.js'

const router = express.Router();

// protect all routes with authentication middleware
router.use(protectRoute);

router.get("/public", protectRoute, getPublicPrompts);
// Gemini AI Prompt Execution Route
router.post("/execute", protectRoute, executePromptWithAI);

router.post('/',protectRoute,createPrompt);
router.get('/',getPrompts);
router.get('/:id',getPromptById);
router.put('/:id',updatePrompt);
router.delete('/:id',protectRoute,deletePrompt);
router.patch('/:id/favorite',protectRoute,toggleFavorite);


router.patch("/:id/toggle-public", protectRoute, togglePublicStatus);
router.post("/:id/fork", protectRoute, forkPrompt);
router.post("/:id/upvote", protectRoute, toggleUpvote);

export default router;