
import React from "react";
import "./styles.css";
import BriefTool from "./BriefTool.jsx";

const teamMembers = [
  "Priyansi Sahoo",
  "Kumar Piyush",
  "Nikita",
  "Priyanshu Kumar Singh"
  
];

export default function App() {
  return (
    <>
      {/* NAVBAR */}
      <header className="nav">
        <div className="wrap nav-inner">
          <a className="logo" href="#top" aria-label="BriefReady home">
            <span className="logo-frame">
              <img
                src="/briefready-logo.png"
                alt="BriefReady emblem"
                className="logo-image"
              />
            </span>
            <span className="logo-name">
              Brief<span>Ready</span>
            </span>
          </a>

          <nav className="main-nav" aria-label="Main navigation">
            <a href="#top" className="nav-link active">Home</a>
            <a href="#tool" className="nav-link">Analyzer</a>
            <a href="#about" className="nav-link">About</a>
            <a href="#how" className="nav-link">Features</a>
          </nav>

          <a className="nav-cta" href="#tool">
            Get Started <span>→</span>
          </a>
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-content">
              <div className="kicker">
                <span>✦</span> AI-POWERED PROJECT ANALYZER
              </div>

              <h1>
                Turn Client Requests
                into <em>Clear Project Briefs</em>
              </h1>

              <p className="hero-description">
                Transform unclear client messages into organized
                project plans. Identify missing details, prepare
                professional briefs and ask the right questions
                before starting.
              </p>

              <div className="actions">
                <a className="btn btn-dark" href="#tool">
                  Start Analyzing <span>→</span>
                </a>

                <a className="btn btn-ghost" href="#how">
                  ◉ See How It Works
                </a>
              </div>

              <div className="hero-features">
                <div className="feature">
                  <span className="feature-icon">ϟ</span>
                  <div>
                    <strong>Save Time</strong>
                    <small>Get organized in seconds</small>
                  </div>
                </div>

                <div className="feature">
                  <span className="feature-icon">◎</span>
                  <div>
                    <strong>Be Accurate</strong>
                    <small>Know what's confirmed</small>
                  </div>
                </div>

                <div className="feature">
                  <span className="feature-icon">↗</span>
                  <div>
                    <strong>Work Better</strong>
                    <small>Ask the right questions</small>
                  </div>
                </div>
              </div>
            </div>

            {/* DASHBOARD PREVIEW */}
            <div className="hero-visual">
              <div className="visual-circle" />

              <div className="analysis-preview">
                <div className="preview-heading">
                  <span className="success-icon">✓</span>
                  <strong>Project Analysis Complete</strong>
                </div>

                <div className="preview-stats">
                  <div className="stat confirmed">
                    <strong>✓ 5</strong>
                    <span>Confirmed</span>
                  </div>
                  <div className="stat unclear">
                    <strong>? 2</strong>
                    <span>Unclear</span>
                  </div>
                  <div className="stat missing">
                    <strong>! 1</strong>
                    <span>Missing</span>
                  </div>
                </div>

                <div className="preview-checklist">
                  <h3>☷ Deliverables Checklist</h3>
                  <div><span>✓</span> Website Design</div>
                  <div><span>✓</span> Contact Form</div>
                  <div><span>□</span> Product Gallery</div>
                  <div><span>□</span> Admin Panel</div>
                </div>
              </div>

              <div className="preview-note">
                ✦ Ready for your next project
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES STRIP */}
        <section className="band" aria-label="BriefReady features">
          <div className="wrap band-grid">
            <div className="band-item">
              <span className="band-icon">✓</span>
              <div className="n">03</div>
              <div className="l">Clear status labels</div>
            </div>

            <div className="band-item">
              <span className="band-icon">◎</span>
              <div className="n">06</div>
              <div className="l">Detail areas checked</div>
            </div>

            <div className="band-item">
              <span className="band-icon">✦</span>
              <div className="n">AI</div>
              <div className="l">Assisted analysis</div>
            </div>

            <div className="band-item">
              <span className="band-icon">↗</span>
              <div className="n">100%</div>
              <div className="l">Review before sending</div>
            </div>
          </div>
        </section>

        {/* ANALYZER */}
        <section className="block analyzer-section" id="tool">
          <div className="wrap">
            <div className="head">
              <span className="kicker">YOUR PROJECT STARTS HERE</span>
              <h2>
                Turn your request into a
                <em> clear brief.</em>
              </h2>
              <p>
                Discover what is confirmed, unclear or missing
                from your client's project message.
              </p>
            </div>

            <div className="tool">
              <BriefTool />
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="block how-section" id="how">
          <div className="wrap">
            <div className="head">
              <span className="kicker">SIMPLE WORKFLOW</span>
              <h2>How BriefReady works</h2>
              <p>
                Three simple steps from a messy message
                to a clear project plan.
              </p>
            </div>

            <div className="steps">
              <div className="step">
                <div className="dot">01</div>
                <h3>Paste</h3>
                <p>Add your client's original project request.</p>
              </div>

              <div className="step">
                <div className="dot">02</div>
                <h3>Review</h3>
                <p>
                  Identify confirmed, unclear and missing details.
                </p>
              </div>

              <div className="step">
                <div className="dot">03</div>
                <h3>Prepare</h3>
                <p>
                  Generate a brief, checklist and client questions.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer" id="about">
        <div className="wrap">
          <div className="footer-main">
            <div className="footer-intro">
              <span className="footer-kicker">
                BUILT FOR FREELANCERS AND SMALL TEAMS
              </span>

              <h2>
                Clarify first.
                <em> Build better.</em>
              </h2>

              <p>
                Fewer wrong assumptions, less rework and
                better client communication.
              </p>

              <a href="#tool" className="btn btn-copper footer-cta">
                Start Analyzing →
              </a>
            </div>

            <div className="footer-contact">
              <h3>Get in touch</h3>
              <p>
                Have a question or feedback about BriefReady?
                We'd love to hear from you.
              </p>

              <a
                className="contact-email"
                href="mailto:hello@yourdomain.com"
              >
                ✉ hello@yourdomain.com
              </a>

              <a
                className="contact-link"
                href="mailto:hello@yourdomain.com?subject=BriefReady%20Enquiry"
              >
                Contact us →
              </a>
            </div>

            {/* TEAM */}
            <div className="footer-team">
              <h3>Meet the Team</h3>
              <p className="team-description">
                The people behind BriefReady.
              </p>

              <ul>
                {teamMembers.map((member) => (
                  <li key={member}>{member}</li>
                ))}
              </ul>
            </div>

            
          </div>

          {/* FOOTER BOTTOM */}
          <div className="footer-bottom">
            <a
              href="#top"
              className="footer-logo"
              aria-label="BriefReady home"
            >
              <span className="footer-logo-frame">
                <img
                  src="/briefready-logo.png"
                  alt="BriefReady emblem"
                  className="footer-logo-image"
                />
              </span>

              <span className="footer-brand-name">
                Brief<span>Ready</span>
              </span>
            </a>

            <p>© 2026 BriefReady. All rights reserved.</p>
            <span>Turn unclear requests into clear plans.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
