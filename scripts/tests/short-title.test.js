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

test('proposed titles keep complete Unicode code points', async () => {
  const prefix = 'a'.repeat(94) + '🎬';
  const clip = await propose(prefix + ' next');
  assert.equal(clip.title, prefix + '…');
  assert.equal(clip.title.isWellFormed(), true);
  assert.equal((await propose('Short')).title, 'Short');
  assert.equal((await propose('a'.repeat(100))).title, 'a'.repeat(95) + '…');
});
