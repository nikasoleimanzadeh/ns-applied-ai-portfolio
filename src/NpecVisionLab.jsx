import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createExampleResponse, createPlate, PLATE_LAYOUTS } from './npecVisionDemo.js';
import './npecVisionLab.css';

const VIEWS = [
  { id: 'input', label: 'Input' },
  { id: 'mask', label: 'Mask' },
  { id: 'overlay', label: 'Overlay' },
];

const STEPS = [
  { id: 'build', label: 'Build' },
  { id: 'deploy', label: 'Deploy' },
  { id: 'monitor', label: 'Monitor' },
];

const PROJECT_REPO = 'https://github.com/nikasoleimanzadeh/NPEC_Vision_MLandDeployment';
const PROJECT_FLOW = [
  {
    id: 'input', label: 'Upload a plate', tool: 'Streamlit',
    detail: 'The original interface collects a plate scan and sends it to the prediction service. It renders the returned segmentation and root measurements for the user.',
    path: 'frontend/app.py',
  },
  {
    id: 'api', label: 'Serve the request', tool: 'FastAPI',
    detail: 'The API loads the model on startup. A prediction request runs the image through the model pipeline and returns a PNG mask, length estimates, the foreground score, and the crop coordinates.',
    path: 'src/npec_vision/api/app.py',
  },
  {
    id: 'model', label: 'Segment the roots', tool: 'U-Net',
    detail: 'The inference code crops the plate, runs the model on overlapping 256 × 256 tiles, and averages overlapping probabilities before applying the threshold.',
    path: 'src/npec_vision/inference/predict.py',
  },
  {
    id: 'output', label: 'Measure the mask', tool: 'Post-processing',
    detail: 'Connected components are filtered and skeletonized. The service counts skeleton pixels to estimate root length. The plate lab below illustrates a separate measurement using known generated centerlines.',
    path: 'src/npec_vision/postprocessing/root_analysis.py',
  },
];

function SourceLink({ path, children }) {
  const href = path ? `${PROJECT_REPO}/blob/main/${path}` : PROJECT_REPO;
  return <a className="npec-source-link" href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

function ProjectWorkflow() {
  const [selected, setSelected] = useState(PROJECT_FLOW[0].id);
  const stage = PROJECT_FLOW.find(({ id }) => id === selected);

  return (
    <section className="npec-workflow" aria-labelledby="npec-workflow-heading">
      <div className="npec-section-heading">
        <h2 id="npec-workflow-heading">How the original system works</h2>
        <p>Choose a step to see what the project does and open the code that implements it.</p>
      </div>
      <div className="npec-card npec-workflow-card">
        <ol className="npec-flow" aria-label="Serving pipeline">
          {PROJECT_FLOW.map(({ id, label, tool }) => (
            <li key={id}>
              <button type="button" aria-pressed={selected === id} onClick={() => setSelected(id)}>
                <span>{tool}</span>
                <strong>{label}</strong>
              </button>
            </li>
          ))}
        </ol>
        <div className="npec-workflow-detail" aria-live="polite">
          <div>
            <h3>{stage.label}</h3>
            <p>{stage.detail}</p>
          </div>
          <SourceLink path={stage.path}>View {stage.tool} source</SourceLink>
        </div>
        <div className="npec-training">
          <p><strong>Training and registration.</strong> The team’s Azure ML pipeline prepares image and mask data, trains the U-Net, evaluates it, and can register the model after evaluation.</p>
          <SourceLink path="scripts/azure_ml/pipeline.py">View training pipeline</SourceLink>
        </div>
      </div>
    </section>
  );
}

function Choices({ label, items, selected, onSelect }) {
  return (
    <div className="npec-choices" role="group" aria-label={label}>
      {items.map(({ id, label: name }) => (
        <button key={id} type="button" aria-pressed={selected === id} onClick={() => onSelect(id)}>
          {name}
        </button>
      ))}
    </div>
  );
}

function strokePath(context, points, color, width) {
  const [[x, y], ...rest] = points;
  context.beginPath();
  context.moveTo(x, y);
  for (const [nextX, nextY] of rest) context.lineTo(nextX, nextY);
  context.strokeStyle = color;
  context.lineWidth = width;
  context.stroke();
}

function paintInput(context, { size, seed, roots }) {
  context.fillStyle = '#22282a';
  context.fillRect(0, 0, size, size);

  const agar = context.createLinearGradient(36, 20, size - 36, size);
  agar.addColorStop(0, '#d6d5ca');
  agar.addColorStop(0.52, '#bcbbb4');
  agar.addColorStop(1, '#9a9d94');
  context.save();
  context.beginPath();
  if (typeof context.roundRect === 'function') {
    context.roundRect(25, 25, size - 50, size - 50, 54);
  } else {
    context.rect(25, 25, size - 50, size - 50);
  }
  context.clip();
  context.fillStyle = agar;
  context.fillRect(0, 0, size, size);

  let state = seed;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  for (let i = 0; i < 4400; i++) {
    context.fillStyle = i % 2 ? '#f5f4e818' : '#2b2e2a13';
    context.fillRect(random() * size, random() * size, 1 + random() * 2, 1 + random() * 2);
  }
  context.restore();

  for (const { primary } of roots) {
    const [x, y] = primary[0];
    strokePath(context, [[x, y], [x, y - 14]], '#353b32', 4);
    context.fillStyle = '#42473b';
    context.beginPath();
    context.ellipse(x - 11, y - 17, 15, 6, 0.35, 0, Math.PI * 2);
    context.ellipse(x + 13, y - 19, 16, 6, -0.33, 0, Math.PI * 2);
    context.fill();
  }
}

function PlateCanvas({ plate, view, selected }) {
  const canvas = useRef(null);

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    context.lineCap = 'round';
    context.lineJoin = 'round';

    if (view === 'mask') {
      context.fillStyle = '#090e12';
      context.fillRect(0, 0, plate.size, plate.size);
    } else {
      paintInput(context, plate);
    }

    for (const root of plate.roots) {
      const active = root.id === selected;
      const color = view === 'input' ? '#40453b' : view === 'mask' ? '#eff8f3' : '#106c55';
      for (const lateral of root.laterals) strokePath(context, lateral, color, 1.6);
      strokePath(context, root.primary, color, 3.5);
      if (view === 'overlay' && active) {
        strokePath(context, root.primary, '#143c30', 9);
        strokePath(context, root.primary, '#bdffd0', 5);
      }
    }
  }, [plate, selected, view]);

  const description = {
    input: `Generated plate with ${plate.roots.length} seedlings.`,
    mask: `Synthetic reference mask with ${plate.roots.length} root systems.`,
    overlay: `Reference mask over the generated plate. Root ${selected}'s primary centerline is highlighted.`,
  }[view];

  return <canvas ref={canvas} width={plate.size} height={plate.size} role="img" aria-label={description}>{description}</canvas>;
}

function PlateInspector() {
  const [layoutIndex, setLayoutIndex] = useState(0);
  const [view, setView] = useState('overlay');
  const [selected, setSelected] = useState(1);
  const layout = PLATE_LAYOUTS[layoutIndex];
  const plate = useMemo(() => createPlate(layout), [layout]);

  function changeLayout(event) {
    setLayoutIndex(Number(event.target.value));
    setSelected(1);
  }

  return (
    <section aria-labelledby="npec-inspect-heading">
      <div className="npec-section-heading">
        <h2 id="npec-inspect-heading" tabIndex={-1}>Inspect a synthetic plate</h2>
        <p>Switch views or select a root to highlight the primary path used for its measurement.</p>
      </div>
      <p className="npec-scope"><strong>Interactive plate workflow.</strong> The browser generates the plates, reference masks, and measurements from procedural geometry.</p>
      <div className="npec-inspector">
        <figure className="npec-card npec-figure">
          <div className="npec-toolbar">
            <label htmlFor="npec-plate">
              Plate
              <select id="npec-plate" value={layoutIndex} onChange={changeLayout}>
                {PLATE_LAYOUTS.map(({ id, name }, i) => <option value={i} key={id}>{name}</option>)}
              </select>
            </label>
            <Choices label="Plate view" items={VIEWS} selected={view} onSelect={setView} />
          </div>
          <div className="npec-canvas"><PlateCanvas plate={plate} view={view} selected={selected} /></div>
          <figcaption>{layout.description}</figcaption>
        </figure>

        <section className="npec-card npec-readout" aria-labelledby="npec-measure-heading">
          <h3 id="npec-measure-heading">Primary-root lengths</h3>
          <p>Each length follows the generated centerline from stem to tip in pixel units.</p>
          <div className="npec-roots" role="group" aria-label="Root to highlight">
            {plate.roots.map(({ id, lengthPx }) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === selected}
                onClick={() => { setSelected(id); setView('overlay'); }}
              >
                <span>Root {id}</span>
                <strong>{lengthPx.toFixed(1)} <small>px</small></strong>
              </button>
            ))}
          </div>
          <details className="npec-response">
            <summary>Example API response</summary>
            <p>This shortened example uses the lengths and mask dimensions for the selected synthetic plate.</p>
            <pre tabIndex={0}>{JSON.stringify(createExampleResponse(plate), null, 2)}</pre>
          </details>
        </section>
      </div>
    </section>
  );
}

function ReleaseWalkthrough() {
  const [step, setStep] = useState('build');
  const [smokeTest, setSmokeTest] = useState('pass');
  const moved = smokeTest === 'pass';

  return (
    <section className="npec-release" aria-labelledby="npec-release-heading">
      <div className="npec-section-heading">
        <h2 id="npec-release-heading">From build to monitoring</h2>
        <p>Follow how the team packaged the service, checked a release, and measured inference.</p>
      </div>
      <div className="npec-card npec-release-card">
        <Choices label="Release stage" items={STEPS} selected={step} onSelect={setStep} />
        {step === 'build' && (
          <div className="npec-stage">
            <h3>Package the API and interface</h3>
            <p>GitHub Actions runs Ruff and pytest with coverage reporting. The delivery workflow builds separate API and frontend Docker images for GitHub Container Registry.</p>
            <dl className="npec-facts">
              <div><dt>FastAPI container</dt><dd>Loads the checkpoint and exposes health, prediction, and metrics routes.</dd></div>
              <div><dt>Streamlit container</dt><dd>Calls the API and displays the segmentation result.</dd></div>
            </dl>
            <SourceLink path="deployment/reference/cd.yml">View the archived delivery workflow</SourceLink>
          </div>
        )}
        {step === 'deploy' && (
          <div className="npec-stage">
            <h3>Check the standby deployment</h3>
            <p>In the Azure ML workflow, the release job sends a sample scoring request to the standby slot before routing traffic to it.</p>
            <Choices label="Illustrated smoke test outcome" items={[{ id: 'pass', label: 'Check passes' }, { id: 'fail', label: 'Check fails' }]} selected={smokeTest} onSelect={setSmokeTest} />
            <div className="npec-traffic" aria-label="Traffic after the illustrated check">
              <div data-serving={!moved}><span>Previously active slot</span><strong>{moved ? '0%' : '100%'}</strong><small>of endpoint traffic</small></div>
              <div data-serving={moved}><span>Candidate slot</span><strong>{moved ? '100%' : '0%'}</strong><small>of endpoint traffic</small></div>
            </div>
            <div className="npec-deploy-result" role="status" data-outcome={smokeTest}>
              <strong>{smokeTest === 'pass' ? 'Route traffic to standby' : 'Keep traffic on the active slot'}</strong>
              <p>{smokeTest === 'pass' ? 'The response includes the required confidence field, so the workflow advances to traffic switching.' : 'The smoke-test step fails, so the traffic-switching step is skipped.'}</p>
            </div>
            <p className="npec-secondary">Release workflow illustration. The project archive also contains a separate Azure Container Apps deployment record.</p>
            <SourceLink path="deployment/reference/cd.yml">View the traffic-switching workflow</SourceLink>
          </div>
        )}
        {step === 'monitor' && (
          <div className="npec-stage">
            <h3>Read the inference histogram</h3>
            <p>Prometheus groups the time spent in the inference block by model version and outcome. The archived checkpoint was exercised once on CPU through the original API.</p>
            <dl className="npec-evidence-measures">
              <div><dt>Successful requests observed</dt><dd>1</dd></div>
              <div><dt>Measured inference time</dt><dd>31.082 s</dd></div>
              <div><dt>Model label in this run</dt><dd><code>archive-checkpoint</code></dd></div>
            </dl>
            <details className="npec-response">
              <summary>Inspect the Prometheus observation</summary>
              <pre tabIndex={0}>{'inference_duration_seconds_count{model_version="archive-checkpoint",status="success"} 1\ninference_duration_seconds_sum{model_version="archive-checkpoint",status="success"} 31.082'}</pre>
            </details>
            <p className="npec-secondary">Recorded local CPU verification of the original application; the procedural plate inspector illustrates the workflow separately.</p>
            <SourceLink path="src/npec_vision/api/metrics.py">View the metric implementation</SourceLink>
          </div>
        )}
      </div>
    </section>
  );
}

function VerifiedProjectEvidence() {
  return (
    <section className="npec-release" aria-labelledby="npec-evidence-heading">
      <div className="npec-section-heading">
        <h2 id="npec-evidence-heading">Project evidence</h2>
        <p>What the archived project and the local verification establish.</p>
      </div>
      <div className="npec-evidence-grid">
        <article className="npec-card npec-evidence-item">
          <h3>Archived mask reproduced</h3>
          <p>One local CPU check reproduced the archived scoring mask pixel for pixel. The FastAPI route and the Azure ML scoring script also returned matching lengths and scores when run locally.</p>
        </article>
        <article className="npec-card npec-evidence-item">
          <h3>Two packaged services</h3>
          <p>The archived build records cover separate Streamlit and FastAPI images. The project also records a historical Azure Container Apps deployment and includes a separate Azure ML release workflow.</p>
        </article>
      </div>
      <SourceLink path="docs/ARCHITECTURE.md">Read the project architecture and deployment notes</SourceLink>
    </section>
  );
}

export default function NpecVisionLab() {
  useEffect(() => {
    document.title = 'NPEC Vision Lab | NS Applied AI';
    return () => { document.title = 'NS Applied AI | Nika Soleimanzadeh'; };
  }, []);

  function focusInspector() {
    const heading = document.getElementById('npec-inspect-heading');
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView();
  }

  return (
    <main className="npec-lab">
      <div className="shell">
        <a className="npec-back" href="#/projects/mlops">Back to case study</a>
        <header className="npec-intro">
          <p className="npec-kicker">NPEC Vision</p>
          <h1>Plant-root segmentation <em>and deployment.</em></h1>
          <p>Follow how a plate scan becomes a root mask and measurements, then explore how the BUas team packaged and monitored the inference service.</p>
          <div className="npec-hero-actions">
            <button type="button" className="btn btn-primary" onClick={focusInspector}>
              Inspect a plate
            </button>
            <SourceLink>View the original project</SourceLink>
          </div>
        </header>
        <ProjectWorkflow />
        <PlateInspector />
        <ReleaseWalkthrough />
        <VerifiedProjectEvidence />
      </div>
    </main>
  );
}
