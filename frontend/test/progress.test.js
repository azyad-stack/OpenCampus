import test from 'node:test';
import assert from 'node:assert/strict';
import { readProgress, saveProgress, toggleLesson } from '../src/courseProgress.js';

const lessons = [{ id: 4 }, { id: 5 }];
test('resume skips removed lessons and counts each lesson once', () => {
  const records = {
    a: JSON.stringify({ last: '5', completed: ['4', '4', '8'] }),
    b: JSON.stringify({ last: '8' }),
    c: '{',
  };
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, value: { getItem: key => records[key], setItem: (key, value) => { records[key] = value; } },
  });
  assert.deepEqual(readProgress('a', lessons), { last: '5', completed: ['4'] });
  for (const key of ['b', 'c', 'new']) {
    assert.deepEqual(readProgress(key, lessons), { last: '4', completed: [] });
  }
  assert.deepEqual(readProgress('a', []), { last: undefined, completed: [] });
  assert.equal(saveProgress('b', '5', ['5']), true);
  assert.deepEqual(readProgress('b', lessons), { last: '5', completed: ['5'] });
  assert.deepEqual(readProgress('a', lessons).completed, ['4']);
  delete globalThis.localStorage;
  assert.equal(saveProgress('b', '4', []), false);
  assert.equal(readProgress('a', lessons).last, '4');
});

test('completion can be undone without changing other lessons', () => {
  const marked = toggleLesson(['4'], '5');
  assert.deepEqual(marked, ['4', '5']);
  assert.deepEqual(toggleLesson(marked, '5'), ['4']);
});
