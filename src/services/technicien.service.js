const User = require("../models/User");
const Intervention = require("../models/Intervention");
const createError = require("../utils/createError");
const { ACTIVE_INTERVENTION_STATUSES } = require("../constants/intervention");

const setPosition = async (technicianId, geoPoint) => {
  const technician = await User.findOneAndUpdate(
    { _id: technicianId, role: "technicien" },
    {
      $set: {
        geoPoint,
        positionUpdatedAt: new Date(),
      },
    },
    { new: true, runValidators: true }
  ).select("-password");

  if (!technician) {
    throw createError(404, "Technicien introuvable.");
  }

  return technician;
};

const setAvailability = async (technicianId, disponibilite) => {
  if (disponibilite) {
    const technician = await User.findOne({
      _id: technicianId,
      role: "technicien",
    }).select("geoPoint");

    if (!technician || !technician.geoPoint) {
      throw createError(409, "Indiquez votre position avant de vous déclarer disponible.");
    }

    const activeIntervention = await Intervention.exists({
      assignedTechnicien: technicianId,
      status: { $in: ACTIVE_INTERVENTION_STATUSES },
    });

    if (activeIntervention) {
      throw createError(409, "Vous ne pouvez pas vous déclarer disponible pendant une intervention en cours.");
    }
  }

  const technician = await User.findOneAndUpdate(
    { _id: technicianId, role: "technicien" },
    { $set: { disponibilite } },
    { new: true, runValidators: true }
  ).select("-password");

  if (!technician) {
    throw createError(404, "Technicien introuvable.");
  }

  return technician;
};

module.exports = { setPosition, setAvailability };
