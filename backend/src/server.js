require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { connectDB, getDbStatus } = require("./config/db");
const { errorHandler } = require("./middleware/errorHandler");

const moduleRoutes = require("./routes/moduleRoutes");
const experimentRoutes = require("./routes/experimentRoutes");
const homeRoutes = require("./routes/homeRoutes");
const fileRoutes = require("./routes/fileRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
    xFrameOptions: false,
  })
);

function getAllowedOrigins() {
  const raw = process.env.CLIENT_URL || "";
  const configured = raw
    .split(",")
    .map((u) => u.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  if (process.env.NODE_ENV !== "production") {
    configured.push("http://localhost:5173", "http://127.0.0.1:5173");
  }

  return new Set(configured);
}

const allowedOrigins = getAllowedOrigins();

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (allowedOrigins.size === 0 || allowedOrigins.has(normalized)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.get("/api/health", (_req, res) => {
  const db = getDbStatus();
  res.json({
    success: true,
    status: "ok",
    db,
  });
});

app.use("/api/home", homeRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/experiments", experimentRoutes);
app.use("/api/files", fileRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: "API endpoint not found." });
});

app.use(errorHandler);

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[Server] Cloud Computing Lab Portal API listening on port ${PORT}`);
  });
}

startServer();
