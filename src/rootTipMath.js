/**
 * Browser-side port of the PUBLIC-SAFE coordinate demo from
 * Autonomous-root-tip-targeting-with-CV-and-RL/demos/synthetic_pipeline.py.
 * No U-Net, OT-2 simulator, client image or physical calibration is used.
 */
export const PLATE_PIXELS = 600;
export const PLATE_SIZE_M = 0.150;
export const ORIGIN_X_M = 0.1077;
export const ORIGIN_Y_M = 0.062;
export const HOVER_Z_M = 0.18;

export function makeSyntheticRoots() {
  const roots = [];
  for (let i = 0; i < 5; i += 1) {
    const x0 = 60 + i * 118;
    const points = [];
    for (let y = 70; y < 440 + (i % 3) * 30; y += 12) {
      points.push({ x: x0 + 6 * Math.sin((y - 70) / 62 + i * 0.55), y });
    }
    roots.push({ id: i + 1, points, tip: points[points.length - 1] });
  }
  return roots;
}

export function pixelToRobot(xPx, yPx) {
  if (!Number.isFinite(xPx) || !Number.isFinite(yPx)) throw new Error('Coordinates must be finite');
  if (xPx < 0 || xPx >= PLATE_PIXELS || yPx < 0 || yPx >= PLATE_PIXELS) {
    throw new Error('Pixel outside synthetic plate');
  }
  const scale = PLATE_SIZE_M / PLATE_PIXELS;
  return {
    x: ORIGIN_X_M + (yPx + 0.5) * scale,
    y: ORIGIN_Y_M + (xPx + 0.5) * scale,
    z: HOVER_Z_M,
  };
}

export function makeTargetReport() {
  return {
    demonstration: 'synthetic coordinate handoff only',
    plant_count: 5,
    calibration_verified: false,
    real_cv_inference: false,
    robot_simulator_executed: false,
    robot_motion_executed: false,
    units: 'pixel coordinates and robot-space metres',
    target_positions: makeSyntheticRoots().map((r) => {
      const robot = pixelToRobot(r.tip.x, r.tip.y);
      return {
        plant: r.id,
        pixel_x: Number(r.tip.x.toFixed(3)),
        pixel_y: Number(r.tip.y.toFixed(3)),
        robot_x_m: Number(robot.x.toFixed(6)),
        robot_y_m: Number(robot.y.toFixed(6)),
        robot_z_m: robot.z,
      };
    }),
  };
}
