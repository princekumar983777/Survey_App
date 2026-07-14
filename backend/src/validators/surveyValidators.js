import { body, param } from 'express-validator';
import { SUPPORTED_FIELD_TYPES } from '../models/Survey.js';

export const createSurveyValidator = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').optional().isString(),
  body('fields').optional().isArray().withMessage('Fields must be an array'),
  body('fields.*.id').optional().isString(),
  body('fields.*.label').optional().isString().notEmpty().withMessage('Field label is required'),
  body('fields.*.type')
    .optional()
    .isIn(SUPPORTED_FIELD_TYPES)
    .withMessage('Invalid field type'),
  body('settings.loginRequired').optional().isBoolean(),
  body('settings.allowMultipleResponses').optional().isBoolean(),
  body('settings.active').optional().isBoolean(),
  body('settings.startDate').optional({ nullable: true }).isISO8601(),
  body('settings.endDate').optional({ nullable: true }).isISO8601(),
  body('settings.thankYouMessage').optional().isString(),
];

export const updateSurveyValidator = [
  param('id').isMongoId().withMessage('Invalid survey id'),
  ...createSurveyValidator.map((rule) => rule.optional()),
];

export const updateStatusValidator = [
  param('id').isMongoId().withMessage('Invalid survey id'),
  body('status')
    .isIn(['draft', 'published', 'closed'])
    .withMessage('Status must be draft, published, or closed'),
];

export const idParamValidator = [param('id').isMongoId().withMessage('Invalid id')];
