const mongoose = require("mongoose");

const attachmentSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimetype: { type: String, default: "application/octet-stream" },
    size: { type: Number, default: 0 },
    url: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const subExperimentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Sub-experiment title is required"],
      trim: true,
      maxlength: [200, "Sub-experiment title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    language: {
      type: String,
      default: "python",
      trim: true,
    },
    programCode: {
      type: String,
      default: "",
    },
    output: {
      type: String,
      default: "",
    },
  },
  { _id: true }
);

const experimentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Experiment title is required"],
      trim: true,
      maxlength: [200, "Experiment title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [4000, "Experiment description cannot exceed 4000 characters"],
    },
    language: {
      type: String,
      default: "python",
      trim: true,
    },
    programCode: {
      type: String,
      default: "",
    },
    output: {
      type: String,
      default: "",
    },
    subExperiments: {
      type: [subExperimentSchema],
      default: [],
    },
    files: {
      type: [attachmentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Experiment", experimentSchema);
