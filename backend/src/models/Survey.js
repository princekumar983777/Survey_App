import mongoose from 'mongoose';

const FIELD_TYPES = [
  'text',
  'textarea',
  'number',
  'email',
  'phone',
  'date',
  'time',
  'dropdown',
  'radio',
  'checkbox',
  'multiselect',
  'location',
];

const optionSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const fieldSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true, trim: true },
    type: { type: String, required: true, enum: FIELD_TYPES },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
    helpText: { type: String, default: '' },
    options: { type: [optionSchema], default: undefined },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const settingsSchema = new mongoose.Schema(
  {
    loginRequired: { type: Boolean, default: false },
    allowMultipleResponses: { type: Boolean, default: false },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    active: { type: Boolean, default: true },
    thankYouMessage: {
      type: String,
      default: 'Thank you for completing this survey!',
    },
  },
  { _id: false }
);

const surveySchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    description: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['draft', 'published', 'closed'],
      default: 'draft',
    },
    settings: { type: settingsSchema, default: () => ({}) },
    fields: { type: [fieldSchema], default: [] },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

surveySchema.index({ createdBy: 1, status: 1 });

export const SUPPORTED_FIELD_TYPES = FIELD_TYPES;

const Survey = mongoose.model('Survey', surveySchema);

export default Survey;
