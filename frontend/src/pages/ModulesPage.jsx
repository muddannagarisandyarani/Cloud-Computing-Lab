import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
  FileText,
  Eye,
  Download,
  Pencil,
  Trash2,
  UploadCloud,
  X,
  AlertCircle,
  RefreshCw,
  Clock,
  ListTree,
  ChevronRight,
} from "lucide-react";
import { api, getFileUrl } from "../services/api";
import { EmptyCloudIllustration } from "../components/CloudIllustrations";
import LoadingSpinner from "../components/LoadingSpinner";
import ConfirmDialog from "../components/ConfirmDialog";
import PdfViewerModal from "../components/PdfViewerModal";
import ToastContainer from "../components/Toast";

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

function countSyllabusTopics(syllabus = []) {
  let count = 0;
  for (const section of syllabus) {
    if (!section.items || section.items.length === 0) {
      count += 1;
    } else {
      for (const item of section.items) {
        count += 1;
        if (Array.isArray(item.subitems)) {
          count += item.subitems.length;
        }
      }
    }
  }
  return count;
}

function syllabusMatchesQuery(syllabus = [], q) {
  return syllabus.some((section) => {
    if ((section.heading || "").toLowerCase().includes(q)) return true;
    return (section.items || []).some((item) => {
      if ((item.label || "").toLowerCase().includes(q)) return true;
      return (item.subitems || []).some((sub) => sub.toLowerCase().includes(q));
    });
  });
}

export default function ModulesPage() {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [toasts, setToasts] = useState([]);

  // Module syllabus detail modal
  const [selectedModule, setSelectedModule] = useState(null);

  // Add/Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [newPdfFiles, setNewPdfFiles] = useState([]);
  const [removePdfIds, setRemovePdfIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // PDF Viewer state
  const [viewingPdf, setViewingPdf] = useState(null);

  function addToast(message, type = "success") {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }

  async function loadModules() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getModules();
      setModules(res.data || []);
    } catch (err) {
      setError(err.message || "Failed to load modules.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadModules();
  }, []);

  function openCreateModal() {
    setEditingModule(null);
    setTitle("");
    setDescription("");
    setNewPdfFiles([]);
    setRemovePdfIds([]);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(mod) {
    setEditingModule(mod);
    setTitle(mod.title || "");
    setDescription(mod.description || "");
    setNewPdfFiles([]);
    setRemovePdfIds([]);
    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (submitting) return;
    setModalOpen(false);
  }

  function handlePdfSelection(fileList) {
    const picked = Array.from(fileList || []);
    const valid = [];
    for (const file of picked) {
      if (
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf")
      ) {
        valid.push(file);
      } else {
        setFormError(`"${file.name}" is not a PDF file. Only .pdf files are supported.`);
      }
    }
    if (valid.length > 0) {
      setNewPdfFiles((prev) => [...prev, ...valid]);
    }
  }

  function toggleRemoveExistingPdf(pdfId) {
    setRemovePdfIds((prev) =>
      prev.includes(pdfId) ? prev.filter((id) => id !== pdfId) : [...prev, pdfId]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setFormError("Please enter a module title.");
      return;
    }

    setSubmitting(true);
    setFormError(null);

    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      if (editingModule && removePdfIds.length > 0) {
        formData.append("removePdfIds", JSON.stringify(removePdfIds));
      }
      newPdfFiles.forEach((file) => {
        formData.append("pdfs", file);
      });

      if (editingModule) {
        const res = await api.updateModule(editingModule._id, formData);
        setModules((prev) =>
          prev.map((m) => (m._id === editingModule._id ? res.data : m))
        );
        if (selectedModule && selectedModule._id === editingModule._id) {
          setSelectedModule(res.data);
        }
        addToast("Module updated successfully.");
      } else {
        const res = await api.createModule(formData);
        setModules((prev) => [...prev, res.data]);
        addToast("Module added successfully.");
      }

      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || "Failed to save module.");
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteModule(deleteTarget._id);
      setModules((prev) => prev.filter((m) => m._id !== deleteTarget._id));
      if (selectedModule && selectedModule._id === deleteTarget._id) {
        setSelectedModule(null);
      }
      addToast("Module deleted.");
      setDeleteTarget(null);
    } catch (err) {
      addToast(err.message || "Failed to delete module.", "error");
    } finally {
      setDeleting(false);
    }
  }

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return modules;
    return modules.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        (m.description || "").toLowerCase().includes(q) ||
        syllabusMatchesQuery(m.syllabus || [], q)
    );
  }, [modules, search]);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-group">
          <span className="page-eyebrow">
            <BookOpen size={15} />
            Academic Courseware
          </span>
          <h1 className="page-title">Modules</h1>
          <p className="page-subtitle">
            Explore Cloud Computing syllabus modules, click any module card to view all topics, and manage lecture PDFs
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} />
          <span>Add Module</span>
        </button>
      </div>

      {error && (
        <div className="alert-banner error" role="alert">
          <AlertCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>
            <strong>Unable to load modules:</strong> {error}
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadModules}>
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {modules.length > 0 && (
        <div className="toolbar-row">
          <div className="search-box">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              placeholder="Search modules, topics, or subtopics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--text-muted)" }}>
            Showing {filteredModules.length} of {modules.length} module
            {modules.length === 1 ? "" : "s"}
          </span>
        </div>
      )}

      {loading ? (
        <div className="card">
          <LoadingSpinner label="Loading Cloud Computing modules..." />
        </div>
      ) : modules.length === 0 ? (
        <div className="card empty-state">
          <EmptyCloudIllustration />
          <h3>No Modules Added Yet</h3>
          <p>
            Your Modules repository is currently empty and ready for your academic content.
            Click <strong>Add Module</strong> to create a module and upload its PDF materials.
          </p>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={18} />
            <span>Add First Module</span>
          </button>
        </div>
      ) : filteredModules.length === 0 ? (
        <div className="card empty-state">
          <h3>No Matching Modules</h3>
          <p>No modules matched "{search}". Try a different keyword.</p>
          <button type="button" className="btn btn-secondary" onClick={() => setSearch("")}>
            Clear Search
          </button>
        </div>
      ) : (
        <div className="cards-grid">
          {filteredModules.map((mod, idx) => {
            const moduleLabel = mod.moduleNumber
              ? `Module ${mod.moduleNumber}`
              : `Module ${idx + 1}`;
            const syllabus = mod.syllabus || [];
            const totalTopics = countSyllabusTopics(syllabus);

            return (
              <article
                key={mod._id}
                className="card card-interactive module-card module-card-clickable"
                role="button"
                tabIndex={0}
                aria-label={`Open ${moduleLabel}: ${mod.title}`}
                onClick={() => setSelectedModule(mod)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedModule(mod);
                  }
                }}
              >
                <div className="card-top-row">
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                    <span className="card-badge">
                      <BookOpen size={14} />
                      <span>{moduleLabel}</span>
                    </span>
                    {mod.periods && (
                      <span className="module-periods-badge">
                        <Clock size={12} />
                        <span>{mod.periods}</span>
                      </span>
                    )}
                  </div>

                  <div
                    className="card-actions"
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="btn btn-secondary btn-icon"
                      title="Edit module"
                      aria-label={`Edit ${mod.title}`}
                      onClick={() => openEditModal(mod)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-icon"
                      title="Delete module"
                      aria-label={`Delete ${mod.title}`}
                      onClick={() => setDeleteTarget(mod)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div>
                  <h2 style={{ fontSize: "1.16rem", color: "var(--navy-950)", marginBottom: 6 }}>
                    {mod.title}
                  </h2>
                  <p
                    style={{
                      color: "var(--text-muted)",
                      fontSize: "0.9rem",
                      lineHeight: 1.58,
                      whiteSpace: "pre-line",
                    }}
                  >
                    {mod.description || "No description provided."}
                  </p>
                </div>

                {syllabus.length > 0 && (
                  <div className="module-topics-preview">
                    <div className="module-topics-preview-header">
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <ListTree size={14} color="#0284c7" />
                        <span>Syllabus Units ({syllabus.length})</span>
                      </span>
                      <span style={{ color: "var(--sky-600)", fontWeight: 600 }}>
                        {totalTopics} Topics
                      </span>
                    </div>

                    <ul className="module-preview-list">
                      {syllabus.map((section, sIdx) => (
                        <li key={sIdx}>{section.heading}</li>
                      ))}
                    </ul>

                    <div className="module-preview-cta">
                      <span>Click card to view all topics &amp; subtopics</span>
                      <ChevronRight size={15} />
                    </div>
                  </div>
                )}

                {/* PDF List */}
                <div
                  style={{ marginTop: "auto", paddingTop: 6 }}
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  <div
                    style={{
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      color: "var(--text-subtle)",
                      marginBottom: 8,
                    }}
                  >
                    Module PDFs ({(mod.pdfs || []).length})
                  </div>

                  {(mod.pdfs || []).length === 0 ? (
                    <div
                      style={{
                        padding: "10px 14px",
                        borderRadius: "11px",
                        background: "var(--sky-50)",
                        border: "1px dashed var(--border-strong)",
                        fontSize: "0.84rem",
                        color: "var(--text-subtle)",
                      }}
                    >
                      No PDF uploaded for this module yet.
                    </div>
                  ) : (
                    <div className="file-chip-list">
                      {mod.pdfs.map((pdf) => {
                        const viewUrl = getFileUrl(pdf.url, { name: pdf.originalName });
                        const downloadUrl = getFileUrl(pdf.url, {
                          download: true,
                          name: pdf.originalName,
                        });
                        return (
                          <div key={pdf._id || pdf.filename} className="file-chip">
                            <div className="file-chip-meta">
                              <FileText size={18} color="#0284c7" style={{ flexShrink: 0 }} />
                              <div style={{ minWidth: 0 }}>
                                <div className="file-chip-name" title={pdf.originalName}>
                                  {pdf.originalName}
                                </div>
                                <div className="file-chip-size">{formatBytes(pdf.size)}</div>
                              </div>
                            </div>

                            <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() =>
                                  setViewingPdf({ file: pdf, viewUrl, downloadUrl })
                                }
                              >
                                <Eye size={14} />
                                <span>View</span>
                              </button>
                              <a
                                href={downloadUrl}
                                download={pdf.originalName}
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
                  )}

                  {!mod.moduleNumber && (
                    <div
                      style={{
                        marginTop: 14,
                        fontSize: "0.77rem",
                        color: "var(--text-subtle)",
                      }}
                    >
                      Added {formatDate(mod.createdAt)}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Module Syllabus Detail Modal */}
      {selectedModule && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={selectedModule.title}
          onClick={() => setSelectedModule(null)}
        >
          <div className="modal-card modal-xl" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                  <span className="card-badge">
                    <BookOpen size={14} />
                    <span>
                      {selectedModule.moduleNumber
                        ? `Module ${selectedModule.moduleNumber}`
                        : "Module"}
                    </span>
                  </span>
                  {selectedModule.periods && (
                    <span className="module-periods-badge">
                      <Clock size={12} />
                      <span>{selectedModule.periods}</span>
                    </span>
                  )}
                </div>
                <h2 style={{ fontSize: "1.28rem", color: "var(--navy-950)", lineHeight: 1.3 }}>
                  {selectedModule.title}
                </h2>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => openEditModal(selectedModule)}
                >
                  <Pencil size={14} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-icon"
                  onClick={() => setSelectedModule(null)}
                  aria-label="Close module details"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            <div className="modal-body">
              {selectedModule.description && (
                <p
                  style={{
                    color: "var(--text-muted)",
                    fontSize: "0.95rem",
                    lineHeight: 1.65,
                    whiteSpace: "pre-line",
                  }}
                >
                  {selectedModule.description}
                </p>
              )}

              {(selectedModule.syllabus || []).length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 8,
                    }}
                  >
                    <h3
                      style={{
                        fontSize: "0.95rem",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                        color: "var(--navy-800)",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <ListTree size={17} color="#0284c7" />
                      <span>Complete Syllabus Topics &amp; Subtopics</span>
                    </h3>
                    <span style={{ fontSize: "0.84rem", color: "var(--text-subtle)", fontWeight: 600 }}>
                      {selectedModule.syllabus.length} Sections •{" "}
                      {countSyllabusTopics(selectedModule.syllabus)} Topics
                    </span>
                  </div>

                  <div className="syllabus-sections">
                    {selectedModule.syllabus.map((section, secIdx) => (
                      <section key={secIdx} className="syllabus-section-card">
                        <h4 className="syllabus-section-heading">{section.heading}</h4>
                        {(section.items || []).length > 0 && (
                          <ul className="syllabus-topic-list">
                            {section.items.map((item, itemIdx) => (
                              <li key={itemIdx}>
                                <span style={{ fontWeight: item.subitems?.length ? 600 : 500 }}>
                                  {item.label}
                                  {item.subitems?.length ? ":" : ""}
                                </span>
                                {Array.isArray(item.subitems) && item.subitems.length > 0 && (
                                  <ul className="syllabus-subtopic-list">
                                    {item.subitems.map((sub, subIdx) => (
                                      <li key={subIdx}>{sub}</li>
                                    ))}
                                  </ul>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </section>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    padding: "16px 18px",
                    borderRadius: "14px",
                    background: "var(--sky-50)",
                    border: "1px dashed var(--border-strong)",
                    color: "var(--text-muted)",
                    fontSize: "0.9rem",
                  }}
                >
                  No structured syllabus topics added for this module yet.
                </div>
              )}

              <div>
                <div
                  style={{
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--text-subtle)",
                    marginBottom: 8,
                  }}
                >
                  Attached Module PDFs ({(selectedModule.pdfs || []).length})
                </div>

                {(selectedModule.pdfs || []).length === 0 ? (
                  <div
                    style={{
                      padding: "12px 14px",
                      borderRadius: "11px",
                      background: "var(--sky-50)",
                      border: "1px dashed var(--border-strong)",
                      fontSize: "0.86rem",
                      color: "var(--text-subtle)",
                    }}
                  >
                    No PDFs uploaded for this module yet. Click Edit to upload PDFs.
                  </div>
                ) : (
                  <div className="file-chip-list">
                    {selectedModule.pdfs.map((pdf) => {
                      const viewUrl = getFileUrl(pdf.url, { name: pdf.originalName });
                      const downloadUrl = getFileUrl(pdf.url, {
                        download: true,
                        name: pdf.originalName,
                      });
                      return (
                        <div key={pdf._id || pdf.filename} className="file-chip">
                          <div className="file-chip-meta">
                            <FileText size={18} color="#0284c7" style={{ flexShrink: 0 }} />
                            <div style={{ minWidth: 0 }}>
                              <div className="file-chip-name" title={pdf.originalName}>
                                {pdf.originalName}
                              </div>
                              <div className="file-chip-size">{formatBytes(pdf.size)}</div>
                            </div>
                          </div>

                          <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() =>
                                setViewingPdf({ file: pdf, viewUrl, downloadUrl })
                              }
                            >
                              <Eye size={14} />
                              <span>View</span>
                            </button>
                            <a
                              href={downloadUrl}
                              download={pdf.originalName}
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
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSelectedModule(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Module Modal */}
      {modalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-header">
              <h2 style={{ fontSize: "1.22rem", color: "var(--navy-950)" }}>
                {editingModule ? "Edit Module" : "Add New Module"}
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
                  <label htmlFor="module-title" className="form-label">
                    Module Title *
                  </label>
                  <input
                    id="module-title"
                    type="text"
                    className="form-input"
                    placeholder="Enter module title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="module-desc" className="form-label">
                    Description
                  </label>
                  <textarea
                    id="module-desc"
                    rows={4}
                    className="form-textarea"
                    placeholder="Enter module overview, topics covered, or notes..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                {editingModule && (editingModule.pdfs || []).length > 0 && (
                  <div className="form-group">
                    <span className="form-label">Existing Uploaded PDFs</span>
                    <div className="file-chip-list">
                      {editingModule.pdfs.map((pdf) => {
                        const marked = removePdfIds.includes(pdf._id);
                        return (
                          <div
                            key={pdf._id}
                            className="file-chip"
                            style={{ opacity: marked ? 0.5 : 1 }}
                          >
                            <div className="file-chip-meta">
                              <FileText size={17} color="#0284c7" />
                              <span
                                className="file-chip-name"
                                style={{ textDecoration: marked ? "line-through" : "none" }}
                              >
                                {pdf.originalName}
                              </span>
                            </div>
                            <button
                              type="button"
                              className={`btn btn-sm ${marked ? "btn-secondary" : "btn-danger"}`}
                              onClick={() => toggleRemoveExistingPdf(pdf._id)}
                            >
                              {marked ? "Keep" : "Remove"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <span className="form-label">Upload PDF Files (.pdf)</span>
                  <label
                    className="dropzone"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handlePdfSelection(e.dataTransfer.files);
                    }}
                  >
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      multiple
                      style={{ display: "none" }}
                      onChange={(e) => handlePdfSelection(e.target.files)}
                    />
                    <UploadCloud size={28} color="#0284c7" style={{ marginBottom: 8 }} />
                    <div style={{ fontWeight: 600, color: "var(--navy-900)", fontSize: "0.92rem" }}>
                      Click to select PDFs or drag &amp; drop here
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-subtle)", marginTop: 4 }}>
                      Supports multiple PDFs up to 25 MB each
                    </div>
                  </label>

                  {newPdfFiles.length > 0 && (
                    <div className="file-chip-list" style={{ marginTop: 8 }}>
                      {newPdfFiles.map((file, idx) => (
                        <div key={`${file.name}-${idx}`} className="file-chip">
                          <div className="file-chip-meta">
                            <FileText size={16} color="#0284c7" />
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
                              setNewPdfFiles((prev) => prev.filter((_, i) => i !== idx))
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
                    : editingModule
                    ? "Save Changes"
                    : "Create Module"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Module"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? All attached PDFs will also be permanently removed.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />

      <PdfViewerModal
        file={viewingPdf?.file}
        viewUrl={viewingPdf?.viewUrl}
        downloadUrl={viewingPdf?.downloadUrl}
        onClose={() => setViewingPdf(null)}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}
