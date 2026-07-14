import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Survey from '../models/Survey.js';
import SurveyResponse from '../models/SurveyResponse.js';

// Validates that answers match the survey's field definitions and required rules.
const validateAnswersAgainstSurvey = (survey, answers) => {
  const fieldsById = new Map(survey.fields.map((f) => [f.id, f]));
  const answersByFieldId = new Map(answers.map((a) => [a.fieldId, a]));

  for (const field of survey.fields) {
    const answer = answersByFieldId.get(field.id);
    const isEmpty =
      answer === undefined ||
      answer.value === undefined ||
      answer.value === null ||
      answer.value === '' ||
      (Array.isArray(answer.value) && answer.value.length === 0);

    if (field.required && isEmpty) {
      throw new ApiError(422, `"${field.label}" is required.`);
    }
  }

  for (const answer of answers) {
    if (!fieldsById.has(answer.fieldId)) {
      throw new ApiError(422, `Unknown field in submission: ${answer.fieldId}`);
    }
  }
};

// POST /api/responses
export const createResponse = asyncHandler(async (req, res) => {
  const { surveyId, answers } = req.body;

  const survey = await Survey.findById(surveyId);
  if (!survey) throw new ApiError(404, 'Survey not found.');

  if (survey.status !== 'published' || !survey.settings.active) {
    throw new ApiError(400, 'This survey is not currently accepting responses.');
  }

  const now = new Date();
  if (survey.settings.startDate && now < new Date(survey.settings.startDate)) {
    throw new ApiError(400, 'This survey has not opened yet.');
  }
  if (survey.settings.endDate && now > new Date(survey.settings.endDate)) {
    throw new ApiError(400, 'This survey has closed.');
  }

  if (survey.settings.loginRequired && !req.user) {
    throw new ApiError(401, 'Please log in to submit this survey.');
  }

  if (req.user && !survey.settings.allowMultipleResponses) {
    const existing = await SurveyResponse.findOne({
      surveyId: survey._id,
      submittedBy: req.user._id,
    });
    if (existing) {
      throw new ApiError(409, 'You have already submitted a response to this survey.');
    }
  }

  validateAnswersAgainstSurvey(survey, answers);

  const response = await SurveyResponse.create({
    surveyId: survey._id,
    submittedBy: req.user ? req.user._id : null,
    answers,
  });

  res.status(201).json({
    success: true,
    data: { response, thankYouMessage: survey.settings.thankYouMessage },
  });
});

// GET /api/responses
// Admins: all responses to surveys they own (optionally filter with ?surveyId=)
// Users: their own submitted responses
export const listResponses = asyncHandler(async (req, res) => {
  if (req.user.role === 'admin') {
    const ownedSurveys = await Survey.find({ createdBy: req.user._id }).select('_id');
    const surveyIds = ownedSurveys.map((s) => s._id);
    const filter = { surveyId: { $in: surveyIds } };
    if (req.query.surveyId) filter.surveyId = req.query.surveyId;

    const responses = await SurveyResponse.find(filter)
      .populate('surveyId', 'title')
      .populate('submittedBy', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: responses });
  }

  const responses = await SurveyResponse.find({ submittedBy: req.user._id })
    .populate('surveyId', 'title')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: responses });
});

// GET /api/responses/:surveyId
export const getResponsesForSurvey = asyncHandler(async (req, res) => {
  const survey = await Survey.findById(req.params.surveyId);
  if (!survey) throw new ApiError(404, 'Survey not found.');

  if (String(survey.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You do not have permission to view these responses.');
  }

  const responses = await SurveyResponse.find({ surveyId: survey._id })
    .populate('submittedBy', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: responses });
});
