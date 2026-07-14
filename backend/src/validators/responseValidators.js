import { body, param } from 'express-validator';

export const createResponseValidator = [
  body('surveyId').isMongoId().withMessage('Valid surveyId is required'),
  body('answers').isArray({ min: 1 }).withMessage('Answers must be a non-empty array'),
  body('answers.*.fieldId').notEmpty().withMessage('Each answer needs a fieldId'),
  body('answers.*.type').notEmpty().withMessage('Each answer needs a type'),
];

export const surveyIdParamValidator = [
  param('surveyId').isMongoId().withMessage('Invalid survey id'),
];
