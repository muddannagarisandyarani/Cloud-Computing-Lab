const mongoose = require("mongoose");
const { Readable } = require("stream");
const multer = require("multer");
const path = require("path");

const BUCKET_NAME = "lab_files";

function getGridFSBucket() {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    throw new Error("MongoDB connection is not ready for GridFS storage.");
  }
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: BUCKET_NAME,
  });
}

function sanitizeFilename(name) {
  const ext = path.extname(name || "");
  const base = path
    .basename(name || "file", ext)
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 60);
  const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
  return `${unique}-${base || "file"}${ext.toLowerCase()}`;
}

function uploadBufferToGridFS(file, folder) {
  return new Promise((resolve, reject) => {
    try {
      const bucket = getGridFSBucket();
      const storedFilename = sanitizeFilename(file.originalname);
      const uploadStream = bucket.openUploadStream(storedFilename, {
        contentType: file.mimetype || "application/octet-stream",
        metadata: {
          folder,
          originalName: file.originalname,
          size: file.size,
        },
      });

      const readable = Readable.from(file.buffer);
      readable
        .pipe(uploadStream)
        .on("error", reject)
        .on("finish", () => {
          resolve({
            gridFsId: String(uploadStream.id),
            filename: storedFilename,
            originalName: file.originalname,
            mimetype: file.mimetype || "application/octet-stream",
            size: file.size,
            url: `/api/files/${folder}/${encodeURIComponent(storedFilename)}`,
          });
        });
    } catch (err) {
      reject(err);
    }
  });
}

async function deleteFromGridFS(filenameOrId) {
  if (!filenameOrId) return;
  try {
    const bucket = getGridFSBucket();
    if (mongoose.Types.ObjectId.isValid(filenameOrId)) {
      await bucket.delete(new mongoose.Types.ObjectId(filenameOrId));
      return;
    }
    const files = await bucket.find({ filename: path.basename(filenameOrId) }).toArray();
    for (const f of files) {
      await bucket.delete(f._id);
    }
  } catch (err) {
    console.error(`[GridFS] Failed to delete ${filenameOrId}:`, err.message);
  }
}

const pdfFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (file.mimetype === "application/pdf" || ext === ".pdf") {
    cb(null, true);
  } else {
    const err = new Error("Only PDF files (.pdf) are allowed for modules.");
    err.statusCode = 400;
    cb(err, false);
  }
};

const experimentFileFilter = (_req, file, cb) => {
  const blockedExts = new Set([".exe", ".bat", ".cmd", ".msi", ".dll", ".sh"]);
  const ext = path.extname(file.originalname).toLowerCase();
  if (blockedExts.has(ext)) {
    const err = new Error(`File type ${ext} is not allowed for security reasons.`);
    err.statusCode = 400;
    cb(err, false);
  } else {
    cb(null, true);
  }
};

const moduleUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter: pdfFilter,
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 10,
  },
});

const experimentUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter: experimentFileFilter,
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 15,
  },
});

module.exports = {
  getGridFSBucket,
  uploadBufferToGridFS,
  deleteFromGridFS,
  moduleUpload,
  experimentUpload,
};
