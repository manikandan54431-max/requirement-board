import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000/api/requirements";

// Status → color mapping
const STATUS_STYLES = {
  Elicitation:   { bg: "#e0f2fe", color: "#0369a1", dot: "#38bdf8" },
  Analysis:      { bg: "#fef9c3", color: "#854d0e", dot: "#facc15" },
  Specification: { bg: "#ede9fe", color: "#5b21b6", dot: "#a78bfa" },
  Validation:    { bg: "#fee2e2", color: "#991b1b", dot: "#f87171" },
  Approved:      { bg: "#dcfce7", color: "#166534", dot: "#4ade80" },
};

const DEFAULT_STYLE = { bg: "#f1f5f9", color: "#475569", dot: "#94a3b8" };

function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || DEFAULT_STYLE;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "4px 12px",
        borderRadius: "999px",
        fontSize: "12px",
        fontWeight: 600,
        letterSpacing: "0.4px",
        background: style.bg,
        color: style.color,
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: style.dot,
          display: "inline-block",
        }}
      />
      {status}
    </span>
  );
}

function RequirementCard({ req }) {
  const dateStr = new Date(req.created_at).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="req-card">
      <div className="card-header">
        <h3 className="card-title">{req.title}</h3>
        <StatusBadge status={req.status} />
      </div>
      <p className="card-desc">
        {req.description || <span className="no-desc">No description provided.</span>}
      </p>
      <div className="card-footer">
        <span className="creator">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          {req.created_by || "Anonymous"}
        </span>
        <span className="date">{dateStr}</span>
      </div>
    </div>
  );
}

export default function App() {
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "Elicitation",
    created_by: "",
  });

  // Fetch requirements on mount
  useEffect(() => {
    fetchRequirements();
  }, []);

  async function fetchRequirements() {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(API_URL);
      setRequirements(res.data);
    } catch (err) {
      setError("Failed to load requirements. Is the backend running on port 5000?");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;

    setSubmitting(true);
    try {
      const res = await axios.post(API_URL, form);
      // Prepend the new card without a page refresh
      setRequirements((prev) => [res.data, ...prev]);
      setForm({ title: "", description: "", status: "Elicitation", created_by: "" });
    } catch (err) {
      alert("Failed to create requirement. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-inner">
          <div>
            <h1 className="app-title">Requirement Engineering Board</h1>
            <p className="app-subtitle">Track, manage, and collaborate on project requirements</p>
          </div>
          <span className="req-count">{requirements.length} Requirements</span>
        </div>
      </header>

      <main className="app-main">
        {/* ── New Requirement Form ── */}
        <section className="form-section">
          <h2 className="section-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
            Add New Requirement
          </h2>
          <form className="req-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Title <span className="required">*</span></label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. User Login Feature"
                  required
                />
              </div>
              <div className="form-group">
                <label>Created By</label>
                <input
                  name="created_by"
                  value={form.created_by}
                  onChange={handleChange}
                  placeholder="Your name"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the requirement in detail..."
                rows={3}
              />
            </div>

            <div className="form-row form-actions">
              <div className="form-group">
                <label>Status</label>
                <select name="status" value={form.status} onChange={handleChange}>
                  {Object.keys(STATUS_STYLES).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="submit-btn" disabled={submitting}>
                {submitting ? "Adding…" : "Add Requirement"}
              </button>
            </div>
          </form>
        </section>

        {/* ── Requirements Grid ── */}
        <section className="cards-section">
          <h2 className="section-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
            </svg>
            All Requirements
          </h2>

          {loading && <div className="state-msg">Loading requirements…</div>}
          {error   && <div className="state-msg error">{error}</div>}
          {!loading && !error && requirements.length === 0 && (
            <div className="state-msg">No requirements yet. Add one above!</div>
          )}

          <div className="cards-grid">
            {requirements.map((req) => (
              <RequirementCard key={req.id} req={req} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
