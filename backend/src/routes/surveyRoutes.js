import { Router } from 'express';
import {
  listSurveys,
  getSurvey,
  createSurvey,
  updateSurvey,
  deleteSurvey,
  updateSurveyStatus,
  getSurveyStats,
} from '../controllers/surveyController.js';
import {
  createSurveyValidator,
  updateSurveyValidator,
  updateStatusValidator,
  idParamValidator,
} from '../validators/surveyValidators.js';
import validate from '../middleware/validate.js';
import { attachUserIfPresent, requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', attachUserIfPresent, listSurveys);
router.get('/:id', attachUserIfPresent, idParamValidator, validate, getSurvey);
router.get('/:id/stats', requireAuth, requireRole('admin'), idParamValidator, validate, getSurveyStats);

router.post('/', requireAuth, requireRole('admin'), createSurveyValidator, validate, createSurvey);
router.put('/:id', requireAuth, requireRole('admin'), updateSurveyValidator, validate, updateSurvey);
router.delete('/:id', requireAuth, requireRole('admin'), idParamValidator, validate, deleteSurvey);
router.patch(
  '/:id/status',
  requireAuth,
  requireRole('admin'),
  updateStatusValidator,
  validate,
  updateSurveyStatus
);

export default router;
