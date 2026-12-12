import React from "react";
import { NavLink } from "react-router-dom";
import { UserCheck, Home, BookOpen, FlaskConical, Cloud, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Student Profile", path: "/profile", icon: UserCheck, end: false },
  { label: "Home", path: "/", icon: Home, end: true },
  { label: "Modules", path: "/modules", icon: BookOpen, end: false },
  { label: "Experiments", path: "/experiments", icon: FlaskConical, end: false },
];

export default function Sidebar({ isOpen, onClose, dbStatus }) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? "open" : ""}`} aria-label="Primary Navigation">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <Cloud size={22} color="#ffffff" />
          </div>
          <div className="sidebar-brand-text">
            <h2>Cloud Computing</h2>
            <span>Academic Lab Portal</span>
          </div>
          {isOpen && (
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={onClose}
              aria-label="Close navigation menu"
              style={{ marginLeft: "auto" }}
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="sidebar-nav-label">Navigation</div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-title">M. Sandya Rani</div>
          <div className="sidebar-footer-sub">
            Data Science • Section 1
            <br />
            Mohan Babu University
          </div>
          <div className="db-pill" title={dbStatus?.error || "MongoDB Atlas status"}>
            <span
              className={`db-dot ${dbStatus?.connected ? "connected" : "disconnected"}`}
            />
            <span>
              {dbStatus === null
                ? "Checking Status..."
                : dbStatus.label
                ? dbStatus.label
                : dbStatus.connected
                ? "Atlas Connected"
                : "Atlas Disconnected"}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
