const mongoose = require("mongoose");

const pdfFileSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimetype: { type: String, default: "application/pdf" },
    size: { type: Number, default: 0 },
    url: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const syllabusItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    subitems: { type: [String], default: [] },
  },
  { _id: false }
);

const syllabusSectionSchema = new mongoose.Schema(
  {
    heading: { type: String, required: true, trim: true },
    items: { type: [syllabusItemSchema], default: [] },
  },
  { _id: false }
);

const moduleSchema = new mongoose.Schema(
  {
    moduleNumber: {
      type: Number,
      default: null,
    },
    periods: {
      type: String,
      default: "",
      trim: true,
    },
    title: {
      type: String,
      required: [true, "Module title is required"],
      trim: true,
      maxlength: [200, "Module title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [4000, "Module description cannot exceed 4000 characters"],
    },
    syllabus: {
      type: [syllabusSectionSchema],
      default: [],
    },
    pdfs: {
      type: [pdfFileSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Module", moduleSchema);
