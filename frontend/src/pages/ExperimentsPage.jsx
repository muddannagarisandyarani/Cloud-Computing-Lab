import React, { useEffect, useMemo, useState } from "react";
import {
  FlaskConical,
  Plus,
  Search,
  Code2,
  Terminal,
  Layers,
  Paperclip,
  Download,
  ExternalLink,
  Pencil,
  Trash2,
  UploadCloud,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  X,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { api, getFileUrl } from "../services/api";
import { EmptyCloudIllustration } from "../components/CloudIllustrations";
import LoadingSpinner from "../components/LoadingSpinner";
import ConfirmDialog from "../components/ConfirmDialog";
import ToastContainer from "../components/Toast";

const LANGUAGES = [
  "python",
  "javascript",
  "java",
  "c",
  "cpp",
  "bash",
  "sql",
  "yaml",
  "json",
  "other",
];

function formatBytes(bytes = 0) {
  if (!bytes) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function CodeAndOutputBlock({ language, programCode, output }) {
  const [copiedKey, setCopiedKey] = useState(null);

  function copyText(text, key) {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {programCode && (
        <div className="code-block-wrap">
          <div className="code-block-header">
            <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <Code2 size={15} />
              <span>Program Code ({language || "code"})</span>
            </span>
            <button
              type="button"
              onClick={() => copyText(programCode, "code")}
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "none",
                color: "#e2e8f0",
                borderRadius: 7,
                padding: "4px 9px",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontSize: "0.75rem",
                cursor: "pointer",
              }}
            >
              {copiedKey === "code" ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedKey === "code" ? "Copied" : "Copy"}</span>
            </button>
          </div>
          <pre className="code-pre">{programCode}</pre>
        </div>
      )}

      {output && (
        <div className="output-block-wrap">
          <div className="code-block-header" style={{ background: "#162238" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <Terminal size={15} />
              <span>Execution Output</span>
            </span>
            <button
              type="button"
              onClick={() => copyText(output, "output")}
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "none",
                color: "#e2e8f0",
                borderRadius: 7,
                padding: "4px 9px",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontSize: "0.75rem",
                cursor: "pointer",
              }}
            >
              {copiedKey === "output" ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedKey === "output" ? "Copied" : "Copy"}</span>
            </button>
          </div>
          <pre className="code-pre">{output}</pre>
        </div>
      )}
    </div>
  );
}

export default function ExperimentsPage() {
  const [experiments, setExperiments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [expandedIds, setExpandedIds] = useState({});
  const [toasts, setToasts] = useState([]);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExp, setEditingExp] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState("python");
  const [programCode, setProgramCode] = useState("");
  const [output, setOutput] = useState("");
  const [subExperiments, setSubExperiments] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [removeFileIds, setRemoveFileIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function addToast(message, type = "success") {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }

  async function loadExperiments() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getExperiments();
      setExperiments(res.data || []);
    } catch (err) {
      setError(err.message || "Failed to load experiments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExperiments();
  }, []);

  function toggleExpand(id) {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: prev[id] === undefined ? false : !prev[id],
    }));
  }

  function isExpanded(id) {
    return expandedIds[id] !== false;
  }

  function openCreateModal() {
    setEditingExp(null);
    setTitle("");
    setDescription("");
    setLanguage("python");
    setProgramCode("");
    setOutput("");
    setSubExperiments([]);
    setNewFiles([]);
    setRemoveFileIds([]);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(exp) {
    setEditingExp(exp);
    setTitle(exp.title || "");
    setDescription(exp.description || "");
    setLanguage(exp.language || "python");
    setProgramCode(exp.programCode || "");
    setOutput(exp.output || "");
    setSubExperiments(
      (exp.subExperiments || []).map((s) => ({
        _id: s._id,
        title: s.title || "",
        description: s.description || "",
        language: s.language || "python",
        programCode: s.programCode || "",
        output: s.output || "",
      }))
    );
    setNewFiles([]);
    setRemoveFileIds([]);
    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (submitting) return;
    setModalOpen(false);
  }

  function addSubExperiment() {
    setSubExperiments((prev) => [
      ...prev,
      {
        title: "",
        description: "",
        language: "python",
        programCode: "",
        output: "",
      },
    ]);
  }

  function updateSubExperiment(index, field, value) {
    setSubExperiments((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  }

  function removeSubExperiment(index) {
    setSubExperiments((prev) => prev.filter((_, idx) => idx !== index));
  }

  function toggleRemoveExistingFile(fileId) {
    setRemoveFileIds((prev) =>
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setFormError("Please enter an experiment title.");
      return;
    }

    for (let i = 0; i < subExperiments.length; i++) {
      if (!subExperiments[i].title.trim()) {
        setFormError(`Please enter a title for Sub-Experiment #${i + 1} or remove it.`);
        return;
      }
    }

    setSubmitting(true);
    setFormError(null);

    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("language", language);
      formData.append("programCode", programCode);
      formData.append("output", output);
      formData.append("subExperiments", JSON.stringify(subExperiments));
      if (editingExp && removeFileIds.length > 0) {
        formData.append("removeFileIds", JSON.stringify(removeFileIds));
      }
      newFiles.forEach((file) => {
        formData.append("files", file);
      });

      if (editingExp) {
        const res = await api.updateExperiment(editingExp._id, formData);
        setExperiments((prev) =>
          prev.map((exp) => (exp._id === editingExp._id ? res.data : exp))
        );
        addToast("Experiment updated successfully.");
      } else {
        const res = await api.createExperiment(formData);
        setExperiments((prev) => [res.data, ...prev]);
        addToast("Experiment added successfully.");
      }

      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || "Failed to save experiment.");
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteExperiment(deleteTarget._id);
      setExperiments((prev) => prev.filter((e) => e._id !== deleteTarget._id));
      addToast("Experiment deleted.");
      setDeleteTarget(null);
    } catch (err) {
      addToast(err.message || "Failed to delete experiment.", "error");
    } finally {
      setDeleting(false);
    }
  }

  const filteredExperiments = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return experiments;
    return experiments.filter(
      (exp) =>
        exp.title.toLowerCase().includes(q) ||
        (exp.description || "").toLowerCase().includes(q) ||
        (exp.subExperiments || []).some((s) => s.title.toLowerCase().includes(q))
    );
  }, [experiments, search]);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-group">
          <span className="page-eyebrow">
            <FlaskConical size={15} />
            Practical Laboratory
          </span>
          <h1 className="page-title">Experiments</h1>
          <p className="page-subtitle">
            Document Cloud Computing experiments, sub-experiments, program code, outputs, and files
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} />
          <span>Add Experiment</span>
        </button>
      </div>

      {error && (
        <div className="alert-banner error" role="alert">
          <AlertCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>
            <strong>Unable to load experiments:</strong> {error}
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadExperiments}>
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {experiments.length > 0 && (
        <div className="toolbar-row">
          <div className="search-box">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              placeholder="Search experiments or sub-experiments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--text-muted)" }}>
            Showing {filteredExperiments.length} of {experiments.length} experiment
            {experiments.length === 1 ? "" : "s"}
          </span>
        </div>
      )}

      {loading ? (
        <div className="card">
          <LoadingSpinner label="Loading lab experiments..." />
        </div>
      ) : experiments.length === 0 ? (
        <div className="card empty-state">
          <EmptyCloudIllustration />
          <h3>No Experiments Added Yet</h3>
          <p>
            Your Experiments workspace is currently empty and ready for lab submissions.
            Click <strong>Add Experiment</strong> to add an experiment with sub-experiments,
            code, outputs, and supporting files.
          </p>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={18} />
            <span>Add First Experiment</span>
          </button>
        </div>
      ) : filteredExperiments.length === 0 ? (
        <div className="card empty-state">
          <h3>No Matching Experiments</h3>
          <p>No experiments matched "{search}". Try another keyword.</p>
          <button type="button" className="btn btn-secondary" onClick={() => setSearch("")}>
            Clear Search
          </button>
        </div>
      ) : (
        <div className="experiments-list">
          {filteredExperiments.map((exp, idx) => {
            const expanded = isExpanded(exp._id);
            const hasDetails =
              Boolean(exp.programCode) ||
              Boolean(exp.output) ||
              (exp.subExperiments || []).length > 0 ||
              (exp.files || []).length > 0;

            return (
              <article key={exp._id} className="card experiment-card">
                <div className="card-top-row">
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                    <span className="card-badge">
                      <FlaskConical size={14} />
                      <span>Experiment {filteredExperiments.length - idx}</span>
                    </span>
                    {(exp.subExperiments || []).length > 0 && (
                      <span className="card-badge" style={{ background: "#e0f2fe", color: "#0369a1" }}>
                        <Layers size={13} />
                        <span>
                          {exp.subExperiments.length} Sub-Experiment
                          {exp.subExperiments.length === 1 ? "" : "s"}
                        </span>
                      </span>
                    )}
                    <span style={{ fontSize: "0.78rem", color: "var(--text-subtle)" }}>
                      Added {formatDate(exp.createdAt)}
                    </span>
                  </div>

                  <div className="card-actions">
                    {hasDetails && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => toggleExpand(exp._id)}
                      >
                        {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        <span>{expanded ? "Collapse" : "Expand"}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary btn-icon"
                      title="Edit experiment"
                      aria-label={`Edit ${exp.title}`}
                      onClick={() => openEditModal(exp)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-icon"
                      title="Delete experiment"
                      aria-label={`Delete ${exp.title}`}
                      onClick={() => setDeleteTarget(exp)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div>
                  <h2 style={{ fontSize: "1.28rem", color: "var(--navy-950)", marginBottom: 6 }}>
                    {exp.title}
                  </h2>
                  <p
                    style={{
                      color: "var(--text-muted)",
                      fontSize: "0.94rem",
                      lineHeight: 1.65,
                      whiteSpace: "pre-line",
                    }}
                  >
                    {exp.description || "No description provided."}
                  </p>
                </div>

                {expanded && hasDetails && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "18px", marginTop: 4 }}>
                    <CodeAndOutputBlock
                      language={exp.language}
                      programCode={exp.programCode}
                      output={exp.output}
                    />

                    {/* Sub-Experiments */}
                    {(exp.subExperiments || []).length > 0 && (
                      <div>
                        <div
                          style={{
                            fontSize: "0.8rem",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.06em",
                            color: "var(--navy-800)",
                            marginBottom: 10,
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <Layers size={15} color="#0284c7" />
                          <span>Sub-Experiments ({exp.subExperiments.length})</span>
                        </div>

                        <div className="subexp-list">
                          {exp.subExperiments.map((sub, subIdx) => (
                            <div key={sub._id || subIdx} className="subexp-card">
                              <div>
                                <div
                                  style={{
                                    fontSize: "0.75rem",
                                    fontWeight: 700,
                                    color: "var(--sky-600)",
                                    marginBottom: 3,
                                  }}
                                >
                                  Sub-Experiment {subIdx + 1}
                                </div>
                                <h3 style={{ fontSize: "1.05rem", color: "var(--navy-950)" }}>
                                  {sub.title}
                                </h3>
                                {sub.description && (
                                  <p
                                    style={{
                                      color: "var(--text-muted)",
                                      fontSize: "0.89rem",
                                      marginTop: 5,
                                      lineHeight: 1.55,
                                      whiteSpace: "pre-line",
                                    }}
                                  >
                                    {sub.description}
                                  </p>
                                )}
                              </div>

                              <CodeAndOutputBlock
                                language={sub.language}
                                programCode={sub.programCode}
                                output={sub.output}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Related Files */}
                    {(exp.files || []).length > 0 && (
                      <div>
                        <div
                          style={{
                            fontSize: "0.8rem",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.06em",
                            color: "var(--text-subtle)",
                            marginBottom: 8,
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <Paperclip size={14} />
                          <span>Related Files ({exp.files.length})</span>
                        </div>

                        <div className="file-chip-list">
                          {exp.files.map((file) => {
                            const viewUrl = getFileUrl(file.url, { name: file.originalName });
                            const downloadUrl = getFileUrl(file.url, {
                              download: true,
                              name: file.originalName,
                            });
                            return (
                              <div key={file._id || file.filename} className="file-chip">
                                <div className="file-chip-meta">
                                  <Paperclip size={16} color="#0284c7" style={{ flexShrink: 0 }} />
                                  <div style={{ minWidth: 0 }}>
                                    <div className="file-chip-name">{file.originalName}</div>
                                    <div className="file-chip-size">{formatBytes(file.size)}</div>
                                  </div>
                                </div>

                                <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                                  <a
                                    href={viewUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-secondary btn-sm"
                                  >
                                    <ExternalLink size={14} />
                                    <span>View</span>
                                  </a>
                                  <a
                                    href={downloadUrl}
                                    download={file.originalName}
                                    className="btn btn-primary btn-sm"
                                  >
                                    <Download size={14} />
                                    <span>Download</span>
                                  </a>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Experiment Modal */}
      {modalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card modal-xl">
            <div className="modal-header">
              <h2 style={{ fontSize: "1.22rem", color: "var(--navy-950)" }}>
                {editingExp ? "Edit Experiment" : "Add New Experiment"}
              </h2>
              <button
                type="button"
                className="btn btn-secondary btn-icon"
                onClick={closeModal}
                disabled={submitting}
                aria-label="Close modal"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
              <div className="modal-body">
                {formError && (
                  <div className="alert-banner error" style={{ marginBottom: 0 }}>
                    <AlertCircle size={18} style={{ flexShrink: 0 }} />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="exp-title" className="form-label">
                    Experiment Title *
                  </label>
                  <input
                    id="exp-title"
                    type="text"
                    className="form-input"
                    placeholder="Enter experiment title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="exp-desc" className="form-label">
                    Description / Aim
                  </label>
                  <textarea
                    id="exp-desc"
                    rows={3}
                    className="form-textarea"
                    placeholder="Describe the objective, cloud tools, or procedure..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "14px" }}>
                  <div className="form-group">
                    <label htmlFor="exp-lang" className="form-label">
                      Code Language
                    </label>
                    <select
                      id="exp-lang"
                      className="form-select"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="exp-code" className="form-label">
                    Program Code
                  </label>
                  <textarea
                    id="exp-code"
                    rows={6}
                    className="form-textarea mono"
                    placeholder="Paste or write your program code here..."
                    value={programCode}
                    onChange={(e) => setProgramCode(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="exp-output" className="form-label">
                    Output
                  </label>
                  <textarea
                    id="exp-output"
                    rows={4}
                    className="form-textarea mono"
                    placeholder="Paste terminal or execution output here..."
                    value={output}
                    onChange={(e) => setOutput(e.target.value)}
                  />
                </div>

                {/* Sub-Experiments Section */}
                <div
                  style={{
                    padding: "16px",
                    borderRadius: "14px",
                    background: "#f8fbff",
                    border: "1px solid var(--border-strong)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 700, color: "var(--navy-950)", fontSize: "0.95rem" }}>
                        Sub-Experiments ({subExperiments.length})
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-subtle)" }}>
                        Add optional sub-tasks, parts, or variations under this experiment
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={addSubExperiment}
                    >
                      <Plus size={15} />
                      <span>Add Sub-Experiment</span>
                    </button>
                  </div>

                  {subExperiments.map((sub, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: "#ffffff",
                        border: "1px solid var(--border-soft)",
                        borderRadius: "12px",
                        padding: "14px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <span style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--sky-600)" }}>
                          Sub-Experiment #{idx + 1}
                        </span>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => removeSubExperiment(idx)}
                        >
                          <Trash2 size={13} />
                          <span>Remove</span>
                        </button>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Sub-Experiment Title *</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Enter sub-experiment title"
                          value={sub.title}
                          onChange={(e) => updateSubExperiment(idx, "title", e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea
                          rows={2}
                          className="form-textarea"
                          placeholder="Sub-experiment notes..."
                          value={sub.description}
                          onChange={(e) =>
                            updateSubExperiment(idx, "description", e.target.value)
                          }
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Language</label>
                        <select
                          className="form-select"
                          value={sub.language || "python"}
                          onChange={(e) => updateSubExperiment(idx, "language", e.target.value)}
                        >
                          {LANGUAGES.map((lang) => (
                            <option key={lang} value={lang}>
                              {lang.toUpperCase()}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Program Code</label>
                        <textarea
                          rows={4}
                          className="form-textarea mono"
                          placeholder="Sub-experiment code..."
                          value={sub.programCode}
                          onChange={(e) =>
                            updateSubExperiment(idx, "programCode", e.target.value)
                          }
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Output</label>
                        <textarea
                          rows={3}
                          className="form-textarea mono"
                          placeholder="Sub-experiment output..."
                          value={sub.output}
                          onChange={(e) => updateSubExperiment(idx, "output", e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Existing Files (when editing) */}
                {editingExp && (editingExp.files || []).length > 0 && (
                  <div className="form-group">
                    <span className="form-label">Existing Related Files</span>
                    <div className="file-chip-list">
                      {editingExp.files.map((file) => {
                        const marked = removeFileIds.includes(file._id);
                        return (
                          <div
                            key={file._id}
                            className="file-chip"
                            style={{ opacity: marked ? 0.5 : 1 }}
                          >
                            <div className="file-chip-meta">
                              <Paperclip size={16} color="#0284c7" />
                              <span
                                className="file-chip-name"
                                style={{ textDecoration: marked ? "line-through" : "none" }}
                              >
                                {file.originalName}
                              </span>
                            </div>
                            <button
                              type="button"
                              className={`btn btn-sm ${marked ? "btn-secondary" : "btn-danger"}`}
                              onClick={() => toggleRemoveExistingFile(file._id)}
                            >
                              {marked ? "Keep" : "Remove"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Related File Uploads */}
                <div className="form-group">
                  <span className="form-label">Upload Related Files</span>
                  <label
                    className="dropzone"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      setNewFiles((prev) => [
                        ...prev,
                        ...Array.from(e.dataTransfer.files || []),
                      ]);
                    }}
                  >
                    <input
                      type="file"
                      multiple
                      style={{ display: "none" }}
                      onChange={(e) =>
                        setNewFiles((prev) => [
                          ...prev,
                          ...Array.from(e.target.files || []),
                        ])
                      }
                    />
                    <UploadCloud size={28} color="#0284c7" style={{ marginBottom: 8 }} />
                    <div style={{ fontWeight: 600, color: "var(--navy-900)", fontSize: "0.92rem" }}>
                      Click to upload code, screenshots, datasets, or PDFs
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-subtle)", marginTop: 4 }}>
                      Supports multiple files up to 25 MB each
                    </div>
                  </label>

                  {newFiles.length > 0 && (
                    <div className="file-chip-list" style={{ marginTop: 8 }}>
                      {newFiles.map((file, idx) => (
                        <div key={`${file.name}-${idx}`} className="file-chip">
                          <div className="file-chip-meta">
                            <Paperclip size={16} color="#0284c7" />
                            <div style={{ minWidth: 0 }}>
                              <div className="file-chip-name">{file.name}</div>
                              <div className="file-chip-size">{formatBytes(file.size)}</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-danger btn-icon"
                            aria-label={`Remove ${file.name}`}
                            onClick={() =>
                              setNewFiles((prev) => prev.filter((_, i) => i !== idx))
                            }
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeModal}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting
                    ? "Saving..."
                    : editingExp
                    ? "Save Changes"
                    : "Create Experiment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Experiment"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? All sub-experiments and attached files will be permanently removed.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}
