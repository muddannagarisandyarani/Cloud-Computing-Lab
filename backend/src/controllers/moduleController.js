const Module = require("../models/Module");
const { DEFAULT_MODULES } = require("../data/defaultModules");
const { uploadBufferToGridFS, deleteFromGridFS } = require("../middleware/upload");

let seedingPromise = null;

async function ensureDefaultModulesSeeded() {
  if (seedingPromise) return seedingPromise;
  seedingPromise = (async () => {
    const count = await Module.countDocuments();
    if (count > 0) return;
    await Module.insertMany(DEFAULT_MODULES);
  })().finally(() => {
    seedingPromise = null;
  });
  return seedingPromise;
}

exports.ensureDefaultModulesSeeded = ensureDefaultModulesSeeded;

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

async function storeModulePdfs(files = []) {
  return Promise.all(files.map((file) => uploadBufferToGridFS(file, "modules")));
}

exports.getModules = async (_req, res, next) => {
  try {
    await ensureDefaultModulesSeeded();
    const modules = await Module.find().sort({ moduleNumber: 1, createdAt: -1 });
    res.json({ success: true, data: modules });
  } catch (err) {
    next(err);
  }
};

exports.getModuleById = async (req, res, next) => {
  try {
    const mod = await Module.findById(req.params.id);
    if (!mod) {
      return res.status(404).json({ success: false, message: "Module not found." });
    }
    res.json({ success: true, data: mod });
  } catch (err) {
    next(err);
  }
};

exports.createModule = async (req, res, next) => {
  let uploadedPdfs = [];
  try {
    const { title, description } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: "Module title is required." });
    }

    uploadedPdfs = await storeModulePdfs(req.files || []);
    const created = await Module.create({
      title: title.trim(),
      description: (description || "").trim(),
      pdfs: uploadedPdfs,
    });

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    await Promise.all(uploadedPdfs.map((p) => deleteFromGridFS(p.filename)));
    next(err);
  }
};

exports.updateModule = async (req, res, next) => {
  let uploadedPdfs = [];
  try {
    const mod = await Module.findById(req.params.id);
    if (!mod) {
      return res.status(404).json({ success: false, message: "Module not found." });
    }

    const { title, description, removePdfIds } = req.body;

    if (typeof title === "string") {
      if (!title.trim()) {
        return res.status(400).json({ success: false, message: "Module title cannot be empty." });
      }
      mod.title = title.trim();
    }

    if (typeof description === "string") {
      mod.description = description.trim();
    }

    const idsToRemove = new Set(parseJsonArray(removePdfIds).map(String));
    const toDeleteFilenames = [];
    if (idsToRemove.size > 0) {
      const remaining = [];
      for (const pdf of mod.pdfs) {
        if (idsToRemove.has(String(pdf._id))) {
          toDeleteFilenames.push(pdf.filename);
        } else {
          remaining.push(pdf);
        }
      }
      mod.pdfs = remaining;
    }

    uploadedPdfs = await storeModulePdfs(req.files || []);
    if (uploadedPdfs.length > 0) {
      mod.pdfs.push(...uploadedPdfs);
    }

    await mod.save();
    await Promise.all(toDeleteFilenames.map((name) => deleteFromGridFS(name)));

    res.json({ success: true, data: mod });
  } catch (err) {
    await Promise.all(uploadedPdfs.map((p) => deleteFromGridFS(p.filename)));
    next(err);
  }
};

exports.deleteModule = async (req, res, next) => {
  try {
    const mod = await Module.findByIdAndDelete(req.params.id);
    if (!mod) {
      return res.status(404).json({ success: false, message: "Module not found." });
    }

    await Promise.all((mod.pdfs || []).map((pdf) => deleteFromGridFS(pdf.filename)));

    res.json({ success: true, message: "Module deleted successfully." });
  } catch (err) {
    next(err);
  }
};
