'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { ProvenanceService } = require('../../utils/provenance-service');

test('claims require text before normalization', () => {
  const service = new ProvenanceService();
  for (const text of [{}, [], true, false, 0, '  ']) {
    assert.throws(() => service.normalizeClaims([{ text: 'First' }, { text }]), /Claim 2 requires text/);
  }
  assert.throws(() => service.normalizeClaims([{ claim: {} }]), /Claim 1 requires text/);
  const claims = service.normalizeClaims([{ text: ' First ' }, { claim: ' Second ' }]);
  assert.deepEqual(claims.map(item => item.text), ['First', 'Second']);
});
