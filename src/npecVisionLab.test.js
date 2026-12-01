import assert from 'node:assert/strict';
import test from 'node:test';
import { createExampleResponse, createPlate, PLATE_LAYOUTS, PLATE_SIZE, polylineLength } from './npecVisionDemo.js';

test('primary-root length sums Euclidean segments', () => {
  assert.equal(polylineLength([[0, 0], [3, 4], [3, 8]]), 9);
});

test('each layout generates deterministic roots within the plate', () => {
  assert.deepEqual(PLATE_LAYOUTS.map(layout => createPlate(layout).roots.length), [3, 4]);

  for (const layout of PLATE_LAYOUTS) {
    const plate = createPlate(layout);
    assert.deepEqual(plate, createPlate(layout));
    for (const root of plate.roots) {
      assert.equal(root.lengthPx, Math.round(polylineLength(root.primary) * 10) / 10);
      assert.ok(root.lengthPx > 0);
      for (const path of [root.primary, ...root.laterals]) {
        assert.ok(path.every(([x, y]) => x >= 0 && x < PLATE_SIZE && y >= 0 && y < PLATE_SIZE));
      }
    }
  }
});

test('the example response labels synthetic provenance and tracks the selected plate', () => {
  for (const layout of PLATE_LAYOUTS) {
    const plate = createPlate(layout);
    const response = createExampleResponse(plate);
    assert.equal(response.source, 'synthetic_geometry');
    assert.equal(response.sample, layout.id);
    assert.deepEqual(response.root_lengths_px, plate.roots.map(root => root.lengthPx));
    assert.deepEqual(response.mask, { type: 'binary_reference', width: PLATE_SIZE, height: PLATE_SIZE });
  }
});
