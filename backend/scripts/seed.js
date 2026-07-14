// Seeds the database with a demo admin, demo user, and a sample published survey.
// Usage: npm run seed  (reads MONGO_URI from .env)
import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from '../src/config/db.js';
import User from '../src/models/User.js';
import Survey from '../src/models/Survey.js';
import SurveyResponse from '../src/models/SurveyResponse.js';

const run = async () => {
  await connectDB();

  console.log('Clearing existing demo data...');
  await SurveyResponse.deleteMany({});
  await Survey.deleteMany({});
  await User.deleteMany({});

  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const userPasswordHash = await bcrypt.hash('User123!', 10);

  const admin = await User.create({
    name: 'Ava Admin',
    email: 'admin@surveyplatform.com',
    passwordHash: adminPasswordHash,
    role: 'admin',
  });

  const user = await User.create({
    name: 'Sam User',
    email: 'user@surveyplatform.com',
    passwordHash: userPasswordHash,
    role: 'user',
  });

  const survey = await Survey.create({
    title: 'Community Water Access Survey',
    description:
      'Help us understand water access and quality in your area. This survey takes about 3 minutes.',
    status: 'published',
    settings: {
      loginRequired: false,
      allowMultipleResponses: false,
      active: true,
      thankYouMessage: 'Thank you for helping us map community water access!',
    },
    fields: [
      {
        id: 'full-name',
        label: 'Full name',
        type: 'text',
        required: true,
        placeholder: 'Jane Doe',
        helpText: '',
        order: 0,
      },
      {
        id: 'email',
        label: 'Email address',
        type: 'email',
        required: false,
        placeholder: 'jane@example.com',
        helpText: "We'll only use this to follow up if needed.",
        order: 1,
      },
      {
        id: 'water-source',
        label: 'Primary water source',
        type: 'dropdown',
        required: true,
        helpText: '',
        options: [
          { label: 'Piped municipal supply', value: 'piped' },
          { label: 'Borewell / groundwater', value: 'borewell' },
          { label: 'Community tanker', value: 'tanker' },
          { label: 'River or lake', value: 'surface' },
          { label: 'Other', value: 'other' },
        ],
        order: 2,
      },
      {
        id: 'water-quality',
        label: 'How would you rate the water quality?',
        type: 'radio',
        required: true,
        helpText: '',
        options: [
          { label: 'Excellent', value: 'excellent' },
          { label: 'Good', value: 'good' },
          { label: 'Fair', value: 'fair' },
          { label: 'Poor', value: 'poor' },
        ],
        order: 3,
      },
      {
        id: 'issues',
        label: 'Issues experienced in the last 6 months',
        type: 'multiselect',
        required: false,
        helpText: 'Select all that apply.',
        options: [
          { label: 'Supply interruptions', value: 'interruptions' },
          { label: 'Discoloration', value: 'discoloration' },
          { label: 'Odor', value: 'odor' },
          { label: 'Low pressure', value: 'low_pressure' },
        ],
        order: 4,
      },
      {
        id: 'location',
        label: 'Capture your current location',
        type: 'location',
        required: true,
        helpText: 'This helps us map responses geographically.',
        order: 5,
      },
      {
        id: 'comments',
        label: 'Additional comments',
        type: 'textarea',
        required: false,
        placeholder: 'Anything else you would like to share?',
        helpText: '',
        order: 6,
      },
    ],
    createdBy: admin._id,
  });

  console.log('Seed complete.');
  console.log('----------------------------------------');
  console.log('Admin login: admin@surveyplatform.com / Admin123!');
  console.log('User login:  user@surveyplatform.com / User123!');
  console.log(`Sample survey id: ${survey._id}`);
  console.log('----------------------------------------');

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
