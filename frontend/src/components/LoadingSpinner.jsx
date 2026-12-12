import React from "react";

export default function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="loading-box" role="status" aria-live="polite">
      <div className="spinner" />
      <span style={{ fontSize: "0.92rem", fontWeight: 500 }}>{label}</span>
    </div>
  );
}
