import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Cloud,
  BookOpen,
  FlaskConical,
  UserCheck,
  ArrowRight,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { api } from "../services/api";
import { CloudHeroIllustration } from "../components/CloudIllustrations";

export default function HomePage() {
  const [summary, setSummary] = useState({
    totalModules: 0,
    totalExperiments: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function fetchSummary() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getHomeSummary();
      setSummary({
        totalModules: res.data?.totalModules ?? 0,
        totalExperiments: res.data?.totalExperiments ?? 0,
      });
    } catch (err) {
      setError(err.message || "Could not load portal summary.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSummary();
  }, []);

  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "26px" }}>
      {/* Hero Banner */}
      <section className="cloud-hero">
        <div className="cloud-hero-grid">
          <div>
            <div className="cloud-hero-badge">
              <Cloud size={15} />
              <span>Welcome, M. Sandya Rani</span>
            </div>
            <h1 style={{ fontSize: "2.15rem", fontWeight: 800, lineHeight: 1.18, marginBottom: "12px" }}>
              Cloud Computing Lab Portal
            </h1>
            <p
              style={{
                color: "rgba(224, 242, 254, 0.9)",
                fontSize: "1rem",
                lineHeight: 1.65,
                maxWidth: "560px",
                marginBottom: "22px",
              }}
            >
              Welcome to your centralized academic digital laboratory for Cloud Computing.
              Organize lecture modules with PDF materials, document practical experiments,
              manage sub-experiments, and preserve code, outputs, and lab files in one place.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <Link to="/modules" className="btn btn-primary" style={{ background: "#ffffff", color: "#0a203e" }}>
                <BookOpen size={17} />
                <span>Explore Modules</span>
              </Link>
              <Link to="/experiments" className="btn btn-outline-white">
                <FlaskConical size={17} />
                <span>Open Experiments</span>
              </Link>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "center" }}>
            <CloudHeroIllustration />
          </div>
        </div>
      </section>

      {error && (
        <div className="alert-banner error" role="alert">
          <AlertCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>
            <strong>Connection Notice:</strong> {error}
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={fetchSummary}>
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Totals Row */}
      <section className="stats-grid" aria-label="Lab Totals">
        <div className="card stat-card">
          <div>
            <div className="stat-value">{loading ? "—" : summary.totalModules}</div>
            <div className="stat-label">Total Modules</div>
          </div>
          <div className="stat-icon-box">
            <BookOpen size={25} />
          </div>
        </div>

        <div className="card stat-card">
          <div>
            <div className="stat-value">{loading ? "—" : summary.totalExperiments}</div>
            <div className="stat-label">Total Experiments</div>
          </div>
          <div className="stat-icon-box">
            <FlaskConical size={25} />
          </div>
        </div>

        <div className="card stat-card">
          <div>
            <div className="stat-value" style={{ fontSize: "1.45rem" }}>
              Data Science
            </div>
            <div className="stat-label">B.Tech • Section 1 • Mohan Babu University</div>
          </div>
          <div className="stat-icon-box">
            <Cloud size={25} />
          </div>
        </div>
      </section>

      {/* Quick Navigation Cards */}
      <section>
        <div style={{ marginBottom: "14px" }}>
          <h2 style={{ fontSize: "1.22rem", color: "var(--navy-950)" }}>Quick Navigation</h2>
          <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", marginTop: 3 }}>
            Jump directly to any section of your Cloud Computing Lab Portal
          </p>
        </div>

        <div className="quick-nav-grid">
          <Link to="/profile" className="card card-interactive quick-nav-card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div className="stat-icon-box" style={{ width: 46, height: 46 }}>
                <UserCheck size={22} />
              </div>
              <ArrowRight size={18} color="#0284c7" />
            </div>
            <h3 style={{ fontSize: "1.06rem", color: "var(--navy-950)" }}>Student Profile</h3>
            <p style={{ fontSize: "0.87rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
              View academic credentials, faculty mentor details, GitHub, and LinkedIn links.
            </p>
          </Link>

          <Link to="/modules" className="card card-interactive quick-nav-card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div className="stat-icon-box" style={{ width: 46, height: 46 }}>
                <BookOpen size={22} />
              </div>
              <ArrowRight size={18} color="#0284c7" />
            </div>
            <h3 style={{ fontSize: "1.06rem", color: "var(--navy-950)" }}>Modules</h3>
            <p style={{ fontSize: "0.87rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
              Add syllabus modules, upload course PDFs, view inline, or download notes.
            </p>
          </Link>

          <Link to="/experiments" className="card card-interactive quick-nav-card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div className="stat-icon-box" style={{ width: 46, height: 46 }}>
                <FlaskConical size={22} />
              </div>
              <ArrowRight size={18} color="#0284c7" />
            </div>
            <h3 style={{ fontSize: "1.06rem", color: "var(--navy-950)" }}>Experiments</h3>
            <p style={{ fontSize: "0.87rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
              Record lab programs, outputs, sub-experiments, and supporting lab files.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
