const express = require("express");
const { requireDb } = require("../middleware/requireDb");
const { moduleUpload } = require("../middleware/upload");
const {
  getModules,
  getModuleById,
  createModule,
  updateModule,
  deleteModule,
} = require("../controllers/moduleController");

const router = express.Router();

router.use(requireDb);

router.get("/", getModules);
router.get("/:id", getModuleById);
router.post("/", moduleUpload.array("pdfs", 10), createModule);
router.put("/:id", moduleUpload.array("pdfs", 10), updateModule);
router.delete("/:id", deleteModule);

module.exports = router;
