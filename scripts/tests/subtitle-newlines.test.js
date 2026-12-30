'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { draft } = require('../subtitle-drafts');

test('line endings produce the same SRT and WebVTT cues', () => {
  for (const vtt of [true, false]) {
    for (const tail of ['', '\n']) {
      const input = 'One\nTwo' + tail;
      const expected = draft(input, 150, vtt);
      assert.equal(expected.split('-->').length, 3);
      for (const ending of ['\r\n', '\r']) {
        assert.equal(draft(input.replaceAll('\n', ending), 150, vtt), expected);
      }
    }
  }
});
