import express from 'express';
import {
  getAdminMetrics,
  getAdminTelemetry,
  getAdminActiveSessions,
  getAdminThreadMessages,
  getAdminUsers,
  delegateRole,
  updateRole,
  deleteUser,
  getAdminLogs,
  triggerPurge
} from '../controllers/adminController.js';
import { authenticateSupabaseUser } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminOnly.js';
import { rateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Apply auth check, admin check, and rate limiting to all admin routes
router.use(rateLimiter);
router.use(authenticateSupabaseUser);
router.use(adminOnly);

router.get('/metrics', getAdminMetrics);
router.get('/telemetry', getAdminTelemetry);
router.get('/active-sessions', getAdminActiveSessions);
router.get('/thread-messages', getAdminThreadMessages);
router.get('/users', getAdminUsers);
router.post('/delegate-role', delegateRole);
router.post('/update-role', updateRole);
router.post('/delete-user', deleteUser);
router.delete('/delete-user', deleteUser);
router.get('/logs', getAdminLogs);
router.post('/purge-expired', triggerPurge);

export default router;
