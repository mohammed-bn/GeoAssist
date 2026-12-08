
const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    sujet: {
      type: String,
      required: true,
      trim: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

    intervention: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Intervention",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Note = mongoose.model("Note", noteSchema);

module.exports = Note;
