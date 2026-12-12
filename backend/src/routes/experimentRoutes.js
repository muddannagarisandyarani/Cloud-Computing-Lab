const express = require("express");
const { requireDb } = require("../middleware/requireDb");
const { experimentUpload } = require("../middleware/upload");
const {
  getExperiments,
  getExperimentById,
  createExperiment,
  updateExperiment,
  deleteExperiment,
} = require("../controllers/experimentController");

const router = express.Router();

router.use(requireDb);

router.get("/", getExperiments);
router.get("/:id", getExperimentById);
router.post("/", experimentUpload.array("files", 15), createExperiment);
router.put("/:id", experimentUpload.array("files", 15), updateExperiment);
router.delete("/:id", deleteExperiment);

module.exports = router;
