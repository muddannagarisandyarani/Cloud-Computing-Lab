import { DEFAULT_MODULES } from "../data/defaultModules";

const DB_NAME = "cloud_computing_lab_portal_v1";
const DB_VERSION = 1;
const STORE_MODULES = "modules";
const STORE_EXPERIMENTS = "experiments";
const STORE_FILES = "files";
const SEED_FLAG_KEY = "cc_lab_default_modules_seeded_v1";

const blobUrlCache = new Map();

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_MODULES)) {
        db.createObjectStore(STORE_MODULES, { keyPath: "_id" });
      }
      if (!db.objectStoreNames.contains(STORE_EXPERIMENTS)) {
        db.createObjectStore(STORE_EXPERIMENTS, { keyPath: "_id" });
      }
      if (!db.objectStoreNames.contains(STORE_FILES)) {
        db.createObjectStore(STORE_FILES, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Failed to open IndexedDB."));
  });
}

function txPromise(storeName, mode, runner) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const result = runner(store);
        tx.oncomplete = () => {
          db.close();
          resolve(result?.result);
        };
        tx.onerror = () => {
          db.close();
          reject(tx.error || new Error("IndexedDB transaction failed."));
        };
      })
  );
}

function getAllRecords(storeName) {
  return txPromise(storeName, "readonly", (store) => store.getAll()).then((items) =>
    (items || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  );
}

function getRecord(storeName, id) {
  return txPromise(storeName, "readonly", (store) => store.get(id));
}

function putRecord(storeName, value) {
  return txPromise(storeName, "readwrite", (store) => store.put(value));
}

function deleteRecord(storeName, id) {
  return txPromise(storeName, "readwrite", (store) => store.delete(id));
}

function makeId(prefix = "id") {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

async function saveFilesToStore(fileList = []) {
  const savedMeta = [];
  for (const file of fileList) {
    if (!(file instanceof Blob)) continue;
    const id = makeId("file");
    const buffer = await file.arrayBuffer();
    const mimetype = file.type || "application/octet-stream";
    await putRecord(STORE_FILES, {
      id,
      name: file.name,
      mimetype,
      size: file.size,
      buffer,
    });
    const blobUrl = URL.createObjectURL(new Blob([buffer], { type: mimetype }));
    blobUrlCache.set(id, blobUrl);
    savedMeta.push({
      _id: id,
      filename: id,
      originalName: file.name,
      mimetype,
      size: file.size,
      url: `idb://${id}`,
      uploadedAt: new Date().toISOString(),
    });
  }
  return savedMeta;
}

async function hydrateFileUrls(items = [], fieldName) {
  const hydrated = [];
  for (const item of items) {
    const files = item[fieldName] || [];
    const nextFiles = [];
    for (const f of files) {
      const id = f._id || f.filename;
      let resolvedUrl = blobUrlCache.get(id);
      if (!resolvedUrl && id) {
        const stored = await getRecord(STORE_FILES, id);
        if (stored?.buffer) {
          resolvedUrl = URL.createObjectURL(
            new Blob([stored.buffer], { type: stored.mimetype || f.mimetype })
          );
          blobUrlCache.set(id, resolvedUrl);
        }
      }
      nextFiles.push({
        ...f,
        url: resolvedUrl || f.url,
      });
    }
    hydrated.push({
      ...item,
      [fieldName]: nextFiles,
    });
  }
  return hydrated;
}

function parseJsonArray(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function sortModules(items = []) {
  return [...items].sort((a, b) => {
    const aNum = typeof a.moduleNumber === "number" ? a.moduleNumber : Number.POSITIVE_INFINITY;
    const bNum = typeof b.moduleNumber === "number" ? b.moduleNumber : Number.POSITIVE_INFINITY;
    if (aNum !== bNum) return aNum - bNum;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
}

let seedPromise = null;

async function ensureDefaultModulesSeeded() {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    const existing = await getAllRecords(STORE_MODULES);
    const alreadySeeded =
      typeof localStorage !== "undefined" && localStorage.getItem(SEED_FLAG_KEY) === "1";

    // Only skip if already seeded AND at least one module exists in IndexedDB
    if (alreadySeeded && existing.length > 0) return;

    const byId = new Map(existing.map((m) => [m._id, m]));

    for (const def of DEFAULT_MODULES) {
      if (byId.has(def._id)) continue;
      const matchByNumber = existing.find((m) => {
        if (m.moduleNumber === def.moduleNumber) return true;
        const titleLower = (m.title || "").toLowerCase();
        return (
          titleLower.includes(`module ${def.moduleNumber}`) ||
          titleLower.includes(`module-${def.moduleNumber}`) ||
          titleLower.includes(def.title.toLowerCase())
        );
      });

      if (matchByNumber) {
        if (!Array.isArray(matchByNumber.syllabus) || matchByNumber.syllabus.length === 0) {
          await putRecord(STORE_MODULES, {
            ...matchByNumber,
            moduleNumber: matchByNumber.moduleNumber || def.moduleNumber,
            periods: matchByNumber.periods || def.periods,
            syllabus: def.syllabus,
          });
        }
      } else {
        await putRecord(STORE_MODULES, { ...def });
      }
    }

    if (typeof localStorage !== "undefined") {
      localStorage.setItem(SEED_FLAG_KEY, "1");
    }
  })().finally(() => {
    seedPromise = null;
  });
  return seedPromise;
}

export const localLabStore = {
  async getHealth() {
    return {
      success: true,
      status: "ok",
      db: {
        connected: true,
        state: "browser_storage",
        label: "Browser Storage",
      },
    };
  },

  async getHomeSummary() {
    await ensureDefaultModulesSeeded();
    const [modules, experiments] = await Promise.all([
      getAllRecords(STORE_MODULES),
      getAllRecords(STORE_EXPERIMENTS),
    ]);
    return {
      success: true,
      data: {
        totalModules: modules.length,
        totalExperiments: experiments.length,
        recentModules: sortModules(modules).slice(0, 4),
        recentExperiments: experiments.slice(0, 4),
      },
    };
  },

  async getModules() {
    await ensureDefaultModulesSeeded();
    const raw = await getAllRecords(STORE_MODULES);
    const data = await hydrateFileUrls(sortModules(raw), "pdfs");
    return { success: true, data };
  },

  async createModule(formData) {
    const title = String(formData.get("title") || "").trim();
    const description = String(formData.get("description") || "").trim();
    if (!title) throw new Error("Module title is required.");

    const files = formData.getAll("pdfs");
    const pdfs = await saveFilesToStore(files);
    const now = new Date().toISOString();
    const doc = {
      _id: makeId("mod"),
      title,
      description,
      pdfs,
      createdAt: now,
      updatedAt: now,
    };
    await putRecord(STORE_MODULES, doc);
    const [hydrated] = await hydrateFileUrls([doc], "pdfs");
    return { success: true, data: hydrated };
  },

  async updateModule(id, formData) {
    const existing = await getRecord(STORE_MODULES, id);
    if (!existing) throw new Error("Module not found.");

    const title = String(formData.get("title") || existing.title).trim();
    const description = String(formData.get("description") ?? existing.description).trim();
    if (!title) throw new Error("Module title cannot be empty.");

    const removeIds = new Set(parseJsonArray(formData.get("removePdfIds")).map(String));
    const kept = [];
    for (const pdf of existing.pdfs || []) {
      if (removeIds.has(String(pdf._id))) {
        await deleteRecord(STORE_FILES, pdf._id);
      } else {
        kept.push(pdf);
      }
    }

    const added = await saveFilesToStore(formData.getAll("pdfs"));
    const updated = {
      ...existing,
      title,
      description,
      pdfs: [...kept, ...added],
      updatedAt: new Date().toISOString(),
    };
    await putRecord(STORE_MODULES, updated);
    const [hydrated] = await hydrateFileUrls([updated], "pdfs");
    return { success: true, data: hydrated };
  },

  async deleteModule(id) {
    const existing = await getRecord(STORE_MODULES, id);
    if (existing) {
      for (const pdf of existing.pdfs || []) {
        await deleteRecord(STORE_FILES, pdf._id);
      }
      await deleteRecord(STORE_MODULES, id);
    }
    return { success: true, message: "Module deleted successfully." };
  },

  async getExperiments() {
    const raw = await getAllRecords(STORE_EXPERIMENTS);
    const data = await hydrateFileUrls(raw, "files");
    return { success: true, data };
  },

  async createExperiment(formData) {
    const title = String(formData.get("title") || "").trim();
    if (!title) throw new Error("Experiment title is required.");

    const files = await saveFilesToStore(formData.getAll("files"));
    const subExperiments = parseJsonArray(formData.get("subExperiments")).map((s) => ({
      _id: s._id || makeId("sub"),
      title: String(s.title || "").trim(),
      description: String(s.description || "").trim(),
      language: String(s.language || "python"),
      programCode: String(s.programCode || ""),
      output: String(s.output || ""),
    }));

    const now = new Date().toISOString();
    const doc = {
      _id: makeId("exp"),
      title,
      description: String(formData.get("description") || "").trim(),
      language: String(formData.get("language") || "python"),
      programCode: String(formData.get("programCode") || ""),
      output: String(formData.get("output") || ""),
      subExperiments,
      files,
      createdAt: now,
      updatedAt: now,
    };
    await putRecord(STORE_EXPERIMENTS, doc);
    const [hydrated] = await hydrateFileUrls([doc], "files");
    return { success: true, data: hydrated };
  },

  async updateExperiment(id, formData) {
    const existing = await getRecord(STORE_EXPERIMENTS, id);
    if (!existing) throw new Error("Experiment not found.");

    const title = String(formData.get("title") || existing.title).trim();
    if (!title) throw new Error("Experiment title cannot be empty.");

    const removeIds = new Set(parseJsonArray(formData.get("removeFileIds")).map(String));
    const kept = [];
    for (const file of existing.files || []) {
      if (removeIds.has(String(file._id))) {
        await deleteRecord(STORE_FILES, file._id);
      } else {
        kept.push(file);
      }
    }

    const added = await saveFilesToStore(formData.getAll("files"));
    const subExperiments = parseJsonArray(formData.get("subExperiments")).map((s) => ({
      _id: s._id || makeId("sub"),
      title: String(s.title || "").trim(),
      description: String(s.description || "").trim(),
      language: String(s.language || "python"),
      programCode: String(s.programCode || ""),
      output: String(s.output || ""),
    }));

    const updated = {
      ...existing,
      title,
      description: String(formData.get("description") ?? existing.description).trim(),
      language: String(formData.get("language") || existing.language || "python"),
      programCode: String(formData.get("programCode") ?? existing.programCode ?? ""),
      output: String(formData.get("output") ?? existing.output ?? ""),
      subExperiments,
      files: [...kept, ...added],
      updatedAt: new Date().toISOString(),
    };
    await putRecord(STORE_EXPERIMENTS, updated);
    const [hydrated] = await hydrateFileUrls([updated], "files");
    return { success: true, data: hydrated };
  },

  async deleteExperiment(id) {
    const existing = await getRecord(STORE_EXPERIMENTS, id);
    if (existing) {
      for (const file of existing.files || []) {
        await deleteRecord(STORE_FILES, file._id);
      }
      await deleteRecord(STORE_EXPERIMENTS, id);
    }
    return { success: true, message: "Experiment deleted successfully." };
  },
};
