'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { ShortsRepurposingService } = require('../../utils/shorts-repurposing-service');

async function propose(scriptText, tags = []) {
  const service = new ShortsRepurposingService({
    listShortClips: async () => [],
    replaceShortClips: async (_, clips) => clips
  });
  service.requireSource = async () => ({
    seo: { tags },
    scenes: [{ id: 1, label: 'Intro', scriptText, duration: 20,
      assetPath: 'intro.mp4', status: 'ready', narrationStatus: 'current' }]
  });
  const [clip] = await service.propose(1, { count: 1 });
  return clip;
}

test('proposals normalize tags and reserve a place for Shorts', async () => {
  assert.deepEqual((await propose('Intro', 'travel, history')).tags, ['travel', 'history', 'Shorts']);
  const tags = Array.from({ length: 15 }, (_, i) => 'tag' + i);
  for (const input of [tags, ['#shorts', ...tags]]) {
    const original = input.slice();
    assert.deepEqual((await propose('Intro', input)).tags, [...tags.slice(0, 14), 'Shorts']);
    assert.deepEqual(input, original);
  }
});
