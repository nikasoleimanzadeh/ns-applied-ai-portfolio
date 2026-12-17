import React, { useEffect, useMemo, useState } from 'react';
import { filters, profile, projects, primaryProjects, pipelineProjects } from './projects.js';
import RootTipLab from './RootTipLab.jsx';
import SentinelFlowLab from './SentinelFlowLab.jsx';
import XPassLab from './XPassLab.jsx';
import NpecVisionLab from './NpecVisionLab.jsx';
import PersianEmotionLab from './PersianEmotionLab.jsx';
import MarbetArt from './marbet/MarbetArt.jsx';
import { XPASS_AVAILABLE } from './xpassRelease.js';

const MarbetLab = React.lazy(() => import('./marbet/MarbetLab.jsx'));

const githubIcon = (
  <path d="M9 19c-4 1-4-2-6-2m12 4v-3.2c0-1 .2-1.4.7-1.8-2.3-.3-4.7-1.1-4.7-5.1 0-1.1.4-2 1-2.8-.1-.3-.5-1.5.1-3.1 0 0 .8-.3 2.9 1.5A10 10 0 0 1 17 6c.8 0 1.6.1 2.3.3 2.1-1.8 2.9-1.5 2.9-1.5.6 1.6.2 2.8.1 3.1.6.8 1 1.7 1 2.8 0 4-2.4 4.8-4.8 5.1.6.5.8 1.2.8 2.3V21" />
);
const iconPaths = {
  arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
  arrowUp: <><path d="M7 17 17 7"/><path d="M8 7h9v9"/></>,
  back: <><path d="m12 19-7-7 7-7"/><path d="M5 12h14"/></>,
  check: <><path d="m5 12 4 4L19 6"/></>,
  link: <><path d="M10 13a5 5 0 0 0 7.1 0l3-3a5 5 0 1 0-7.1-7.1l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7"/></>,
  github: githubIcon,
  terminal: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3"/><path d="M13 16h4"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/></>,
  scan: <><path d="M4 9V5a2 2 0 0 1 2-2h4M14 3h4a2 2 0 0 1 2 2v4M20 15v4a2 2 0 0 1-2 2h-4M10 21H6a2 2 0 0 1-2-2v-4"/><path d="M5 12h14"/></>,
  shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></>,
  cpu: <><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/></>,
  chart: <><path d="M3 3v18h18"/><path d="m7 16 4-4 4 2 5-7"/></>,
  flask: <><path d="M9 3h6m-5 0v7l-5.8 8.4A2 2 0 0 0 5.9 21h12.2a2 2 0 0 0 1.7-2.6L14 10V3"/><path d="M8 16h8"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  spark: <><path d="m12 3 1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8L12 3Z"/><path d="m19 17 .7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7L19 17Z"/></>,
  braces: <><path d="M8 4H6a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-2"/></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
  x: <><path d="M5 5 19 19M19 5 5 19"/></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></>,
};
function Icon({ name, size = 20, strokeWidth = 1.7, className = '' }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name] || iconPaths.spark}</svg>;
}
const go = (path) => { window.location.hash = path; };
const getRoute = () => window.location.hash.slice(1) || '/';
function useRoute() {
  const [route, setRoute] = useState(getRoute);
  useEffect(() => {
    const onHashChange = () => { setRoute(getRoute()); window.scrollTo({ top: 0, behavior: 'auto' }); };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  return route;
}
function Brand({ onClick }) {
  return <button className="brand" type="button" onClick={onClick} aria-label="NS Applied AI, return home">
    <span className="brand-monogram">N<span>S</span><i>.</i></span>
    <span className="brand-words"><strong>NS APPLIED AI</strong><small>ENGINEERING / PORTFOLIO</small></span>
  </button>;
}
function Header({ route }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setMenuOpen(false), [route]);
  const active = (prefix) => prefix === '/' ? route === '/' : route.startsWith(prefix) || (prefix === '/projects' && route === '/labs/marbet');
  const jump = (path) => { go(path); setMenuOpen(false); if (getRoute() === path) window.scrollTo({ top: 0, behavior: 'smooth' }); };
  return <header className="site-header">
    <div className="shell nav-shell">
      <Brand onClick={() => jump('/')} />
      <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        <button className={active('/') ? 'nav-active' : ''} onClick={() => jump('/')}>Home</button>
        <button className={active('/projects') ? 'nav-active' : ''} onClick={() => jump('/projects')}>Projects</button>
        <button className={active('/about') ? 'nav-active' : ''} onClick={() => jump('/about')}>About</button>
        <button className={active('/contact') ? 'nav-active' : ''} onClick={() => jump('/contact')}>Contact</button>
      </nav>
      <div className="nav-actions">
        <a className="nav-github" href={profile.github} target="_blank" rel="noopener noreferrer"><Icon name="github" size={18}/><span>GitHub</span><Icon name="arrowUp" size={15}/></a>
        <button className="mobile-toggle" onClick={() => setMenuOpen((v) => !v)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}><Icon name={menuOpen ? 'x' : 'menu'}/></button>
      </div>
    </div>
  </header>;
}
function SectionLabel({ n, children }) {
  return <div className="section-label"><span>{n}</span><span className="slash">/</span>{children}</div>;
}
function Status({ kind, children }) {
  return <span className={`status status-${kind}`}><span className="status-dot"/>{children}</span>;
}
function ProjectGraphic({ type, compact = false }) {
  const title = {
    scanner: 'VISION / INFERENCE', roots: 'CV / ROBOTICS', security: 'SECURITY / SIGNAL',
    voyage: 'NLP / GENERATION', chat: 'NLP / INTERFACE', deploy: 'DEPLOY / OBSERVE', gis: 'GEO / SYSTEMS',
    data: 'DATA / EXPLORATION', markets: 'DATA / TIME SERIES',
  }[type] || 'ENGINEERING / PROJECT';
  return <div className={`project-art art-${type} ${compact ? 'project-art-compact' : ''}`} aria-hidden="true">
    <span className="art-label">{title}</span>
    {type === 'scanner' && <div className="scanner-frame"><div className="scanner-object ob-1"/><div className="scanner-object ob-2"/><div className="scanner-object ob-3"/><span className="scanner-corner a"/><span className="scanner-corner b"/><span className="scanner-corner c"/><span className="scanner-corner d"/><div className="scan-beam"/></div>}
    {type === 'roots' && <svg className="roots-svg" viewBox="0 0 480 250"><defs><linearGradient id="root-gradient" x1="0" x2="1"><stop stopColor="#aeb6ff"/><stop offset="1" stopColor="#baf3ca"/></linearGradient></defs><path d="M240 17v57 M240 74c-50 22-72 52-71 97M240 74c24 17 26 36 36 78M240 74c-14 55 9 99 4 151M169 143c-31 9-51 31-58 70M276 151c37 18 56 37 62 77M241 155c-22 14-37 26-39 64M240 193c31 10 42 23 50 48" stroke="url(#root-gradient)" strokeWidth="3" fill="none" strokeLinecap="round"/><circle cx="240" cy="17" r="7" fill="#baf3ca"/><circle cx="169" cy="171" r="5" fill="#c2a7ff"/><circle cx="276" cy="152" r="5" fill="#c2a7ff"/><circle cx="241" cy="225" r="5" fill="#c2a7ff"/><path d="M232 38c-24-13-32-27-38-38M248 38c25-13 33-27 39-38" stroke="#baf3ca" strokeWidth="3" fill="none"/><circle cx="240" cy="17" r="18" stroke="#baf3ca" strokeWidth="1" fill="none" strokeDasharray="2 6"/></svg>}
    {type === 'security' && <div className="security-radar"><span className="radar-ring r1"/><span className="radar-ring r2"/><span className="radar-ring r3"/><span className="radar-arm"/><span className="radar-point p1"/><span className="radar-point p2"/><span className="radar-point p3"/></div>}
    {type === 'voyage' && <MarbetArt />}
    {type === 'chat' && <div className="chat-art"><span className="chat-pill one"/><span className="chat-pill two"/><span className="chat-pill three"/><span className="chat-caret">_</span></div>}
    {type === 'deploy' && <div className="deploy-art"><span className="deploy-node one">API</span><span className="deploy-line"/><span className="deploy-node two">MODEL</span><span className="deploy-line"/><span className="deploy-node three">METRICS</span></div>}
    {type === 'gis' && <div className="gis-art"><span className="gis-route"/><span className="gis-pin one"/><span className="gis-pin two"/><span className="gis-pin three"/></div>}
    {['data', 'markets'].includes(type) && <div className={`graph-art ${type === 'markets' ? 'market-bars' : ''}`}>{[35,53,43,80,63,74,45,87,69,98,71,90].map((v,i)=><span key={i} style={{'--barheight':`${v}%`}}/>)}</div>}
    <span className="art-corner-label">NS / LAB</span>
  </div>;
}
function ProjectCard({ project, index = 0, compact = false }) {
  return <article className={`project-card ${compact ? 'project-card-small' : ''}`} style={{'--delay':`${index*60}ms`}}>
    <button onClick={() => go(`/projects/${project.id}`)} className="project-graphic-button" aria-label={`Read ${project.name} case study`}>
      <ProjectGraphic type={project.visual} compact={compact}/>
      <span className="card-graphic-arrow"><Icon name="arrowUp" size={18}/></span>
    </button>
    <div className="project-card-content">
      <div className="project-meta"><span>{project.index} / {project.category.toUpperCase()}</span><Status kind={project.statusKind}>{project.status}</Status></div>
      <div className="project-heading-row"><h3>{project.name}</h3><button className="project-title-arrow" onClick={() => go(`/projects/${project.id}`)} aria-label={`View ${project.name}`}><Icon name="arrowUp" size={20}/></button></div>
      <p>{project.short}</p>
      <div className="tag-list">{project.tags.slice(0,3).map(tag=><span key={tag}>{tag}</span>)}</div>
    </div>
  </article>;
}
function ButtonLink({ href, children, secondary = false, icon='arrowUp', external = false, className = '' }) {
  return <a className={`btn ${secondary ? 'btn-outline' : 'btn-primary'} ${className}`} href={href} target={external ? '_blank':undefined} rel={external ? 'noopener noreferrer':undefined}>{children}<Icon name={icon} size={17}/></a>;
}
function Hero() {
  return <section className="hero" id="top"><div className="shell hero-grid">
    <div className="hero-copy">
      <div className="hero-eyebrow"><span className="line-pulse"/> INDEPENDENT ENGINEERING PORTFOLIO <span className="eyebrow-year">/ 2026</span></div>
      <h1>From data<br/>to decisions.<br/><em>From models<br/>to systems.</em></h1>
      <p className="hero-description">Applied AI, computer vision, data science, cybersecurity and software engineering — built, tested and documented by <strong>Nika Soleimanzadeh.</strong></p>
      <div className="hero-buttons"><ButtonLink href="#/projects" icon="arrow">Explore selected work</ButtonLink><ButtonLink href={profile.github} secondary external icon="github">View GitHub</ButtonLink></div>
      <div className="hero-bottom-note"><span className="tiny-rule"/> RESEARCH → ENGINEERING → DEPLOYMENT</div>
    </div>
    <div className="hero-visual">
      <div className="hero-visual-glow"/>
      <div className="system-window">
        <div className="system-toolbar"><div className="toolbar-lights"><i/><i/><i/></div><span>NS / SYSTEMS OVERVIEW</span><Icon name="terminal" size={15}/></div>
        <div className="system-grid">
          <div className="system-graph">
            <div className="grid-bg"/>
            <svg viewBox="0 0 400 265" className="network-svg" role="img" aria-label="Abstract illustration of connected system components">
              <path d="M200 132 100 68M200 132 300 70M200 132 97 207M200 132 306 202M100 68 300 70M97 207 306 202" stroke="#3d6759" strokeWidth="1.5" strokeDasharray="4 7" fill="none"/>
              <path d="M200 132 100 68M200 132 306 202" stroke="#a7f7bf" strokeWidth="1.5" fill="none"/>
              {[[100,68],[300,70],[97,207],[306,202]].map(([x,y],i)=><g key={i}><rect x={x-35} y={y-20} width="70" height="40" rx="8" fill="#122a28" stroke="#376354"/><circle cx={x-18} cy={y} r="4" fill={i===2?'#b7abff':'#a7f7bf'}/><path d={`M${x-8} ${y}h27`} stroke="#799889" strokeWidth="2"/></g>)}
              <rect x="147" y="95" width="106" height="74" rx="13" fill="#1c3430" stroke="#b3edc2" strokeWidth="1.8"/>
              <rect x="164" y="115" width="72" height="38" rx="6" fill="#284b3e"/>
              <path d="M172 141 186 128l11 8 16-14 14 8" stroke="#c7ffd2" strokeWidth="2" fill="none"/>
              <circle cx="200" cy="132" r="70" stroke="#608775" strokeWidth="1" strokeDasharray="3 8" fill="none"/>
            </svg>
            <span className="system-tag st-top">CV / ML</span><span className="system-tag st-left">RESEARCH</span><span className="system-tag st-right">DELIVERY</span>
          </div>
          <div className="system-status-row"><span><i className="online-dot"/> ENGINEERING WORKSPACE</span><span>PORTFOLIO v1.0</span></div>
        </div>
        <div className="system-metrics">
          <div><span className="metric-label">MODEL EVALUATION</span><strong>94<span>%</span></strong><small>XPass hold-out test accuracy*</small></div>
          <div className="metrics-divider"/>
          <div><span className="metric-label">AREAS OF FOCUS</span><strong>05<span>+</span></strong><small>AI / data / security / systems</small></div>
        </div>
        <div className="system-disclaimer">*Research classifier. Not an operational security system.</div>
      </div>
      <div className="float-note"><Icon name="spark" size={17}/><span>REAL PROJECTS.<br/>REAL ENGINEERING.</span></div>
    </div>
  </div></section>;
}
function IntroStrip() {
  return <div className="intro-strip"><div className="shell intro-strip-inner"><span>AREAS OF PRACTICE</span><div><i/> MACHINE LEARNING</div><div><i/> COMPUTER VISION</div><div><i/> DATA SCIENCE</div><div><i/> SECURITY</div><div><i/> SOFTWARE</div></div></div>;
}
function WorkSection({ full = false }) {
  const [active, setActive] = useState('All work');
  const relevant = useMemo(() => (full ? projects : primaryProjects).filter(project => active === 'All work' || project.tags.includes(active) || project.category === active), [active, full]);
  return <section className="section work-section" id="work"><div className="shell">
    <SectionLabel n="01">{full ? 'ALL WORK' : 'SELECTED WORK'}</SectionLabel>
    <div className="section-head"><div><h2>{full ? 'The project library' : 'Proof over promises.'}</h2><p>{full ? 'Technical work, prototypes and in-progress projects — clearly marked by release status.' : 'Real implementations, real experiments and candid engineering trade-offs.'}</p></div>{!full && <button className="text-link section-more" onClick={() => go('/projects')}>All projects <Icon name="arrowUp" size={17}/></button>}</div>
    <div className="filters" role="group" aria-label="Filter projects">{filters.map(filter=><button key={filter} className={`filter-chip ${active===filter?'selected':''}`} onClick={() => setActive(filter)} aria-pressed={active===filter}>{filter}</button>)}</div>
    <div className="projects-grid">{relevant.map((project,idx)=><ProjectCard project={project} key={project.id} index={idx} compact={!project.featured}/>)}</div>
    {relevant.length === 0 && <div className="empty-state">No projects in this filter yet. More case studies are coming.</div>}
    {!full && <div className="pipeline-wrap"><div className="pipeline-head"><div><span className="pipeline-dot"/><strong>ON THE WORKBENCH</strong></div><span>{pipelineProjects.length} more case studies</span></div><div className="pipeline-grid">{pipelineProjects.map(p=><button key={p.id} className="pipeline-item" onClick={() => go(`/projects/${p.id}`)}><span>{p.index}</span><strong>{p.name}</strong><Icon name="arrowUp" size={17}/></button>)}</div></div>}
  </div></section>;
}
function ApproachSection() {
  const items=[{n:'01',icon:'flask',title:'Research with a question',text:'Frame the problem, investigate the data and state the constraints before reaching for a model.'},{n:'02',icon:'cpu',title:'Engineer an actual system',text:'Turn experiments into pipelines, usable interfaces, repeatable scripts and testable applications.'},{n:'03',icon:'chart',title:'Measure what matters',text:'Show evaluation results, error cases and limitations — not just a polished success screenshot.'}];
  return <section className="section philosophy-section"><div className="shell"><SectionLabel n="02">PROCESS</SectionLabel><div className="section-head"><div><h2>Beyond the notebook.</h2><p>Interested in the full distance between an idea and something people can actually use.</p></div></div><div className="principles-grid">{items.map(item=><div className="principle" key={item.n}><div className="principle-top"><span>{item.n}</span><Icon name={item.icon} size={26}/></div><h3>{item.title}</h3><p>{item.text}</p></div>)}</div></div></section>;
}
function SkillsSection() {
  const groups=[{n:'01',title:'Intelligence',skills:['Machine learning','Computer vision','Deep learning','Explainability','Reinforcement learning']},{n:'02',title:'Engineering',skills:['Python','APIs','Docker','Streamlit','Git & CI/CD','Model serving']},{n:'03',title:'Data & security',skills:['Data analysis','Evaluation & metrics','Geospatial systems','Network-flow analytics','Security-aware design']}];
  return <section className="section skills-section"><div className="shell skills-layout"><div className="skills-intro"><SectionLabel n="03">CAPABILITIES</SectionLabel><h2>Curiosity,<br/><em>with tools.</em></h2><p>A growing toolkit spanning research, software and production-oriented workflows. Specific experience is demonstrated in the linked case studies.</p></div><div className="skill-groups">{groups.map(group=><div className="skill-group" key={group.n}><div className="skill-group-title"><span>{group.n}</span><h3>{group.title}</h3></div><div className="skill-bubbles">{group.skills.map(skill=><span key={skill}>{skill}</span>)}</div></div>)}</div></div></section>;
}
function ContactBanner({ isContact = false }) {
  return <section className={`contact-section ${isContact?'contact-page-cta':''}`}><div className="shell contact-inner"><div className="contact-orb"/><SectionLabel n={isContact?'04':'04'}>CONNECT</SectionLabel><div className="contact-row"><div><h2>Let's make<br/><em>something useful.</em></h2><p>Explore the repositories, review the engineering decisions, or get in touch through my professional channels.</p></div><div className="contact-buttons"><ButtonLink href={profile.github} external icon="arrowUp">Explore my GitHub</ButtonLink>{profile.contactEmail && <ButtonLink href={`mailto:${profile.contactEmail}`} secondary icon="mail">Email me</ButtonLink>}{profile.linkedin && <ButtonLink href={profile.linkedin} secondary external>LinkedIn</ButtonLink>}</div></div><span className="contact-fine">NS APPLIED AI / OPEN ENGINEERING PORTFOLIO</span></div></section>;
}
function Home() { return <><Hero/><IntroStrip/><WorkSection/><ApproachSection/><SkillsSection/><ContactBanner/></>; }
function ProjectLibrary() {return <><section className="page-hero"><div className="shell"><SectionLabel n="01">PROJECT ARCHIVE</SectionLabel><h1>Selected work<span className="accent-mark">.</span></h1><p>From image classification and robotics to security analytics and software delivery. Each project shows its current stage — no invented live demos.</p></div></section><WorkSection full/></>;}
function Detail({ project }) {
  useEffect(() => { document.title = `${project.name} | NS Applied AI`; return () => { document.title = 'NS Applied AI | Nika Soleimanzadeh'; }; }, [project]);
  return <main className="detail-page"><div className="shell">
    <button className="back-link" onClick={() => go('/projects')}><Icon name="back" size={18}/> All projects</button>
    <div className="detail-heading"><div><SectionLabel n={project.index}>{project.category.toUpperCase()}</SectionLabel><h1>{project.name}<span className="accent-mark">.</span></h1><p>{project.tagline}</p><div className="detail-status"><Status kind={project.statusKind}>{project.status}</Status><span>ENGINEERING CASE STUDY</span></div></div><div className="detail-links">{project.labPath && <button className="btn btn-primary" onClick={() => go(project.labPath)}>{project.labLabel || (project.id === 'persian-emotion' ? 'Explore NLP lab' : 'Explore synthetic lab')}</button>}{project.id === 'root-tip' && <button className="btn btn-primary" onClick={() => go('/labs/root-tip')}>Explore synthetic lab <Icon name="arrow" size={17}/></button>}{project.id === 'sentinelflow' && <button className="btn btn-primary" onClick={() => go('/labs/sentinelflow')}>Test here <Icon name="arrow" size={17}/></button>}{project.id === 'xpass-ai' && XPASS_AVAILABLE && <button className="btn btn-primary" onClick={() => go('/labs/xpass-ai')}>Test here <Icon name="arrow" size={17}/></button>}{project.demoUrl && <ButtonLink href={project.demoUrl} external icon="arrowUp">Launch tested demo</ButtonLink>}{project.publicRepo && project.repoUrl && <ButtonLink href={project.repoUrl} external secondary icon="github">View source code</ButtonLink>}{!project.demoUrl && !project.labPath && project.id !== 'sentinelflow' && !(project.id === 'xpass-ai' && XPASS_AVAILABLE) && <span className="no-demo"><Icon name="clock" size={17}/>{project.id === 'root-tip' ? 'Trained-model browser demo not published' : 'Live demo not published yet'}</span>}</div></div>
    <div className="detail-cover"><ProjectGraphic type={project.visual}/></div>
    <div className="detail-body"><aside className="detail-aside"><span className="detail-minihead">AT A GLANCE</span><div><label>Discipline</label><strong>{project.category}</strong></div><div><label>Current stage</label><strong>{project.status}</strong></div><div><label>Technologies</label><div className="detail-skills">{project.stack.map(t=><span key={t}>{t}</span>)}</div></div></aside>
    <div className="detail-story"><div className="detail-block"><SectionLabel n="A">OVERVIEW</SectionLabel><h2>What it is.</h2><p>{project.summary}</p></div><div className="detail-block"><SectionLabel n="B">THE QUESTION</SectionLabel><h2>Why build it?</h2><p>{project.problem}</p></div>
    {project.approach.length>0 && <div className="detail-block"><SectionLabel n="C">METHOD</SectionLabel><h2>How it works.</h2><div className="approach-list">{project.approach.map((step,i)=><div key={i}><span>0{i+1}</span><div><h3>{step.title}</h3><p>{step.body}</p></div></div>)}</div></div>}
    {project.results.length>0 && <div className="detail-block"><SectionLabel n="D">EVIDENCE</SectionLabel><h2>Selected results.</h2><div className="result-list">{project.results.map(result=><div key={result.label}><strong>{result.value}</strong><span>{result.label}<small>{result.detail}</small></span></div>)}</div></div>}
    <div className="detail-block limitations"><SectionLabel n="E">BOUNDARIES</SectionLabel><h2>What this does <em>not</em> prove.</h2><ul>{project.notes.map((note,i)=><li key={i}>{note}</li>)}</ul></div>
    <div className="detail-next"><span>NEXT CASE STUDY</span><button onClick={()=>{const i=projects.findIndex(p=>p.id===project.id);go(`/projects/${projects[(i+1)%projects.length].id}`)}}>{projects[(projects.findIndex(p=>p.id===project.id)+1)%projects.length].name}<Icon name="arrowUp" size={20}/></button></div>
    </div></div>
  </div></main>;
}
function AboutPage() {return <main className="general-page"><div className="shell narrow-page"><SectionLabel n="02">ABOUT THE ENGINEER</SectionLabel><h1>Engineering across<br/><em>disciplines.</em></h1><div className="about-columns"><div className="about-monogram">NS<span>.</span></div><div><p className="about-lead">I'm Nika Soleimanzadeh. I work at the intersection of applied AI, data science and software engineering, with an interest in turning research into useful systems.</p><p>This website is a growing collection of my technical work: computer vision models, robotic simulation, cybersecurity experiments, data analysis and deployment-focused engineering.</p><p>I care about the decisions behind a system as much as the final interface: preprocessing, evaluation, reproducibility, honest limitations and what happens after a model leaves the notebook.</p><p>Some projects are complete research prototypes; others are still actively being developed. Each case study labels its status and evidence rather than making deployment claims before testing.</p><div className="about-actions"><ButtonLink href="#/projects" icon="arrow">Browse projects</ButtonLink><ButtonLink href={profile.github} secondary external icon="github">GitHub</ButtonLink></div></div></div></div></main>}
function ContactPage(){return <main className="general-page"><div className="shell narrow-page"><SectionLabel n="04">CONTACT</SectionLabel><h1>Find me in<br/><em>the work.</em></h1><p className="about-lead">My public repositories are the best place to explore code, architecture and experiments. More contact options can be added once I choose which details to make public.</p><div className="contact-link-card"><Icon name="github" size={30}/><div><strong>GitHub / nikasoleimanzadeh</strong><p>Public source code and ongoing engineering work</p></div><a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="Open GitHub profile"><Icon name="arrowUp"/></a></div>{profile.contactEmail && <div className="contact-link-card"><Icon name="mail" size={30}/><div><strong>{profile.contactEmail}</strong><p>Direct professional contact</p></div><a href={`mailto:${profile.contactEmail}`} aria-label="Email"><Icon name="arrowUp"/></a></div>}</div></main>}
function MissingPage(){return <main className="general-page"><div className="shell narrow-page"><SectionLabel n="404">NOT FOUND</SectionLabel><h1>Wrong turn<span className="accent-mark">.</span></h1><p className="about-lead">This page doesn't exist. The projects are still here.</p><ButtonLink href="#/projects" icon="arrow">Return to projects</ButtonLink></div></main>}
function Footer(){return <footer className="footer"><div className="shell footer-top"><div><strong>NS APPLIED AI<span>.</span></strong><p>Applied intelligence. Measured outcomes.<br/>Engineering in progress.</p></div><div className="footer-nav"><button onClick={()=>go('/projects')}>Projects</button><button onClick={()=>go('/about')}>About</button><button onClick={()=>go('/contact')}>Contact</button><a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub <Icon name="arrowUp" size={14}/></a></div></div><div className="shell footer-bottom"><span>© {new Date().getFullYear()} {profile.owner}</span><span>DESIGNED & BUILT FOR NSAPPLIEDAI.COM</span><button onClick={()=>{go('/');window.scrollTo({top:0,behavior:'smooth'});}}>BACK TO TOP ↑</button></div></footer>}
export default function App(){const route=useRoute(); useEffect(()=>{if(!route.startsWith('/projects/') && route!=='/labs/npec-vision' && route!=='/labs/marbet')document.title='NS Applied AI | Nika Soleimanzadeh';},[route]);let page;if(route==='/')page=<Home/>;else if(route==='/projects')page=<ProjectLibrary/>;else if(route==='/labs/marbet')page=<React.Suspense fallback={<p className="shell" role="status">Opening the Marbet lab…</p>}><MarbetLab onBack={() => go('/projects/marbet')}/></React.Suspense>;else if(route==='/labs/npec-vision')page=<NpecVisionLab/>;else if(route==='/labs/persian-emotion')page=<PersianEmotionLab onBack={() => go('/projects/persian-emotion')}/>;else if(route==='/labs/root-tip')page=<RootTipLab onBack={() => go('/projects/root-tip')}/>;else if(route==='/labs/sentinelflow')page=<SentinelFlowLab onBack={() => go('/projects/sentinelflow')}/>;else if(route==='/labs/xpass-ai' && XPASS_AVAILABLE)page=<XPassLab onBack={() => go('/projects/xpass-ai')}/>;else if(route.startsWith('/projects/')){const id=route.split('/')[2];const p=projects.find(item=>item.id===id);page=p?<Detail key={id} project={p}/>:<MissingPage/>;}else if(route==='/about')page=<AboutPage/>;else if(route==='/contact')page=<ContactPage/>;else page=<MissingPage/>;return <><a className="skip-link" href="#main">Skip to content</a><Header route={route}/><div id="main" tabIndex="-1">{page}</div><Footer/></>}
