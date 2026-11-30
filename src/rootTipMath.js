// Synthetic geometry only; no client assets or trained model.
export const PLATE_PIXELS = 600;
export const PLATE_SIZE_M = 0.150;
export const ORIGIN_X_M = 0.1077;
export const ORIGIN_Y_M = 0.062;
export const HOVER_Z_M = 0.18;
export function makeSyntheticRoots() {
  return Array.from({length:5}, (_,i) => {
    const points = [];
    for (let y=70; y<440+(i%3)*30; y+=12) points.push({x:60+i*118+6*Math.sin((y-70)/62+i*.55),y});
    const branches = [8,14,20].filter(j=>j<points.length-1).map((j,k)=>{
      const p=points[j], sign=(i+k)%2?1:-1;
      return [p,{x:p.x+sign*13,y:p.y+15},{x:p.x+sign*24,y:p.y+34+(i%3)*4}];
    });
    return {id:i+1,points,tip:points.at(-1),branches};
  });
}
export function pixelToRobot(xPx,yPx) {
  if (!Number.isFinite(xPx)||!Number.isFinite(yPx)) throw new Error('Coordinates must be finite');
  if (xPx<0||xPx>=PLATE_PIXELS||yPx<0||yPx>=PLATE_PIXELS) throw new Error('Pixel outside synthetic plate');
  const scale=PLATE_SIZE_M/PLATE_PIXELS;
  return {x:ORIGIN_X_M+(yPx+.5)*scale,y:ORIGIN_Y_M+(xPx+.5)*scale,z:HOVER_Z_M};
}
export function polylineLength(points) {
  return points.reduce((sum,p,i)=>i?sum+Math.hypot(p.x-points[i-1].x,p.y-points[i-1].y):sum,0);
}
export function measureRoot(root) {
  const lengthPx=polylineLength(root.points);
  return {lengthPx,lengthMm:lengthPx*PLATE_SIZE_M*1000/PLATE_PIXELS,branchCount:root.branches.length};
}
export function makeTargetReport() {
  const round=(n,d=3)=>Number(n.toFixed(d));
  return {demonstration:'synthetic geometry and coordinate handoff only',plant_count:5,calibration_verified:false,real_cv_inference:false,robot_simulator_executed:false,robot_motion_executed:false,units:'pixel coordinates and robot-space metres; lengths in pixels and assumed millimetres',target_positions:makeSyntheticRoots().map(r=>{
    const p=pixelToRobot(r.tip.x,r.tip.y), m=measureRoot(r);
    return {plant:r.id,pixel_x:round(r.tip.x),pixel_y:round(r.tip.y),root_length_px:round(m.lengthPx),root_length_mm:round(m.lengthMm),robot_x_m:round(p.x,6),robot_y_m:round(p.y,6),robot_z_m:p.z};
  })};
}
