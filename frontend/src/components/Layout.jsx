import React, { useEffect, useState } from "react";
import { Menu, Cloud } from "lucide-react";
import Sidebar from "./Sidebar";
import { api } from "../services/api";

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dbStatus, setDbStatus] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .getHealth()
      .then((res) => {
        if (active) setDbStatus(res.db || { connected: false });
      })
      .catch(() => {
        if (active) {
          setDbStatus({
            connected: false,
            error: "Unable to reach backend API server.",
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        dbStatus={dbStatus}
      />

      <div className="main-wrapper">
        <header className="mobile-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: "linear-gradient(135deg, #38bdf8, #0284c7)",
                display: "grid",
                placeItems: "center",
              }}
            >
              <Cloud size={18} color="#ffffff" />
            </div>
            <span style={{ fontWeight: 700, fontSize: "0.98rem" }}>
              Cloud Computing Lab
            </span>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
        </header>

        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}
