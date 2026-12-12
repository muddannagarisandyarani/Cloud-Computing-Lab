import { localLabStore } from "../utils/localLabStore";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
const USE_LOCAL_STORE = import.meta.env.PROD && !API_BASE;

function buildUrl(path) {
  if (!path.startsWith("/")) return `${API_BASE}/${path}`;
  return `${API_BASE}${path}`;
}

async function handleResponse(res) {
  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const error = new Error(
      payload?.message || `Request failed with status ${res.status}`
    );
    error.status = res.status;
    error.code = payload?.code;
    error.details = payload?.details;
    throw error;
  }

  return payload;
}

export function getFileUrl(relativeUrl, { download = false, name = "" } = {}) {
  if (!relativeUrl) return "";
  if (relativeUrl.startsWith("blob:") || relativeUrl.startsWith("data:")) {
    return relativeUrl;
  }
  const full = relativeUrl.startsWith("http") ? relativeUrl : buildUrl(relativeUrl);
  const params = new URLSearchParams();
  if (download) params.set("download", "1");
  if (name) params.set("name", name);
  const query = params.toString();
  return query ? `${full}?${query}` : full;
}

export const api = {
  async getHealth() {
    if (USE_LOCAL_STORE) return localLabStore.getHealth();
    const res = await fetch(buildUrl("/api/health"));
    return handleResponse(res);
  },

  async getHomeSummary() {
    if (USE_LOCAL_STORE) return localLabStore.getHomeSummary();
    const res = await fetch(buildUrl("/api/home/summary"));
    return handleResponse(res);
  },

  async getModules() {
    if (USE_LOCAL_STORE) return localLabStore.getModules();
    const res = await fetch(buildUrl("/api/modules"));
    return handleResponse(res);
  },

  async createModule(formData) {
    if (USE_LOCAL_STORE) return localLabStore.createModule(formData);
    const res = await fetch(buildUrl("/api/modules"), {
      method: "POST",
      body: formData,
    });
    return handleResponse(res);
  },

  async updateModule(id, formData) {
    if (USE_LOCAL_STORE) return localLabStore.updateModule(id, formData);
    const res = await fetch(buildUrl(`/api/modules/${id}`), {
      method: "PUT",
      body: formData,
    });
    return handleResponse(res);
  },

  async deleteModule(id) {
    if (USE_LOCAL_STORE) return localLabStore.deleteModule(id);
    const res = await fetch(buildUrl(`/api/modules/${id}`), {
      method: "DELETE",
    });
    return handleResponse(res);
  },

  async getExperiments() {
    if (USE_LOCAL_STORE) return localLabStore.getExperiments();
    const res = await fetch(buildUrl("/api/experiments"));
    return handleResponse(res);
  },

  async createExperiment(formData) {
    if (USE_LOCAL_STORE) return localLabStore.createExperiment(formData);
    const res = await fetch(buildUrl("/api/experiments"), {
      method: "POST",
      body: formData,
    });
    return handleResponse(res);
  },

  async updateExperiment(id, formData) {
    if (USE_LOCAL_STORE) return localLabStore.updateExperiment(id, formData);
    const res = await fetch(buildUrl(`/api/experiments/${id}`), {
      method: "PUT",
      body: formData,
    });
    return handleResponse(res);
  },

  async deleteExperiment(id) {
    if (USE_LOCAL_STORE) return localLabStore.deleteExperiment(id);
    const res = await fetch(buildUrl(`/api/experiments/${id}`), {
      method: "DELETE",
    });
    return handleResponse(res);
  },
};
