import assert from 'node:assert/strict';
import test from 'node:test';
import { nextSnapshotDate, playbackInterval, transitionDuration } from '../src/map/playbackTiming.js';

test('playback timing follows speed and stretches during playback', () => {
  assert.equal(playbackInterval({ playing: true, speed: 1 }), 850);
  assert.equal(playbackInterval({ playing: true, speed: 4 }), 212.5);
  assert.equal(transitionDuration({ playing: false, speed: 4 }, 320), 320);
  assert.equal(transitionDuration({ playing: true, speed: 1 }, 700), 799);
  assert.equal(transitionDuration({ playing: true, speed: 4 }, 700), 199.75);
  assert.equal(transitionDuration({ playing: true, speed: 0.5 }, 700), 1598);
});

test('next snapshot rolls over December and respects month lengths', () => {
  assert.equal(nextSnapshotDate('19440630'), '19440731');
  assert.equal(nextSnapshotDate('19441231'), '19450131');
  assert.equal(nextSnapshotDate('19380228'), '19380331');
  assert.equal(nextSnapshotDate('19440229'), '19440331');
});
