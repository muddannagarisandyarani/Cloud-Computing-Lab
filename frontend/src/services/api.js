const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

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
  const full = relativeUrl.startsWith("http") ? relativeUrl : buildUrl(relativeUrl);
  const params = new URLSearchParams();
  if (download) params.set("download", "1");
  if (name) params.set("name", name);
  const query = params.toString();
  return query ? `${full}?${query}` : full;
}

export const api = {
  async getHealth() {
    const res = await fetch(buildUrl("/api/health"));
    return handleResponse(res);
  },

  async getHomeSummary() {
    const res = await fetch(buildUrl("/api/home/summary"));
    return handleResponse(res);
  },

  async getModules() {
    const res = await fetch(buildUrl("/api/modules"));
    return handleResponse(res);
  },

  async createModule(formData) {
    const res = await fetch(buildUrl("/api/modules"), {
      method: "POST",
      body: formData,
    });
    return handleResponse(res);
  },

  async updateModule(id, formData) {
    const res = await fetch(buildUrl(`/api/modules/${id}`), {
      method: "PUT",
      body: formData,
    });
    return handleResponse(res);
  },

  async deleteModule(id) {
    const res = await fetch(buildUrl(`/api/modules/${id}`), {
      method: "DELETE",
    });
    return handleResponse(res);
  },

  async getExperiments() {
    const res = await fetch(buildUrl("/api/experiments"));
    return handleResponse(res);
  },

  async createExperiment(formData) {
    const res = await fetch(buildUrl("/api/experiments"), {
      method: "POST",
      body: formData,
    });
    return handleResponse(res);
  },

  async updateExperiment(id, formData) {
    const res = await fetch(buildUrl(`/api/experiments/${id}`), {
      method: "PUT",
      body: formData,
    });
    return handleResponse(res);
  },

  async deleteExperiment(id) {
    const res = await fetch(buildUrl(`/api/experiments/${id}`), {
      method: "DELETE",
    });
    return handleResponse(res);
  },
};
