
import test, { beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import {
  initTreeCache,
  getCachedTree,
  destroyTreeCache,
} from '../src/nature/sakura/treeCache.js';

/**
 * Create a lightweight replacement for p5.Graphics.
 */
function createMockGraphics(width, height) {
  const calls = {
    pixelDensity: 0,
    resizeCanvas: 0,
    clear: 0,
    remove: 0,
  };

  return {
    width,
    height,
    density: 1,
    calls,

    CENTER: 'center',

    pixelDensity(value) {
      this.density = value;
      calls.pixelDensity++;
    },

    resizeCanvas(newWidth, newHeight) {
      this.width = newWidth;
      this.height = newHeight;
      calls.resizeCanvas++;
    },

    clear() {
      calls.clear++;
    },

    remove() {
      calls.remove++;
    },

    push() {},
    pop() {},
    noFill() {},
    noStroke() {},
    strokeCap() {},
    ellipseMode() {},
  };
}

/**
 * Create a lightweight replacement for a p5 instance.
 */
function createMockP5(width = 800, height = 600, density = 1) {
  const calls = {
    createGraphics: 0,
  };

  return {
    width,
    height,
    calls,

    ROUND: 'round',

    pixelDensity() {
      return density;
    },

    createGraphics(bufferWidth, bufferHeight) {
      calls.createGraphics++;

      return createMockGraphics(
        bufferWidth,
        bufferHeight
      );
    },
  };
}

beforeEach(() => {
  destroyTreeCache();
});

afterEach(() => {
  destroyTreeCache();
});

test('Tree cache is initially empty', () => {
  assert.equal(getCachedTree(), null);
});

test('Tree cache creates a graphics buffer', () => {
  const p = createMockP5();

  initTreeCache(p, [], []);

  const buffer = getCachedTree();

  assert.ok(buffer);
  assert.equal(buffer.width, 800);
  assert.equal(buffer.height, 600);
  assert.equal(p.calls.createGraphics, 1);
});

test('Graphics buffer inherits the canvas pixel density', () => {
  const p = createMockP5(800, 600, 2);

  initTreeCache(p, [], []);

  const buffer = getCachedTree();

  assert.equal(buffer.density, 2);
  assert.equal(buffer.calls.pixelDensity, 1);
});

test('Tree cache reuses the existing graphics buffer', () => {
  const p = createMockP5();

  initTreeCache(p, [], []);

  const first = getCachedTree();

  initTreeCache(p, [], []);

  const second = getCachedTree();

  assert.strictEqual(first, second);
  assert.equal(p.calls.createGraphics, 1);
});

test('Unchanged dimensions do not resize the buffer', () => {
  const p = createMockP5();

  initTreeCache(p, [], []);
  initTreeCache(p, [], []);

  const buffer = getCachedTree();

  assert.equal(buffer.calls.resizeCanvas, 0);
});

test('Tree cache resizes the existing graphics buffer', () => {
  const p = createMockP5();

  initTreeCache(p, [], []);

  const original = getCachedTree();

  p.width = 1200;
  p.height = 900;

  initTreeCache(p, [], []);

  const resized = getCachedTree();

  assert.strictEqual(original, resized);
  assert.equal(resized.width, 1200);
  assert.equal(resized.height, 900);
  assert.equal(resized.calls.resizeCanvas, 1);
  assert.equal(resized.calls.remove, 0);
  assert.equal(p.calls.createGraphics, 1);
});

test('Graphics buffer is cleared before each regeneration', () => {
  const p = createMockP5();

  initTreeCache(p, [], []);

  const buffer = getCachedTree();

  assert.equal(buffer.calls.clear, 1);

  initTreeCache(p, [], []);

  assert.equal(buffer.calls.clear, 2);
});

test('Destroying the tree cache releases the graphics buffer', () => {
  const p = createMockP5();

  initTreeCache(p, [], []);

  const buffer = getCachedTree();

  destroyTreeCache();

  assert.equal(buffer.calls.remove, 1);
  assert.equal(getCachedTree(), null);
});

test('Repeated cache destruction is safe', () => {
  const p = createMockP5();

  initTreeCache(p, [], []);

  const buffer = getCachedTree();

  destroyTreeCache();
  destroyTreeCache();

  assert.equal(buffer.calls.remove, 1);
  assert.equal(getCachedTree(), null);
});

test('Tree cache can be recreated after destruction', () => {
  const p = createMockP5();

  initTreeCache(p, [], []);

  const first = getCachedTree();

  destroyTreeCache();

  initTreeCache(p, [], []);

  const second = getCachedTree();

  assert.notStrictEqual(first, second);
  assert.equal(first.calls.remove, 1);
  assert.equal(p.calls.createGraphics, 2);
});
