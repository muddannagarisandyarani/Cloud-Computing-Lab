import React from "react";
import { Link } from "react-router-dom";
import {
  Cloud,
  GraduationCap,
  Layers,
  Building2,
  User,
  Award,
  Calendar,
  UserCog,
  Github,
  Linkedin,
  ExternalLink,
  ArrowRight,
  BookOpen,
  FlaskConical,
  Home,
  Sparkles,
} from "lucide-react";
import { ProfileCloudBackdrop } from "../components/CloudIllustrations";
import studentPhoto from "../assets/student-photo.png";

const STUDENT = {
  name: "M. Sandya Rani",
  branch: "Data Science",
  section: "1",
  college: "Mohan Babu University",
  degree: "B.Tech",
  graduationYear: "2028",
  assistantProfessor: "S. Bosubabu",
  github: "https://github.com/muddannagarisandyarani",
  linkedin: "https://www.linkedin.com/in/sandya-rani-3b547b378/",
};

export default function StudentProfilePage() {
  return (
    <div className="profile-shell animate-fade-in">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div className="page-title-group">
          <span className="page-eyebrow">
            <Cloud size={15} />
            Cloud Computing Academic Identity
          </span>
          <h1 className="page-title">Student Profile</h1>
          <p className="page-subtitle">
            Academic portfolio and Cloud Computing Lab workspace overview
          </p>
        </div>

        <Link to="/" className="btn btn-primary">
          <Home size={17} />
          <span>Go to Home</span>
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* Main Professional Profile Card */}
      <section className="profile-card" aria-label="Student Profile Card">
        <div className="profile-cover">
          <ProfileCloudBackdrop />
          <div className="profile-cover-content">
            <div className="cloud-hero-badge" style={{ marginBottom: 0 }}>
              <Sparkles size={15} />
              <span>Cloud Computing Lab Portal</span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "7px 14px",
                borderRadius: "999px",
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.22)",
                fontSize: "0.82rem",
                fontWeight: 600,
              }}
            >
              <GraduationCap size={16} />
              <span>
                {STUDENT.degree} • {STUDENT.branch} • Class of {STUDENT.graduationYear}
              </span>
            </div>
          </div>
        </div>

        <div className="profile-body">
          <div className="profile-identity-row">
            <div className="profile-avatar-group">
              <div className="profile-avatar-ring">
                <img
                  src={studentPhoto}
                  alt={STUDENT.name}
                  className="profile-avatar-img"
                />
              </div>
              <div className="profile-name-block">
                <h1>{STUDENT.name}</h1>
                <p>
                  {STUDENT.degree} in {STUDENT.branch} (Section {STUDENT.section}) •{" "}
                  {STUDENT.college}
                </p>
              </div>
            </div>

            <div className="profile-social-actions">
              <a
                href={STUDENT.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <Github size={17} />
                <span>GitHub</span>
                <ExternalLink size={14} />
              </a>
              <a
                href={STUDENT.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <Linkedin size={17} />
                <span>LinkedIn</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {/* Academic Details Grid */}
          <div className="info-grid">
            <div className="info-tile">
              <div className="info-tile-icon">
                <User size={21} />
              </div>
              <div>
                <div className="info-tile-label">Student Name</div>
                <div className="info-tile-value">{STUDENT.name}</div>
              </div>
            </div>

            <div className="info-tile">
              <div className="info-tile-icon">
                <Award size={21} />
              </div>
              <div>
                <div className="info-tile-label">Degree</div>
                <div className="info-tile-value">{STUDENT.degree}</div>
              </div>
            </div>

            <div className="info-tile">
              <div className="info-tile-icon">
                <GraduationCap size={21} />
              </div>
              <div>
                <div className="info-tile-label">Branch</div>
                <div className="info-tile-value">{STUDENT.branch}</div>
              </div>
            </div>

            <div className="info-tile">
              <div className="info-tile-icon">
                <Layers size={21} />
              </div>
              <div>
                <div className="info-tile-label">Section</div>
                <div className="info-tile-value">Section {STUDENT.section}</div>
              </div>
            </div>

            <div className="info-tile">
              <div className="info-tile-icon">
                <Calendar size={21} />
              </div>
              <div>
                <div className="info-tile-label">Graduation Year</div>
                <div className="info-tile-value">{STUDENT.graduationYear}</div>
              </div>
            </div>

            <div className="info-tile">
              <div className="info-tile-icon">
                <Building2 size={21} />
              </div>
              <div>
                <div className="info-tile-label">College</div>
                <div className="info-tile-value">{STUDENT.college}</div>
              </div>
            </div>

            <div className="info-tile">
              <div className="info-tile-icon">
                <UserCog size={21} />
              </div>
              <div>
                <div className="info-tile-label">Assistant Professor</div>
                <div className="info-tile-value">{STUDENT.assistantProfessor}</div>
              </div>
            </div>
          </div>

          {/* Social & Developer Profiles */}
          <div className="social-links-grid">
            <a
              href={STUDENT.github}
              target="_blank"
              rel="noopener noreferrer"
              className="social-link-card"
            >
              <div style={{ display: "flex", alignItems: "center", gap: "14px", minWidth: 0 }}>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 13,
                    background: "#0f172a",
                    color: "#ffffff",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <Github size={22} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: "var(--navy-950)", marginBottom: 3 }}>
                    GitHub Profile
                  </div>
                  <div
                    style={{
                      fontSize: "0.82rem",
                      color: "var(--sky-600)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    github.com/muddannagarisandyarani
                  </div>
                </div>
              </div>
              <ExternalLink size={18} color="#64748b" />
            </a>

            <a
              href={STUDENT.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="social-link-card"
            >
              <div style={{ display: "flex", alignItems: "center", gap: "14px", minWidth: 0 }}>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 13,
                    background: "#0284c7",
                    color: "#ffffff",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <Linkedin size={22} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: "var(--navy-950)", marginBottom: 3 }}>
                    LinkedIn Profile
                  </div>
                  <div
                    style={{
                      fontSize: "0.82rem",
                      color: "var(--sky-600)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    linkedin.com/in/sandya-rani-3b547b378
                  </div>
                </div>
              </div>
              <ExternalLink size={18} color="#64748b" />
            </a>
          </div>
        </div>
      </section>

      {/* Quick Portal Entry Cards */}
      <section className="quick-nav-grid" aria-label="Portal Shortcuts">
        <Link to="/" className="card card-interactive quick-nav-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div className="stat-icon-box" style={{ width: 46, height: 46 }}>
              <Home size={22} />
            </div>
            <ArrowRight size={18} color="#0284c7" />
          </div>
          <h3 style={{ fontSize: "1.08rem", color: "var(--navy-950)" }}>Home</h3>
          <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
            View the Cloud Computing Lab Portal overview, module totals, and quick actions.
          </p>
        </Link>

        <Link to="/modules" className="card card-interactive quick-nav-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div className="stat-icon-box" style={{ width: 46, height: 46 }}>
              <BookOpen size={22} />
            </div>
            <ArrowRight size={18} color="#0284c7" />
          </div>
          <h3 style={{ fontSize: "1.08rem", color: "var(--navy-950)" }}>Course Modules</h3>
          <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
            Upload, view, and organize Cloud Computing module notes and PDFs.
          </p>
        </Link>

        <Link to="/experiments" className="card card-interactive quick-nav-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div className="stat-icon-box" style={{ width: 46, height: 46 }}>
              <FlaskConical size={22} />
            </div>
            <ArrowRight size={18} color="#0284c7" />
          </div>
          <h3 style={{ fontSize: "1.08rem", color: "var(--navy-950)" }}>Lab Experiments</h3>
          <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
            Manage lab experiments, sub-experiments, program code, outputs, and files.
          </p>
        </Link>
      </section>
    </div>
  );
}
