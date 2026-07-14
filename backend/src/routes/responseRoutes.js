import { Router } from 'express';
import {
  createResponse,
  listResponses,
  getResponsesForSurvey,
} from '../controllers/responseController.js';
import {
  createResponseValidator,
  surveyIdParamValidator,
} from '../validators/responseValidators.js';
import validate from '../middleware/validate.js';
import { attachUserIfPresent, requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', attachUserIfPresent, createResponseValidator, validate, createResponse);
router.get('/', requireAuth, listResponses);
router.get('/:surveyId', requireAuth, surveyIdParamValidator, validate, getResponsesForSurvey);

export default router;
