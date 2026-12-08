
const mongoose = require("mongoose");

const interventionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedTechnicien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Site",
      required: true,
    },

    assignmentDate: {
      type: Date,
      default: null,
    },

    startingDate: {
      type: Date,
      default: null,
    },

    endingDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Intervention = mongoose.model("Intervention", interventionSchema);

module.exports = Intervention;
