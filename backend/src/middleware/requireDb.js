const { getDbStatus } = require("../config/db");

function requireDb(_req, res, next) {
  const status = getDbStatus();
  if (!status.connected) {
    return res.status(503).json({
      success: false,
      code: "DB_NOT_CONNECTED",
      message: status.configured
        ? "MongoDB Atlas is currently unreachable. Please check your connection string and network access."
        : "MongoDB Atlas is not configured. Add your MONGODB_URI in backend/.env and restart the server.",
      details: status.error,
    });
  }
  next();
}

module.exports = { requireDb };
