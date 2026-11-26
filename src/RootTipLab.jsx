import React, { useEffect, useMemo, useRef, useState } from 'react';
import { makeSyntheticRoots, pixelToRobot, makeTargetReport, PLATE_PIXELS, PLATE_SIZE_M } from './rootTipMath.js';
import './rootTipLab.css';

const roots = makeSyntheticRoots();
const VIEW_X = 77;
const VIEW_Y = 75;
const home = { x: 335, y: 110 }; // screen position of illustrative overhead marker, not OT-2 kinematics

function saveDownload(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function interpolateDisplay(tip, progress) {
  const target = { x: tip.x + VIEW_X, y: tip.y + VIEW_Y };
  if (progress <= 0.4) {
    const t = progress / 0.4;
    return { x: home.x + (target.x - home.x) * t, y: home.y };
  }
  const t = Math.min(1, (progress - 0.4) / 0.6);
  return { x: target.x, y: home.y + (target.y - home.y) * t };
}

export default function RootTipLab({ onBack }) {
  const [selected, setSelected] = useState(0);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [showAllTips, setShowAllTips] = useState(true);
  const [showPath, setShowPath] = useState(true);
  const [view, setView] = useState('lab');
  const progressRef = useRef(0);
  const chosen = roots[selected];
  const tip = chosen.tip;
  const robot = pixelToRobot(tip.x, tip.y);
  const marker = interpolateDisplay(tip, progress);
  const target = { x: tip.x + VIEW_X, y: tip.y + VIEW_Y };
  const proposedPath = `M ${home.x} ${home.y} L ${target.x} ${home.y} L ${target.x} ${target.y}`;
  const pathCount = useMemo(() => roots.reduce((sum, r) => sum + r.points.length, 0), []);

  useEffect(() => {
    document.title = 'ARTT Interactive Lab | NS Applied AI';
    return () => { document.title = 'NS Applied AI | Nika Soleimanzadeh'; };
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    let raf;
    const initial = progressRef.current;
    const start = performance.now();
    const duration = 2750 / speed;
    const tick = (now) => {
      const p = Math.min(1, initial + (now - start) / duration);
      progressRef.current = p;
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setRunning(false);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, selected, speed]);

  const choose = (i) => {
    setRunning(false);
    progressRef.current = 0;
    setProgress(0);
    setSelected(i);
  };
  const reset = () => {
    setRunning(false);
    progressRef.current = 0;
    setProgress(0);
  };
  const play = () => {
    if (progressRef.current >= 1) { progressRef.current = 0; setProgress(0); }
    setRunning(true);
  };
  const exportTargets = (format) => {
    const report = makeTargetReport();
    if (format === 'json') saveDownload('artt_synthetic_target_report.json', JSON.stringify(report, null, 2) + '\n', 'application/json');
    else {
      const keys = ['plant', 'pixel_x', 'pixel_y', 'robot_x_m', 'robot_y_m', 'robot_z_m'];
      const rows = [keys.join(','), ...report.target_positions.map(r => keys.map(k => r[k]).join(','))];
      saveDownload('artt_synthetic_targets.csv', rows.join('\n') + '\n', 'text/csv');
    }
  };

  return <main className="artt-page">
    <div className="shell">
      <div className="artt-navline"><button onClick={onBack}>← Back to the case study</button><span>NS / APPLIED AI &nbsp; · &nbsp; LAB 02</span></div>
      <div className="artt-intro">
        <div><p className="artt-eyebrow">INTERACTIVE LABORATORY / PUBLIC-SAFE GEOMETRY</p><h1>From pixels<br/>to <em>robot space.</em></h1><p className="artt-lead">Select a synthetic plant root, inspect its endpoint, and explore how image coordinates are transformed into illustrative robot targets. Watch the two-dimensional path visualization, then export the generated target manifest.</p></div>
        <div className="artt-intro-stat"><span>05</span><strong>GENERATED ROOTS</strong><small>600 × 600 px synthetic plate</small><div className="artt-mini-line"/></div>
      </div>
      <div className="artt-boundary"><span className="artt-status-bullet"/><strong>DEMONSTRATION MODE</strong><p>No client images · No trained U-Net inference · No OT-2 physics simulation · No verified physical calibration</p></div>
      <div className="artt-lab-grid">
        <section className="artt-canvas-panel" aria-label="Synthetic root tip coordinate visualization">
          <div className="artt-panel-head"><div><span>01 / GEOMETRY VIEWER</span><h2>Petri dish / simulated coordinates</h2></div><div className="artt-switches"><button className={view === 'lab' ? 'is-current' : ''} onClick={() => setView('lab')}>Lab view</button><button className={view === 'geometry' ? 'is-current' : ''} onClick={() => setView('geometry')}>Geometry</button></div></div>
          <div className="artt-svg-container">
            <svg className="artt-plate-svg" viewBox="0 0 810 760" role="img" aria-label={`Synthetic plant-root plate with five roots and highlighted root ${chosen.id}`}>
              <defs><pattern id="artt-small-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M 24 0 L 0 0 0 24" fill="none" stroke="#a2bba9" strokeOpacity=".13" strokeWidth="1"/></pattern><filter id="artt-tip-glow"><feGaussianBlur stdDeviation="7"/></filter></defs>
              <rect x="0" y="0" width="810" height="760" rx="18" fill={view === 'lab' ? '#0f1e1c' : '#12211c'} />
              <rect x={VIEW_X} y={VIEW_Y} width={PLATE_PIXELS} height={PLATE_PIXELS} rx="15" fill="#18312a" stroke="#82ac92" strokeOpacity=".45" strokeWidth="2" />
              <rect x={VIEW_X} y={VIEW_Y} width={PLATE_PIXELS} height={PLATE_PIXELS} rx="15" fill="url(#artt-small-grid)" />
              {view === 'lab' && <><circle cx="377" cy="375" r="291" fill="none" stroke="#a3d1af" strokeOpacity=".16" strokeWidth="2"/><circle cx="377" cy="375" r="275" fill="none" stroke="#a3d1af" strokeOpacity=".11" strokeWidth="1"/></>}
              {roots.map((root, i) => {
                const path = root.points.map((p, j) => `${j ? 'L' : 'M'} ${p.x + VIEW_X} ${p.y + VIEW_Y}`).join(' ');
                const highlighted = i === selected;
                return <g key={root.id}>
                  <path d={path} stroke={highlighted ? '#bef5c9' : '#638b77'} strokeWidth={highlighted ? 5 : 3} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={highlighted ? 1 : .75} fill="none"/>
                  {(showAllTips || highlighted) && <g onClick={() => choose(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(i); } }} role="button" tabIndex="0" aria-label={`Select synthetic root ${root.id}`} className="artt-svg-target" style={{cursor:'pointer'}}>
                    {highlighted && <circle cx={root.tip.x + VIEW_X} cy={root.tip.y + VIEW_Y} r="22" fill="#a9f6be" opacity=".24" filter="url(#artt-tip-glow)"/>}
                    <circle cx={root.tip.x + VIEW_X} cy={root.tip.y + VIEW_Y} r={highlighted ? 13 : 9} stroke={highlighted ? '#d9ffe0' : '#e5ae8a'} strokeWidth="2" fill={highlighted ? '#aaf8c2' : '#d99671'}/>
                    <text x={root.tip.x + VIEW_X + 17} y={root.tip.y + VIEW_Y - 10} fill={highlighted ? '#e9fff0' : '#aecbb4'} fontFamily="monospace" fontSize="14">{String(root.id).padStart(2,'0')}</text>
                  </g>}
                </g>;
              })}
              {showPath && <path d={proposedPath} fill="none" stroke="#e2c38b" strokeWidth="2" strokeDasharray="8 8" strokeOpacity=".78"/>}
              <circle cx={target.x} cy={target.y} r="24" stroke="#b8f5cb" fill="none" strokeWidth="1.5" strokeDasharray="4 7"/>
              <path d={`M ${target.x-32} ${target.y} h 16 M ${target.x+16} ${target.y} h 16 M ${target.x} ${target.y-32} v 16 M ${target.x} ${target.y+16} v 16`} stroke="#b8f5cb" strokeOpacity=".75" strokeWidth="2"/>
              <g transform={`translate(${marker.x} ${marker.y})`}><circle r="20" fill="#f7ba76" fillOpacity=".08" stroke="#f7ba76" strokeOpacity=".4"/><circle r="10" fill="#f7ba76" stroke="#fff3cc" strokeWidth="2"/><path d="M 0 -23 L 0 -12" stroke="#fff3cc" strokeWidth="3" strokeLinecap="round"/></g>
              <g fill="#91ad9e" fontFamily="monospace" fontSize="12"><text x="77" y="44">0</text><text x="653" y="44">600 px →</text><text x="77" y="706">↓ 600 px</text><text x="697" y="117">SELECT</text><text x="697" y="136">A TIP</text><text x="697" y="158" fill="#b2dfbd">● {String(chosen.id).padStart(2,'0')}</text><text x="697" y="224">PATH</text><text x="697" y="244">MODEL</text><text x="697" y="265" fill="#eac48c">L-SHAPE</text><text x="697" y="305">2D VIEW</text><text x="697" y="325" fill="#c0d9c5">ONLY</text></g>
            </svg>
          </div>
          <div className="artt-legend"><span><i className="a"/> Synthetic roots</span><span><i className="b"/> Selected target</span><span><i className="c"/> Animated position</span><span><i className="d"/> Illustrative path</span></div>
          <div className="artt-canvas-controls">
            <div className="artt-buttons"><button className="artt-primary" onClick={running ? () => setRunning(false) : play}>{running ? 'Ⅱ Pause animation' : progress >= 1 ? '↻ Replay path' : '▶ Animate path'}</button><button onClick={reset}>Reset</button><button onClick={() => choose((selected+1)%roots.length)}>Next root →</button></div>
            <div className="artt-progress-wrap"><div className="artt-progress-label"><span>ILLUSTRATIVE TRAVEL</span><span>{Math.round(progress*100)}%</span></div><div className="artt-progress-track"><div style={{width:`${progress*100}%`}}/></div></div>
          </div>
        </section>
        <aside className="artt-inspector" aria-label="Coordinates and controls">
          <div className="artt-inspector-head"><span>02 / TARGET INSPECTOR</span><h2>Target {String(chosen.id).padStart(2,'0')}</h2><p>Derived from known synthetic root polylines, not a detected image region.</p></div>
          <div className="artt-inspector-block"><span className="artt-block-label">SELECT A PLANT</span><div className="artt-target-buttons">{roots.map((r,i)=><button key={r.id} className={i===selected?'selected':''} onClick={()=>choose(i)} aria-pressed={i===selected}>{String(r.id).padStart(2,'0')}</button>)}</div></div>
          <div className="artt-inspector-block"><span className="artt-block-label">IMAGE COORDINATES <i>PX</i></span><div className="artt-coord-row"><span>X<small>column</small></span><strong>{tip.x.toFixed(2)}</strong></div><div className="artt-coord-row"><span>Y<small>row</small></span><strong>{tip.y.toFixed(2)}</strong></div></div>
          <div className="artt-inspector-block"><span className="artt-block-label">ILLUSTRATIVE ROBOT TARGET <i>MM</i></span><div className="artt-coord-row"><span>X<small>from image row</small></span><strong>{(robot.x*1000).toFixed(3)}</strong></div><div className="artt-coord-row"><span>Y<small>from image column</small></span><strong>{(robot.y*1000).toFixed(3)}</strong></div><div className="artt-coord-row"><span>Z<small>hover height</small></span><strong>{(robot.z*1000).toFixed(1)}</strong></div></div>
          <div className="artt-inspector-block"><span className="artt-block-label">VIEW OPTIONS</span><label className="artt-check"><input type="checkbox" checked={showAllTips} onChange={e=>setShowAllTips(e.target.checked)}/> Show all target markers</label><label className="artt-check"><input type="checkbox" checked={showPath} onChange={e=>setShowPath(e.target.checked)}/> Show illustrative travel path</label><label className="artt-speed">Animation speed <select value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option></select></label></div>
          <div className="artt-assumption"><strong>ASSUMED TRANSFORM</strong><p>600 px → {(PLATE_SIZE_M*1000).toFixed(0)} mm plate. Robot X follows image row, robot Y follows image column, with fixed illustrative origin and 180 mm hover Z.</p></div>
        </aside>
      </div>
      <section className="artt-results">
        <div className="artt-results-head"><div><p className="artt-eyebrow">03 / GENERATED TARGET MANIFEST</p><h2>Five targets. Zero secret datasets.</h2><p>This table is calculated in your browser using the same published synthetic mapping equations.</p></div><div className="artt-export-buttons"><button onClick={()=>exportTargets('csv')}>↓ Export CSV</button><button onClick={()=>exportTargets('json')}>↓ Export JSON</button></div></div>
        <div className="artt-table-scroll"><table><thead><tr><th>Plant</th><th>Pixel X</th><th>Pixel Y</th><th>Robot X (m)</th><th>Robot Y (m)</th><th>Robot Z (m)</th></tr></thead><tbody>{roots.map((r,i)=>{const p=pixelToRobot(r.tip.x,r.tip.y);return <tr key={r.id} className={selected===i?'active':''} onClick={()=>choose(i)}><td>ROOT_{String(r.id).padStart(2,'0')}</td><td>{r.tip.x.toFixed(3)}</td><td>{r.tip.y.toFixed(3)}</td><td>{p.x.toFixed(6)}</td><td>{p.y.toFixed(6)}</td><td>{p.z.toFixed(3)}</td></tr>})}</tbody></table></div>
        <div className="artt-results-footer"><span>{roots.length} generated roots · {pathCount} polyline points</span><span>CALIBRATION VERIFIED: FALSE · ROBOT EXECUTED: FALSE</span></div>
      </section>
      <section className="artt-notes"><div><span>WHAT'S REAL</span><h3>The engineering research.</h3><p>The original project documents petri-dish detection, trained root segmentation, root-length analysis, image-to-robot integration, and simulation-based PI/RL comparisons. This browser exercise reproduces only the public-safe synthetic coordinate handoff.</p></div><div><span>WHAT'S ILLUSTRATIVE</span><h3>This interface and path animation.</h3><p>Here, the drawn roots are generated from mathematical polylines. Selecting a root uses its known endpoint. The moving marker follows an illustrative L-shaped screen path—not actual robot motion, PyBullet kinematics, or a learned controller.</p></div></section>
    </div>
  </main>;
}
