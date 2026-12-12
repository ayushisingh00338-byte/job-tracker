import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationResume,
  getApplications,
  updateApplication,
  updateApplicationStatus,
  uploadApplicationResume,
} from '../controllers/applicationController.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadResumeMiddleware } from '../middleware/upload.js';
import {
  applicationQuerySchema,
  createApplicationSchema,
  updateApplicationSchema,
  updateStatusSchema,
  validateRequest,
} from '../utils/validators.js';

const router = Router();

router.use(requireAuth);

router.get('/', validateRequest(applicationQuerySchema, 'query'), getApplications);
router.post('/', validateRequest(createApplicationSchema), createApplication);
router.put('/:id', validateRequest(updateApplicationSchema), updateApplication);
router.patch('/:id/status', validateRequest(updateStatusSchema), updateApplicationStatus);
router.post('/:id/resume', uploadResumeMiddleware, uploadApplicationResume);
router.get('/:id/resume', getApplicationResume);
router.delete('/:id', deleteApplication);

export default router;
