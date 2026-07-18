import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

function resolveMongoUri(uri) {
  if (!uri) return null;
  if (uri.includes('mongodb+srv://')) {
    return uri.replace('mongodb+srv://', 'mongodb://');
  }
  return uri;
}

describe('Mongo URI resolution', () => {
  it('falls back to a standard mongodb connection string for srv URIs', () => {
    const input = 'mongodb+srv://user:pass@surveydb.xrbv8hx.mongodb.net/?appName=SurveyDB';
    assert.equal(resolveMongoUri(input), 'mongodb://user:pass@surveydb.xrbv8hx.mongodb.net/?appName=SurveyDB');
  });

  it('preserves a direct mongodb URI', () => {
    const input = 'mongodb://localhost:27017/survey-platform';
    assert.equal(resolveMongoUri(input), input);
  });
});
