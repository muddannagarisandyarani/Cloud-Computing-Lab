const express = require("express");
const { requireDb } = require("../middleware/requireDb");
const { getHomeSummary } = require("../controllers/homeController");

const router = express.Router();

router.get("/summary", requireDb, getHomeSummary);

module.exports = router;
