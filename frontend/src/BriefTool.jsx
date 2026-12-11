
import { useEffect, useRef, useState } from "react";

import {
  buildBrief,
  buildChecklist,
  buildQuestions,
} from "./briefBuilder.js";

const API = (import.meta.env.VITE_API_URL || "") + "/api/analyze";

const EXAMPLE = "Build a modern website quickly";

const EXAMPLE_2 =
  "Hi, we need a 5-page website for our bakery with a contact form and a gallery, by 20 January 2027. We will provide the photos. Budget is $800. Keep it simple and clean.";


// ORIGINAL REQUEST WITH HIGHLIGHTED PHRASES

function Original({ text, points, selected, onSelect }) {
  const marks = points
    .filter(
      (p) =>
        Number.isInteger(p.start) &&
        Number.isInteger(p.end) &&
        p.start >= 0 &&
        p.end > p.start &&
        p.end <= text.length
    )
    .sort((a, b) => a.start - b.start);

  const parts = [];
  let pos = 0;

  for (const p of marks) {
    if (p.start < pos) continue;

    if (p.start > pos) {
      parts.push(
        <span key={"text-" + pos}>
          {text.slice(pos, p.start)}
        </span>
      );
    }

    parts.push(
      <mark
        key={p.id}
        className={`hl ${p.status.toLowerCase()} ${
          selected === p.id ? "active" : ""
        }`}
        onClick={() => onSelect(p.id)}
        title={`View ${p.status} finding`}
      >
        {text.slice(p.start, p.end)}
      </mark>
    );

    pos = p.end;
  }

  if (pos < text.length) {
    parts.push(
      <span key="end">
        {text.slice(pos)}
      </span>
    );
  }

  return <p className="original">{parts}</p>;
}


// IMPROVED REVIEW POINT CARD

function Point({ p, selected, onSelect }) {
  const statusConfig = {
    Confirmed: {
      className: "ok",
      icon: "✓",
      label: "Confirmed",
    },
    Unclear: {
      className: "un",
      icon: "?",
      label: "Needs clarification",
    },
    Missing: {
      className: "miss",
      icon: "!",
      label: "Missing information",
    },
  };

  const status = statusConfig[p.status] || statusConfig.Missing;

  return (
    <li
      className={`pt ${status.className} ${
        selected === p.id ? "active" : ""
      }`}
      onClick={() => onSelect(p.id)}
      tabIndex={0}
      role="button"
      aria-pressed={selected === p.id}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(p.id);
        }
      }}
    >
      <span className="ic" aria-hidden="true">
        {status.icon}
      </span>

      <div className="pt-content">

        <div className="pt-top">
          <strong className="pt-category">
            {p.categoryLabel}
          </strong>

          <span className={`status-badge ${status.className}`}>
            {status.label}
          </span>
        </div>

        <p className="pt-description">
          {p.text}
        </p>

        {p.quote && (
          <div className="pt-quote">
            <span className="quote-label">CLIENT'S WORDS</span>
            <q>{p.quote}</q>
          </div>
        )}

        {p.note && (
          <p className="pt-note">
            <span aria-hidden="true">ⓘ</span> {p.note}
          </p>
        )}

        {selected === p.id && (
          <div className="pt-selected">
            ✓ Selected finding
          </div>
        )}

      </div>
    </li>
  );
}


// EDITABLE DOCUMENT COMPONENT

function Editable({ title, value, onChange, rows = 10, number }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);

      setTimeout(() => setCopied(false), 1500);
    } catch {
      alert("Copy failed. Please select and copy the text manually.");
    }
  };

  return (
    <section className="card editable-card">

      <div className="editable-heading">

        <div className="editable-title">
          <span className="section-number">
            {number}
          </span>

          <div>
            <h2>{title}</h2>

            <span className="editable-subtitle">
              Edit this content before sharing.
            </span>
          </div>
        </div>

        <button
          className="copy-btn"
          onClick={copy}
          type="button"
        >
          {copied ? "✓ Copied" : "Copy"}
        </button>

      </div>

      <textarea
        className="editable-area"
        aria-label={title}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />

    </section>
  );
}


// MAIN BRIEFREADY COMPONENT

export default function BriefTool() {
  const [input, setInput] = useState("");
  const [analysedText, setAnalysedText] = useState("");

  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("All");

  const [brief, setBrief] = useState("");
  const [checklist, setChecklist] = useState("");
  const [questions, setQuestions] = useState("");

  const resultRef = useRef(null);


  // ANALYSE CLIENT REQUEST

  async function analyse() {
    setError("");

    if (!input.trim()) {
      setError("Please paste a project request first.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: input.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.error || "Something went wrong. Please try again."
        );
      }

      if (!Array.isArray(data.points) || !Array.isArray(data.questions)) {
        throw new Error("The server returned an invalid analysis result.");
      }

      setResult(data);
      setAnalysedText(input.trim());

      setSelected(null);
      setFilter("All");

      setBrief(buildBrief(data.points));
      setChecklist(buildChecklist(data.points));
      setQuestions(buildQuestions(data.questions));

    } catch (e) {
      setError(
        e.message === "Failed to fetch"
          ? "Cannot reach the server. Is the backend running?"
          : e.message
      );
    } finally {
      setLoading(false);
    }
  }


  // SCROLL TO RESULTS

  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [result]);


  // STATUS COUNTS

  const counts = result
    ? ["Confirmed", "Unclear", "Missing"].map((status) => [
        status,
        result.points.filter((p) => p.status === status).length,
      ])
    : [];


  // FILTER REVIEW POINTS

  const shown = result
    ? result.points.filter(
        (p) => filter === "All" || p.status === filter
      )
    : [];


  // SELECT FINDING FROM ORIGINAL REQUEST

  function selectPoint(id) {
    setSelected(id);
  }


  return (
    <div className="brief-tool">

      {/* INPUT SECTION */}

      <section className="card input-card">

        <div className="tool-heading">
          <div>
            <span className="tool-eyebrow">
              START YOUR ANALYSIS
            </span>

            <h2>Project request</h2>

            <p>
              Paste your client's message and let BriefReady
              organize the details.
            </p>
          </div>

          <span className="tool-icon">✳</span>
        </div>


        <textarea
          id="req"
          className="request-area"
          rows={7}
          maxLength={5000}
          placeholder="Paste the client's project request here..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />


        <div className="input-meta">
          <span>
            Remove personal or confidential information before submitting.
          </span>

          <span>{input.length}/5000</span>
        </div>


        <div className="input-actions">

          <button
            className="primary analyse-btn"
            onClick={analyse}
            disabled={loading}
            type="button"
          >
            {loading
              ? "Analysing your request..."
              : "✳ Analyse request"}
          </button>


          <div className="example-actions">

            <button
              type="button"
              onClick={() => setInput(EXAMPLE)}
            >
              Example 1
            </button>

            <button
              type="button"
              onClick={() => setInput(EXAMPLE_2)}
            >
              Example 2
            </button>

          </div>
        </div>


        <p className="privacy-note">
          <span>ⓘ</span> Your text is not stored. In AI mode it is sent
          to an AI provider. Review all generated results before using them.
        </p>


        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}

      </section>


      {/* ANALYSIS RESULTS */}

      {result && (

        <div
          className="analysis-results"
          ref={resultRef}
        >

          {/* RESULTS INTRO */}

          <div className="results-intro">

            <div>
              <span className="tool-eyebrow">
                ANALYSIS COMPLETE
              </span>

              <h2>Your project overview</h2>

              <p>
                Review the findings, then prepare a clearer client brief.
              </p>
            </div>

            <span className="complete-label">
              ✓ Analysis ready
            </span>

          </div>


          {/* STATUS SUMMARY */}

          <div className="status-summary">

            <button
              type="button"
              className={`summary-item all ${
                filter === "All" ? "selected" : ""
              }`}
              onClick={() => setFilter("All")}
            >
              <span className="summary-count">
                {result.points.length}
              </span>
              <span className="summary-label">
                Total findings
              </span>
            </button>

            {counts.map(([status, count]) => (

              <button
                key={status}
                type="button"
                className={`summary-item ${status.toLowerCase()} ${
                  filter === status ? "selected" : ""
                }`}
                onClick={() =>
                  setFilter(filter === status ? "All" : status)
                }
              >
                <span className="summary-count">
                  {count}
                </span>

                <span className="summary-label">
                  {status}
                </span>

              </button>

            ))}

          </div>


          {/* NOTICE */}

          {result.notice && (
            <p className="notice">
              {result.notice}

              {result.rejectedPoints > 0 &&
                ` ${result.rejectedPoints} unsupported point(s) were removed.`}
            </p>
          )}


          {/* ORIGINAL REQUEST AND REVIEW */}

          <div className="two analysis-grid">

            {/* ORIGINAL REQUEST */}

            <section className="card original-card">

              <div className="panel-heading">

                <div>
                  <span className="panel-eyebrow">
                    SOURCE TEXT
                  </span>

                  <h2>Original request</h2>
                </div>

                <span className="panel-symbol">01</span>

              </div>


              <Original
                text={analysedText}
                points={result.points}
                selected={selected}
                onSelect={selectPoint}
              />


              <div className="legend">
                <span>
                  <i className="legend-ok" />
                  Confirmed
                </span>

                <span>
                  <i className="legend-un" />
                  Unclear
                </span>

                <span>
                  <i className="legend-miss" />
                  Missing
                </span>
              </div>


              <p className="hint">
                Select a highlighted phrase to find its matching review point.
              </p>

            </section>


            {/* IMPROVED REVIEW POINTS */}

            <section className="card review-card">

              <div className="panel-heading">

                <div>
                  <span className="panel-eyebrow">
                    DETAILED FINDINGS
                  </span>

                  <h2>Review points</h2>

                  <p className="review-subtitle">
                    Check each detail before preparing your brief.
                  </p>
                </div>

                <span className="panel-symbol">02</span>

              </div>


              {/* FILTER BUTTONS */}

              <div className="filters">

                {["All", ...counts.map(([s]) => s)].map((s) => (

                  <button
                    key={s}
                    type="button"
                    className={filter === s ? "on" : ""}
                    onClick={() => setFilter(s)}
                  >
                    {s}

                    {s !== "All" &&
                      ` (${counts.find(([n]) => n === s)[1]})`}
                  </button>

                ))}

              </div>


              {/* REVIEW LIST */}

              <ul className="points">

                {shown.map((p) => (

                  <Point
                    key={p.id}
                    p={p}
                    selected={selected}
                    onSelect={selectPoint}
                  />

                ))}

                {shown.length === 0 && (
                  <li className="empty-points">
                    <span>✓</span>
                    No points in this category.
                  </li>
                )}

              </ul>

            </section>

          </div>


          {/* EDITABLE DOCUMENTS */}

          <div className="outputs-heading">

            <span className="tool-eyebrow">
              READY TO USE
            </span>

            <h2>Your project documents</h2>

            <p>
              Edit, copy and share your prepared project information.
            </p>

          </div>


          <Editable
            number="01"
            title="Draft brief"
            value={brief}
            onChange={setBrief}
          />


          <Editable
            number="02"
            title="Deliverables checklist"
            value={checklist}
            onChange={setChecklist}
          />


          <Editable
            number="03"
            title="Questions for the client"
            value={questions}
            onChange={setQuestions}
            rows={12}
          />

        </div>
      )}

    </div>
  );
}
