
const mongoose = require("mongoose");

const siteSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    geoPoint: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },

      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: function (coordinates) {
            return (
              Array.isArray(coordinates) &&
              coordinates.length === 2 &&
              coordinates.every(Number.isFinite) &&
              coordinates[0] >= -180 &&
              coordinates[0] <= 180 &&
              coordinates[1] >= -90 &&
              coordinates[1] <= 90
            );
          },
          message: "Coordonnées invalides : [longitude, latitude].",
        },
      },
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Secteur",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

siteSchema.index({ geoPoint: "2dsphere" });

const Site = mongoose.model("Site", siteSchema);

module.exports = Site;
