import React from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

export default function ToastContainer({ toasts }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type || "success"}`}>
          {toast.type === "error" ? (
            <AlertCircle size={18} color="#f87171" />
          ) : (
            <CheckCircle2 size={18} color="#34d399" />
          )}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
