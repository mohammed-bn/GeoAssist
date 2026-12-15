
const mongoose = require("mongoose");
const {INTERVENTION_STATUS,ACTIVE_INTERVENTION_STATUSES,} = require("../constants/intervention");

const historySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: Object.values(INTERVENTION_STATUS),
      required: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
  },
  { _id: false }
);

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

    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Secteur",
      required: true,
    },

    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (coordinates) =>
            Array.isArray(coordinates) &&
            coordinates.length === 2 &&
            coordinates.every(Number.isFinite) &&
            coordinates[0] >= -180 &&
            coordinates[0] <= 180 &&
            coordinates[1] >= -90 &&
            coordinates[1] <= 90,
          message: "Les coordonnées doivent être valides au format [longitude, latitude].",
        },
      },
    },

    assignedTechnicien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    status: {
      type: String,
      enum: Object.values(INTERVENTION_STATUS),
      default: INTERVENTION_STATUS.OPEN,
      required: true,
    },

    history: {
      type: [historySchema],
      default: [],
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

interventionSchema.index({ location: "2dsphere" });
interventionSchema.index({
  createdBy: 1,
  status: 1,
  secteur: 1,
  createdAt: -1,
});
interventionSchema.index(
  { assignedTechnicien: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ACTIVE_INTERVENTION_STATUSES },
      assignedTechnicien: { $type: "objectId" },
    },
  }
);

const Intervention = mongoose.model("Intervention", interventionSchema);

module.exports = Intervention;
