import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';

import { createLevel } from '../src/utils/levelFactory.js';
import { solveNonogram } from './nonogram/nonogramSolver.js';

const LEVELS_DIR = fileURLToPath(
  new URL('../src/levels/', import.meta.url)
);

/**
 * Recursively discover all level files.
 */
async function findLevelFiles(directory) {
  const entries = await readdir(directory, {
    withFileTypes: true,
  });

  const files = [];

  for (const entry of entries) {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await findLevelFiles(path)));
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      files.push(path);
    }
  }

  return files.sort();
}

/**
 * Validate a single nonogram level.
 */
async function validateLevel(file) {
  const name = basename(file, '.js');
  const module = await import(pathToFileURL(file).href);
  const level = module[name] ?? module.default;

  assert.ok(level, 'Level export not found.');

  const [expectedRows, expectedCols] = basename(
    dirname(file)
  ).split('_').map(Number);

  assert.equal(level.rows, expectedRows);
  assert.equal(level.cols, expectedCols);

  const generated = createLevel(level.solution);

  assert.equal(level.rows, generated.rows);
  assert.equal(level.cols, generated.cols);

  assert.deepEqual(level.rowHints, generated.rowHints);
  assert.deepEqual(level.colHints, generated.colHints);

  const solutions = solveNonogram(level, 2);

  assert.ok(
    solutions.length > 0,
    'Puzzle has no solution.'
  );

  assert.equal(
    solutions.length,
    1,
    'Puzzle has multiple solutions.'
  );

  assert.deepEqual(
    solutions[0],
    level.solution,
    'Found solution does not match the original.'
  );

  return level;
}

/**
 * Validate every level in the project.
 */
async function validateLevels() {
  const files = await findLevelFiles(LEVELS_DIR);

  assert.ok(files.length > 0, 'No level files found.');

  let passed = 0;
  let failed = 0;

  const start = performance.now();

  console.log('\nNonogram Level Validation\n');

  for (const file of files) {
    const name = basename(file, '.js');
    const levelStart = performance.now();

    try {
      const level = await validateLevel(file);

      const duration = (
        performance.now() - levelStart
      ).toFixed(2);

      console.log(
        `PASS | ${name} | ${level.rows}x${level.cols} | ${duration} ms`
      );

      passed++;
    } catch (error) {
      console.error(`FAIL | ${name} | ${error.message}`);

      failed++;
    }
  }

  const duration = (performance.now() - start).toFixed(2);

  console.log('\nValidation Summary');
  console.log(`Total levels: ${files.length}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Duration: ${duration} ms`);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

await validateLevels();