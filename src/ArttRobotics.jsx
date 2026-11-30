import React, { useState } from 'react';

// Default assets are original schematic drawings of sampled independent
// simulation logs, not frames from the course simulator or client images.
const mediaBase = `${import.meta.env.BASE_URL}artt/`;
const recordings = [
  { id: 'wide_04', name: 'SAC / Wide target', distance: '408.019 mm', error: '0.207 mm', steps: 105, file: 'wide_04', alt: 'Schematic gantry and recorded SAC pipette trajectory towards a distant target' },
  { id: 'near_19', name: 'SAC / Near target', distance: '56.884 mm', error: '0.276 mm', steps: 40, file: 'near_19', alt: 'Schematic gantry and recorded SAC pipette trajectory towards a nearby target' },
];

function RecordedMotion() {
  const [active, setActive] = useState(null);
  return <section className="artt-section" aria-labelledby="artt-recorded-title">
    <p className="artt-kicker">ROBOTICS / RECORDED MOTION</p>
    <h2 id="artt-recorded-title">From policy to pipette movement.</h2>
    <p className="artt-muted">Two successful episodes selected from the frozen SAC holdout. These custom schematic GIFs use sampled recorded XYZ positions and distance errors, not the original PyBullet textures or camera frames. Playback is slowed for visibility; it does not represent simulation time.</p>
    <div className="artt-recordings">
      {recordings.map(r => <article key={r.id} className="artt-panel artt-recording">
        <header><span className="artt-kicker">SAC / {r.id.toUpperCase()}</span><h3>{r.name}</h3></header>
        <div className="artt-recording-media">
          <img width="860" height="490" loading="lazy" src={`${mediaBase}${r.file}.${active === r.id ? 'gif' : 'png'}`} alt={r.alt} />
        </div>
        <div className="artt-recording-bottom">
          <dl><div><dt>Start distance</dt><dd>{r.distance}</dd></div><div><dt>Final error</dt><dd>{r.error}</dd></div><div><dt>Steps</dt><dd>{r.steps}</dd></div></dl>
          <button type="button" className={active === r.id ? '' : 'primary'} aria-pressed={active === r.id} onClick={() => setActive(current => current === r.id ? null : r.id)}>{active === r.id ? 'Stop replay' : 'Play replay'}</button>
        </div>
        <p className="artt-muted artt-recording-note">Recorded successful example, not an estimate of overall controller performance.</p>
      </article>)}
    </div>
    <p className="artt-muted">The classical PI controller is evaluated below. Original simulator footage is not bundled because redistribution rights for the course simulator's visual assets are not established.</p>
  </section>;
}

function ControllerResults() {
  return <section className="artt-section" aria-labelledby="artt-controller-title">
    <p className="artt-kicker">ROBOTICS / SELECTED ACHIEVEMENTS</p>
    <h2 id="artt-controller-title">Two paths to precise positioning.</h2>
    <p className="artt-muted">Classical closed-loop control and learned continuous control were developed and evaluated independently. Results below come from different experiments, not from a common test set.</p>
    <div className="artt-controller-grid">
      <article className="artt-panel artt-controller-card">
        <p className="artt-kicker">01 / CLASSICAL CONTROL</p><h3>PI controller</h3>
        <strong className="artt-hero-metric">100<span>%</span></strong><p className="artt-metric-caption">20/20 targets within 1 mm in each of three recorded seeded tests.</p>
        <div className="artt-controller-metrics"><div><small>Mean settling time</small><strong>0.236 s</strong><span>Initial 20-target simulation</span></div><div><small>Mean final error</small><strong>0.179 mm</strong><span>Separate 13-target benchmark</span></div></div>
        <p className="artt-muted">Independent axis feedback, tuned proportional and integral gains, output limits and anti-windup. Derivative gain was zero in the selected configuration.</p>
        <details><summary>Experiment notes</summary><p>Seed summaries 101, 202 and 303 each report 20/20 targets under 1 mm. Their mean simulated settling times were 0.250 s, 0.243 s and 0.236 s. The initial test summary reports mean final error 0.000025127 mm; such near-zero simulator values reflect the numerical environment and stopping protocol, not hardware precision. Seed 303 duplicates the initial summary, so it is not counted twice.</p></details>
      </article>
      <article className="artt-panel artt-controller-card">
        <p className="artt-kicker">02 / LEARNED CONTROL</p><h3>SAC reinforcement learning</h3>
        <strong className="artt-hero-metric">67.21<span> µm</span></strong><p className="artt-metric-caption">Best individual final error (wide_24, 158.505 mm initial distance), not mean accuracy.</p>
        <div className="artt-controller-metrics"><div><small>Settled on holdout</small><strong>87/100</strong><span>Frozen 100-case evaluation</span></div><div><small>Mean final error</small><strong>0.641 mm</strong><span>All 100 holdout cases</span></div></div>
        <p className="artt-muted">Soft Actor-Critic, continuous actions, reward design, imitation fine-tuning and deterministic evaluation. Zero episodes were flagged unsafe in this specific holdout; that does not establish safety in deployment.</p>
        <details><summary>Experiment notes</summary><p>87/100 cases finished below 1 mm and settled. The best individual final error was 0.067210 mm; the full holdout mean was 0.64112572 mm. The two replayed cases are selected successes, not the best case or a representative sample.</p></details>
      </article>
    </div>
    <p className="artt-muted">All figures are historical simulator results. Real-world camera registration, liquid deposition and robot accuracy have not been independently established.</p>
  </section>;
}

export default function ArttRobotics() { return <><ControllerResults/><RecordedMotion/></>; }
