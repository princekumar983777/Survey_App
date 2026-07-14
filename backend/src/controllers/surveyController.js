import crypto from 'crypto';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Survey from '../models/Survey.js';
import SurveyResponse from '../models/SurveyResponse.js';

const ensureFieldIds = (fields = []) =>
  fields.map((field, index) => ({
    ...field,
    id: field.id || crypto.randomUUID(),
    order: field.order ?? index,
  }));

// GET /api/surveys
// Admins see their own surveys (all statuses).
// Authenticated users see published, active surveys available to them.
// Unauthenticated visitors see only public (loginRequired=false) published surveys.
export const listSurveys = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user?.role === 'admin') {
    filter.createdBy = req.user._id;
  } else {
    filter.status = 'published';
    filter['settings.active'] = true;
    if (!req.user) {
      filter['settings.loginRequired'] = false;
    }
  }

  const surveys = await Survey.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: surveys });
});

// GET /api/surveys/:id
export const getSurvey = asyncHandler(async (req, res) => {
  const survey = await Survey.findById(req.params.id);
  if (!survey) throw new ApiError(404, 'Survey not found.');

  const isOwner = req.user && String(survey.createdBy) === String(req.user._id);

  if (!isOwner) {
    if (survey.status !== 'published') {
      throw new ApiError(404, 'Survey not found.');
    }
    if (survey.settings.loginRequired && !req.user) {
      throw new ApiError(401, 'Please log in to view this survey.');
    }
  }

  res.status(200).json({ success: true, data: survey });
});

// POST /api/surveys
export const createSurvey = asyncHandler(async (req, res) => {
  const { title, description, settings, fields, status } = req.body;

  const survey = await Survey.create({
    title,
    description,
    status: status || 'draft',
    settings: settings || {},
    fields: ensureFieldIds(fields || []),
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, data: survey });
});

// PUT /api/surveys/:id
export const updateSurvey = asyncHandler(async (req, res) => {
  const survey = await Survey.findById(req.params.id);
  if (!survey) throw new ApiError(404, 'Survey not found.');

  if (String(survey.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You do not have permission to edit this survey.');
  }

  const { title, description, settings, fields, status } = req.body;

  if (title !== undefined) survey.title = title;
  if (description !== undefined) survey.description = description;
  if (status !== undefined) survey.status = status;
  if (settings !== undefined) {
    survey.settings = { ...survey.settings.toObject(), ...settings };
  }
  if (fields !== undefined) {
    survey.fields = ensureFieldIds(fields);
  }

  await survey.save();

  res.status(200).json({ success: true, data: survey });
});

// DELETE /api/surveys/:id
export const deleteSurvey = asyncHandler(async (req, res) => {
  const survey = await Survey.findById(req.params.id);
  if (!survey) throw new ApiError(404, 'Survey not found.');

  if (String(survey.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You do not have permission to delete this survey.');
  }

  await SurveyResponse.deleteMany({ surveyId: survey._id });
  await survey.deleteOne();

  res.status(200).json({ success: true, data: { id: req.params.id } });
});

// PATCH /api/surveys/:id/status
export const updateSurveyStatus = asyncHandler(async (req, res) => {
  const survey = await Survey.findById(req.params.id);
  if (!survey) throw new ApiError(404, 'Survey not found.');

  if (String(survey.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You do not have permission to modify this survey.');
  }

  survey.status = req.body.status;
  await survey.save();

  res.status(200).json({ success: true, data: survey });
});

// GET /api/surveys/:id/stats (bonus - used by admin dashboard)
export const getSurveyStats = asyncHandler(async (req, res) => {
  const survey = await Survey.findById(req.params.id);
  if (!survey) throw new ApiError(404, 'Survey not found.');
  if (String(survey.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You do not have permission to view these stats.');
  }
  const responseCount = await SurveyResponse.countDocuments({ surveyId: survey._id });
  res.status(200).json({ success: true, data: { responseCount } });
});
