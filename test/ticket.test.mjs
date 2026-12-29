import test from 'node:test';
import assert from 'node:assert/strict';
import { activityStats } from '../docs/src/ticket.mjs';

test('lit windows and consecutive days include runs across carriage boundaries', () => {
  assert.deepEqual(activityStats([1, 0, 0, 0, 0, 3, 1, 4]), { active: 4, best: 3 });
  assert.deepEqual(activityStats(Array(364).fill(0)), { active: 0, best: 0 });
  assert.deepEqual(activityStats(Array(364).fill(2)), { active: 364, best: 364 });
});
