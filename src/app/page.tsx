"use client";

import dynamic from "next/dynamic";

const Astrocyte3D = dynamic(
  () => import("@/components/features/astrocyte/Astrocyte3D"),
  { ssr: false }
);

const StarryCursor = dynamic(
  () => import("@/components/features/starrycursor/StarryCursor"),
  { ssr: false }
);

function TacLogo({ height = 46, variant = "dark" }: { height?: number; variant?: "dark" | "light" }) {
  const textFill = variant === "light" ? "#ffffff" : "#1b144f";
  const mainFill = variant === "light" ? "#ffffff" : "#1b144f";
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 188.7 107.19" height={height} style={{ display: "block" }}>
      <path fill={mainFill} d="M49.02,12.02h-14.87v48.88c.07,1.16.09,2.87-.26,4.91-.34,2.03-.53,3.06-1.36,3.74-.76.62-1.39.42-4.91.39-3.86-.04-4.56.19-5.4-.51-.82-.69-1.02-1.66-1.38-3.4-.44-2.11-.39-3.91-.28-5.14V12.02H5.69c-.48.06-3.84.41-5.19-1.54C-.01,9.74,0,8.65,0,6.48c.01-2.27.02-3.41.57-4.19C1.94.38,5.2.72,5.69.78h43.33c.33-.05,3.73-.49,5.26,1.56.74,1,.74,2.17.72,4.14-.01,1.93-.02,3.05-.74,4.01-1.52,2.03-4.88,1.59-5.23,1.54Z" />
      <path fill={mainFill} d="M188.49,47.89c.65,1.97-.23,3.74-1.58,6.95-1.06,2.49-2.72,4.94-4.98,7.34-2.26,2.4-5.16,4.35-8.68,5.85-3.52,1.5-7.62,2.25-12.3,2.25-3.55,0-6.78-.34-9.69-1.01-2.91-.67-5.55-1.72-7.92-3.14-2.37-1.42-4.55-3.3-6.54-5.62-1.78-2.11-3.29-4.48-4.54-7.09-1.25-2.62-2.2-5.41-2.82-8.38-.63-2.97-.94-6.12-.94-9.46,0-5.42.79-10.27,2.36-14.55,1.58-4.28,3.83-7.95,6.77-10.99,2.94-3.04,6.38-5.36,10.33-6.95,3.95-1.59,8.15-2.39,12.62-2.39,5.45,0,10.3,1.09,14.55,3.26,4.25,2.17,7.51,4.86,9.78,8.05,2.16,3.05,4.39,5.98,3.4,9.06-1.22,3.8-6.69,6.12-9.57,4.68-1.19-.59-1.36-1.35-2.91-4.27-1.78-3.34-3.86-5.83-6.27-7.48-2.4-1.65-5.36-2.48-8.88-2.48-5.6,0-10.06,2.13-13.38,6.38-3.32,4.25-4.98,10.3-4.98,18.13,0,5.23.73,9.59,2.2,13.06,1.47,3.47,3.55,6.07,6.24,7.78,2.69,1.71,5.84,2.57,9.45,2.57,3.92,0,7.23-.97,9.94-2.91s4.75-4.8,6.13-8.56c.99-2.7,1.02-3.61,2.16-4.34,2.74-1.76,8.79.41,10.05,4.25Z" />
      <circle fill="#e4d0b8" cx="90.78" cy="34.48" r="34.26" />
      <path fill="none" stroke="#f68c28" strokeMiterlimit={10} strokeWidth={7} d="M84.75,3.53c7.77-.81,15.3,15.54,20.59,27.01,6.66,14.44,9.89,28.19,8.15,28.93-1.47.62-4.35-8.87-14.67-15.89-3.4-2.31-10.46-7.12-17.93-5.7-11.15,2.11-15.55,16.64-17.61,15.71-2.07-.94,2.5-15.71,8.24-29.15,5.82-13.63,8.82-20.45,13.22-20.9Z" />
      <text fill={textFill} fontFamily="ArialMT,Arial" fontSize="30.42" transform="translate(16.35 97.31) scale(1.02 1)">
        <tspan x="0" y="0">therapeutics</tspan>
      </text>
    </svg>
  );
}

function ScienceDiagram() {
  return (
    <svg viewBox="0 0 400 360" style={{ width: "100%", height: 320 }}>
      <defs>
        <radialGradient id="ng" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#3A1A08" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#111" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={200} cy={180} rx={175} ry={155} fill="url(#ng)" />
      {[
        [200, 180, 78, 78, 0.28], [200, 180, 322, 88, 0.24],
        [200, 180, 362, 200, 0.28], [200, 180, 302, 302, 0.24],
        [200, 180, 98, 302, 0.2], [200, 180, 38, 218, 0.2],
        [200, 180, 182, 48, 0.28],
      ].map(([x1, y1, x2, y2, op], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#E8813A" strokeWidth={1} opacity={op} />
      ))}
      {[
        { cx: 78, cy: 78, r: 7, ir: 3, c: "#E8813A" },
        { cx: 322, cy: 88, r: 6, ir: 2.5, c: "#E8813A" },
        { cx: 362, cy: 200, r: 8, ir: 3.5, c: "#F5A94A" },
        { cx: 302, cy: 302, r: 6, ir: 2.5, c: "#E8813A" },
        { cx: 98, cy: 302, r: 7, ir: 3, c: "#E8813A" },
        { cx: 38, cy: 218, r: 5, ir: 2, c: "#E8813A" },
        { cx: 182, cy: 48, r: 6, ir: 2.5, c: "#F5A94A" },
      ].map((n, i) => (
        <g key={i}>
          <circle cx={n.cx} cy={n.cy} r={n.r} fill="none" stroke={n.c} strokeWidth={1.5} opacity={0.55} />
          <circle cx={n.cx} cy={n.cy} r={n.ir} fill={n.c} opacity={0.65} />
        </g>
      ))}
      <circle cx={200} cy={180} r={65} fill="none" stroke="#E8813A" strokeWidth={0.8} opacity={0.3} />
      <circle cx={200} cy={180} r={38} fill="#3A1A08" opacity={0.75} />
      <circle cx={200} cy={180} r={38} fill="none" stroke="#F5A94A" strokeWidth={1.5} opacity={0.65} />
      <circle cx={200} cy={180} r={20} fill="#5A2A10" opacity={0.8} />
      <circle cx={200} cy={180} r={7} fill="#F5A94A" opacity={0.88} />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      {/* F002: Starry cursor trail */}
      <StarryCursor />

      {/* Navigation */}
      <nav>
        <div style={{ display: "flex", alignItems: "center" }}>
          <TacLogo height={46} variant="light" />
        </div>
        <ul className="nav-links">
          <li><a href="#science">Science</a></li>
          <li><a href="#pipeline">Pipeline</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#publications">Publications</a></li>
          <li><a href="#investors" className="nav-cta">Investors</a></li>
        </ul>
      </nav>

      {/* Hero Section with F001: 3D Astrocyte */}
      <section id="about" className="hero">
        <div className="hero-bg" />
        <div className="astrocyte-3d-wrap">
          <Astrocyte3D />
        </div>
        <div className="hero-content">
          <p className="eyebrow">Pioneering Astrocyte Biology</p>
          <h1 className="hero-title">
            Where cells<br />become<br /><em>medicines</em>
          </h1>
          <p className="hero-sub">
            TAC Therapeutics harnesses the untapped potential of astrocytes — the
            brain&apos;s most abundant cells — to develop transformative therapies
            for neurological disease.
          </p>
          <div className="btns">
            <a href="#science" className="btn-g">Our Science</a>
            <a href="#pipeline" className="btn-p">View Pipeline →</a>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <div id="publications" className="stats">
        <div className="stat"><div className="stat-n">3+</div><div className="stat-l">Programs in Development</div></div>
        <div className="stat"><div className="stat-n">12</div><div className="stat-l">Peer-Reviewed Publications</div></div>
        <div className="stat"><div className="stat-n">2025</div><div className="stat-l">Founded</div></div>
      </div>

      {/* Science Section */}
      <section id="science" className="science">
        <div>
          <p className="sec-lbl">Our Approach</p>
          <h2 className="sec-title">The astrocyte as<br />therapeutic target</h2>
          <p className="sec-body">
            Astrocytes are the unsung architects of the central nervous system.
            For decades overshadowed by neurons, they now govern synaptic
            transmission, neuroinflammation, and metabolic homeostasis — making
            them central to conditions from ALS to glioblastoma.<br /><br />
            Our TAC platform enables precise modulation of astrocyte states,
            unlocking therapeutic opportunities that conventional approaches
            have missed.
          </p>
          <div className="tags">
            <span className="tag">Astrogliosis</span>
            <span className="tag">Neuroinflammation</span>
            <span className="tag">ALS</span>
            <span className="tag">Glioblastoma</span>
            <span className="tag">Alzheimer&apos;s Disease</span>
          </div>
        </div>
        <ScienceDiagram />
      </section>

      {/* Pipeline Section */}
      <section id="pipeline" className="pipeline">
        <div className="pipe-hdr">
          <div>
            <p className="sec-lbl">Clinical Pipeline</p>
            <h2 className="pipe-title">Programs in Development</h2>
          </div>
          <button className="btn-g">Full Pipeline →</button>
        </div>
        <div className="pipe-grid">
          <div className="pcard on">
            <p className="cphase">Phase I/II</p>
            <h3 className="cname">TAC-001</h3>
            <p className="cind">Amyotrophic Lateral Sclerosis (ALS)<br />Astrocyte reactive state modulator</p>
            <div className="pbar"><div className="pfill" style={{ width: "55%" }} /></div>
            <div className="plbls"><span className="cur">Preclinical</span><span className="cur">Phase I</span><span>Phase II</span><span>Phase III</span></div>
          </div>
          <div className="pcard">
            <p className="cphase">Preclinical</p>
            <h3 className="cname">TAC-002</h3>
            <p className="cind">Glioblastoma Multiforme<br />Astrocyte–tumor crosstalk inhibitor</p>
            <div className="pbar"><div className="pfill" style={{ width: "28%" }} /></div>
            <div className="plbls"><span className="cur">Preclinical</span><span>Phase I</span><span>Phase II</span><span>Phase III</span></div>
          </div>
          <div className="pcard">
            <p className="cphase">Discovery</p>
            <h3 className="cname">TAC-003</h3>
            <p className="cind">Alzheimer&apos;s Disease<br />Astrocytic lipid homeostasis program</p>
            <div className="pbar"><div className="pfill" style={{ width: "12%" }} /></div>
            <div className="plbls"><span className="cur">Discovery</span><span>Preclinical</span><span>Phase I</span><span>Phase II</span></div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="investors">
        <div className="fbrand">
          <TacLogo height={40} variant="light" />
          <p>Targeting the brain&apos;s most abundant cell to build transformative medicines for patients with serious neurological disease.</p>
        </div>
        <div className="fcol"><h4>Company</h4><a href="#">About Us</a><a href="#">Leadership</a><a href="#">Careers</a><a href="#">News</a></div>
        <div className="fcol"><h4>Research</h4><a href="#">Platform</a><a href="#">Pipeline</a><a href="#">Publications</a><a href="#">Collaborations</a></div>
        <div className="fcol"><h4>Investors</h4><a href="#">Overview</a><a href="#">Financials</a><a href="#">Governance</a><a href="#">Contact IR</a></div>
      </footer>
      <div className="fbot">
        <p>© 2026 TAC Therapeutics. All rights reserved.</p>
        <p>Privacy Policy · Terms of Use</p>
      </div>
    </>
  );
}
