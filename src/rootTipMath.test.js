import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSyntheticRoots,pixelToRobot,polylineLength,measureRoot,makeTargetReport} from './rootTipMath.js';
test('original five synthetic endpoints and counts are preserved',()=>{const r=makeSyntheticRoots();assert.equal(r.length,5);assert.deepEqual(r.map(x=>x.points.length),[31,34,36,31,34]);for(const x of r)assert.deepEqual(x.tip,x.points.at(-1))});
test('coordinate mapping preserves axis order and pixel centre',()=>{const p=pixelToRobot(10,20);assert.ok(Math.abs(p.x-(.1077+20.5*.00025))<1e-12);assert.ok(Math.abs(p.y-(.062+10.5*.00025))<1e-12);assert.equal(p.z,.18);assert.ok(pixelToRobot(11,20).y>p.y)});
test('reject invalid coordinates',()=>{for(const xy of [[-1,1],[600,1],[1,NaN],[1,Infinity]])assert.throws(()=>pixelToRobot(...xy))});
test('primary polyline length and assumed scale',()=>{assert.equal(polylineLength([{x:0,y:0},{x:3,y:4},{x:6,y:8}]),10);const r=makeSyntheticRoots()[0],m=measureRoot(r);assert.ok(m.lengthPx>360);assert.equal(m.lengthMm,m.lengthPx*.25);assert.equal(m.branchCount,3)});
test('report disclosure and measured targets',()=>{const r=makeTargetReport();assert.equal(r.target_positions.length,5);for(const k of ['calibration_verified','robot_motion_executed','robot_simulator_executed','real_cv_inference'])assert.equal(r[k],false);for(const t of r.target_positions){assert.ok(t.root_length_mm>0);assert.equal(t.robot_z_m,.18)}});
