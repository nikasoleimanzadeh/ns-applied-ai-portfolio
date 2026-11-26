import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSyntheticRoots, pixelToRobot, makeTargetReport } from './rootTipMath.js';

test('five synthetic roots and tips match expected Python generation', () => {
  const roots = makeSyntheticRoots();
  assert.equal(roots.length, 5);
  assert.deepEqual(roots.map(r => r.points.length), [31, 34, 36, 31, 34]);
  for (const root of roots) assert.deepEqual(root.tip, root.points.at(-1));
});

test('axis order matches Python pixel_to_robot', () => {
  const a = pixelToRobot(10, 20);
  const b = pixelToRobot(11, 20);
  const c = pixelToRobot(10, 21);
  assert.equal(b.x, a.x);
  assert.ok(b.y > a.y);
  assert.ok(c.x > a.x);
  assert.equal(c.y, a.y);
  assert.ok(Math.abs(a.x - (0.1077 + 20.5 * 0.00025)) < 1e-12);
  assert.ok(Math.abs(a.y - (0.062 + 10.5 * 0.00025)) < 1e-12);
});

test('invalid coords rejected', () => {
  for (const xy of [[-1,1],[600,1],[1,NaN],[1,Infinity]]) {
    assert.throws(() => pixelToRobot(...xy));
  }
});

test('report explicit about non-physical simulation', () => {
  const report = makeTargetReport();
  assert.equal(report.plant_count, 5);
  assert.equal(report.target_positions.length, 5);
  assert.equal(report.calibration_verified, false);
  assert.equal(report.robot_motion_executed, false);
  assert.equal(report.real_cv_inference, false);
});
