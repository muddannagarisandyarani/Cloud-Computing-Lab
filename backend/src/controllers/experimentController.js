const Experiment = require("../models/Experiment");
const { uploadBufferToGridFS, deleteFromGridFS } = require("../middleware/upload");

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

function sanitizeSubExperiments(raw) {
  const list = parseJsonArray(raw);
  return list
    .filter((item) => item && typeof item.title === "string" && item.title.trim())
    .map((item) => ({
      ...(item._id ? { _id: item._id } : {}),
      title: item.title.trim(),
      description: typeof item.description === "string" ? item.description.trim() : "",
      language: typeof item.language === "string" && item.language.trim() ? item.language.trim() : "python",
      programCode: typeof item.programCode === "string" ? item.programCode : "",
      output: typeof item.output === "string" ? item.output : "",
    }));
}

async function storeExperimentFiles(files = []) {
  return Promise.all(files.map((file) => uploadBufferToGridFS(file, "experiments")));
}

exports.getExperiments = async (_req, res, next) => {
  try {
    const experiments = await Experiment.find().sort({ createdAt: -1 });
    res.json({ success: true, data: experiments });
  } catch (err) {
    next(err);
  }
};

exports.getExperimentById = async (req, res, next) => {
  try {
    const experiment = await Experiment.findById(req.params.id);
    if (!experiment) {
      return res.status(404).json({ success: false, message: "Experiment not found." });
    }
    res.json({ success: true, data: experiment });
  } catch (err) {
    next(err);
  }
};

exports.createExperiment = async (req, res, next) => {
  let uploadedFiles = [];
  try {
    const { title, description, language, programCode, output, subExperiments } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: "Experiment title is required." });
    }

    uploadedFiles = await storeExperimentFiles(req.files || []);
    const created = await Experiment.create({
      title: title.trim(),
      description: (description || "").trim(),
      language: (language || "python").trim(),
      programCode: typeof programCode === "string" ? programCode : "",
      output: typeof output === "string" ? output : "",
      subExperiments: sanitizeSubExperiments(subExperiments),
      files: uploadedFiles,
    });

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    await Promise.all(uploadedFiles.map((f) => deleteFromGridFS(f.filename)));
    next(err);
  }
};

exports.updateExperiment = async (req, res, next) => {
  let uploadedFiles = [];
  try {
    const experiment = await Experiment.findById(req.params.id);
    if (!experiment) {
      return res.status(404).json({ success: false, message: "Experiment not found." });
    }

    const { title, description, language, programCode, output, subExperiments, removeFileIds } = req.body;

    if (typeof title === "string") {
      if (!title.trim()) {
        return res.status(400).json({ success: false, message: "Experiment title cannot be empty." });
      }
      experiment.title = title.trim();
    }

    if (typeof description === "string") experiment.description = description.trim();
    if (typeof language === "string" && language.trim()) experiment.language = language.trim();
    if (typeof programCode === "string") experiment.programCode = programCode;
    if (typeof output === "string") experiment.output = output;
    if (subExperiments !== undefined) {
      experiment.subExperiments = sanitizeSubExperiments(subExperiments);
    }

    const idsToRemove = new Set(parseJsonArray(removeFileIds).map(String));
    const toDeleteFilenames = [];
    if (idsToRemove.size > 0) {
      const remaining = [];
      for (const file of experiment.files) {
        if (idsToRemove.has(String(file._id))) {
          toDeleteFilenames.push(file.filename);
        } else {
          remaining.push(file);
        }
      }
      experiment.files = remaining;
    }

    uploadedFiles = await storeExperimentFiles(req.files || []);
    if (uploadedFiles.length > 0) {
      experiment.files.push(...uploadedFiles);
    }

    await experiment.save();
    await Promise.all(toDeleteFilenames.map((name) => deleteFromGridFS(name)));

    res.json({ success: true, data: experiment });
  } catch (err) {
    await Promise.all(uploadedFiles.map((f) => deleteFromGridFS(f.filename)));
    next(err);
  }
};

exports.deleteExperiment = async (req, res, next) => {
  try {
    const experiment = await Experiment.findByIdAndDelete(req.params.id);
    if (!experiment) {
      return res.status(404).json({ success: false, message: "Experiment not found." });
    }

    await Promise.all((experiment.files || []).map((file) => deleteFromGridFS(file.filename)));

    res.json({ success: true, message: "Experiment deleted successfully." });
  } catch (err) {
    next(err);
  }
};
