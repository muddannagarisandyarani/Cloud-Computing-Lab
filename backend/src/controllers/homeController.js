const Module = require("../models/Module");
const Experiment = require("../models/Experiment");
const { ensureDefaultModulesSeeded } = require("./moduleController");

exports.getHomeSummary = async (_req, res, next) => {
  try {
    await ensureDefaultModulesSeeded();
    const [totalModules, totalExperiments, recentModules, recentExperiments] = await Promise.all([
      Module.countDocuments(),
      Experiment.countDocuments(),
      Module.find().sort({ moduleNumber: 1, createdAt: -1 }).limit(4).select("moduleNumber periods title description pdfs createdAt"),
      Experiment.find()
        .sort({ createdAt: -1 })
        .limit(4)
        .select("title description language subExperiments files createdAt"),
    ]);

    res.json({
      success: true,
      data: {
        totalModules,
        totalExperiments,
        recentModules,
        recentExperiments,
      },
    });
  } catch (err) {
    next(err);
  }
};
