const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    emailAddress: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Veuillez saisir une adresse email valide.",
      ],
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
    },

    role: {
      type: String,
      enum: ["client", "technicien"],
      required: true,
    },

    disponibilite: {
      type: Boolean,
      required: function () {
        return this.role === "technicien";
      },
      default: function () {
        return this.role === "technicien" ? false : undefined;
      },
    },

    geoPoint: {
      type: {
        type: String,
        enum: ["Point"],
        required: function () {
          return this.role === "technicien";
        },
      },

      coordinates: {
        type: [Number],
        required: function () {
          return this.role === "technicien";
        },

        validate: {
          validator: function (coordinates) {
            if (!coordinates) return false;

            return (
              coordinates.length === 2 &&
              coordinates.every(Number.isFinite) &&
              coordinates[0] >= -180 &&
              coordinates[0] <= 180 &&
              coordinates[1] >= -90 &&
              coordinates[1] <= 90
            );
          },
          message:
            "Les coordonnées doivent être [longitude, latitude] valides.",
        },
      },

    },

    positionUpdatedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);
userSchema.index({ geoPoint: "2dsphere" });
module.exports = mongoose.model("User", userSchema);
