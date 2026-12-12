import React from "react";
import { Download, ExternalLink, FileText, X } from "lucide-react";

export default function PdfViewerModal({ file, viewUrl, downloadUrl, onClose }) {
  if (!file) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-card modal-xl" style={{ height: "88vh" }}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
            <FileText size={20} color="#0284c7" />
            <h3
              style={{
                fontSize: "1.05rem",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {file.originalName || "PDF Document"}
            </h3>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <a
              href={viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <ExternalLink size={15} />
              <span>Open Tab</span>
            </a>
            <a
              href={downloadUrl}
              download={file.originalName || "document.pdf"}
              className="btn btn-primary btn-sm"
            >
              <Download size={15} />
              <span>Download</span>
            </a>
            <button
              type="button"
              className="btn btn-secondary btn-icon"
              onClick={onClose}
              aria-label="Close PDF viewer"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div style={{ flex: 1, background: "#0f172a" }}>
          <iframe
            src={viewUrl}
            title={file.originalName || "PDF Viewer"}
            style={{ width: "100%", height: "100%", border: "none" }}
          />
        </div>
      </div>
    </div>
  );
}
