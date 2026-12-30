'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { validateYouTubeMetadata } = require('../../utils/youtube-metadata-validator');

test('metadata and audio language codes are checked independently', () => {
  const input = { title: 'Talk', defaultLanguage: 'en', defaultAudioLanguage: 'fr-CA' };
  assert.equal(validateYouTubeMetadata(input).valid, true);
  assert.equal(validateYouTubeMetadata({ title: 'Talk' }).valid, true);
  for (const [field, label] of [['defaultLanguage', 'Default language'], ['defaultAudioLanguage', 'Default audio language']]) {
    const result = validateYouTubeMetadata({ ...input, [field]: '??' });
    assert.equal(result.valid, false);
    assert.deepEqual(result.errors, [label + ' must be a valid language code.']);
  }
});
