const express = require("express");
const path = require("path");
const { requireDb } = require("../middleware/requireDb");
const { getGridFSBucket } = require("../middleware/upload");

const router = express.Router();

router.get("/:folder/:filename", requireDb, async (req, res, next) => {
  try {
    const { folder, filename } = req.params;
    if (folder !== "modules" && folder !== "experiments") {
      return res.status(400).json({ success: false, message: "Invalid file category." });
    }

    const safeFilename = path.basename(filename);
    const bucket = getGridFSBucket();
    const files = await bucket.find({ filename: safeFilename }).limit(1).toArray();

    if (!files || files.length === 0) {
      return res.status(404).json({ success: false, message: "Requested file was not found." });
    }

    const fileDoc = files[0];
    const isDownload = req.query.download === "1" || req.query.download === "true";
    const downloadName =
      typeof req.query.name === "string" && req.query.name.trim()
        ? path.basename(req.query.name.trim())
        : fileDoc.metadata?.originalName || safeFilename;

    const cleanName = downloadName.replace(/"/g, "");
    res.setHeader(
      "Content-Type",
      fileDoc.contentType || (folder === "modules" ? "application/pdf" : "application/octet-stream")
    );
    if (typeof fileDoc.length === "number") {
      res.setHeader("Content-Length", String(fileDoc.length));
    }
    res.setHeader(
      "Content-Disposition",
      `${isDownload ? "attachment" : "inline"}; filename="${cleanName}"`
    );

    const downloadStream = bucket.openDownloadStream(fileDoc._id);
    downloadStream.on("error", next);
    downloadStream.pipe(res);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
