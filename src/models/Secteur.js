
const mongoose = require("mongoose");

const secteurSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    active: {
      type: Boolean,
      default: true,
      required: true,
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
  },
  {
    timestamps: true,
  }
);


secteurSchema.index({ geoPoint: "2dsphere" });

const Secteur = mongoose.model("Secteur", secteurSchema);

module.exports = Secteur;
