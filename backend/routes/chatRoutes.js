import express from 'express';
import { handleChatCompletion, handleAutoTitle } from '../controllers/chatController.js';
import { rateLimiter } from '../middleware/rateLimiter.js';
import { authenticateSupabaseUser } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply rateLimiter (15 req/min per IP) and Supabase JWT auth middleware to chat endpoints
router.post('/completion', rateLimiter, authenticateSupabaseUser, handleChatCompletion);
router.post('/auto-title', rateLimiter, authenticateSupabaseUser, handleAutoTitle);

export default router;
