  const mongoose = require("mongoose");
  const Intervention = require("../models/Intervention");
  const Note = require("../models/Note");
  const Site = require("../models/Site");
  const Secteur = require("../models/Secteur");
  const User = require("../models/User");
  const createError = require("../utils/createError");
  const {INTERVENTION_STATUS,
    ACTIVE_INTERVENTION_STATUSES} = require("../constants/intervention");

  const sameId = (left, right) =>
    String(left && left._id ? left._id : left) ===
    String(right && right._id ? right._id : right);

  const getInterventionForParticipant = async (id, user) => {
    const intervention = await Intervention.findById(id)
      .populate("site", "name address geoPoint")
      .populate("secteur", "name code active")
      .populate("assignedTechnicien", "name emailAddress")
      .populate("history.actor", "name role");

    if (!intervention) {
      throw createError(404, "Intervention introuvable.");
    }

    const isClient = user.role === "client" && sameId(intervention.createdBy, user._id);
    const isAssignedTechnician =
      user.role === "technicien" &&
      sameId(intervention.assignedTechnicien, user._id);

    if (!isClient && !isAssignedTechnician) {
      throw createError(404, "Intervention introuvable.");
    }

    const notes = await Note.find({ intervention: intervention._id })
      .populate("user", "name role")
      .sort({ createdAt: 1 });

    const result = intervention.toObject();
    result.notes = notes;
    return result;
  };

  const listInterventions = async (user, filters) => {
    const query = user.role === "client"
      ? { createdBy: user._id }
      : { assignedTechnicien: user._id };

    if (filters.status) query.status = filters.status;
    if (filters.secteur) query.secteur = filters.secteur;

    return Intervention.find(query)
      .populate("site", "name address")
      .populate("secteur", "name code active")
      .populate("assignedTechnicien", "name")
      .sort({ createdAt: -1 });
  };

  const createIntervention = async (clientId, { title, description, siteId }) => {
    const site = await Site.findOne({ _id: siteId, user: clientId });
    if (!site) {
      throw createError(404, "Site introuvable.");
    }

    const secteur = await Secteur.findOne({ _id: site.secteur, active: true });
    if (!secteur) {
      throw createError(409, "Le secteur du site est inactif.");
    }

    const now = new Date();
    const intervention = await Intervention.create({
      title: title.trim(),
      description: description.trim(),
      createdBy: clientId,
      site: site._id,
      secteur: secteur._id,
      location: site.geoPoint,
      status: INTERVENTION_STATUS.OPEN,
      history: [{
        status: INTERVENTION_STATUS.OPEN,
        actor: clientId,
        date: now,
      }],
    });

    return Intervention.findById(intervention._id)
      .populate("site", "name address")
      .populate("secteur", "name code active");
  };

  const ensureEligibleTechnician = async (technicianId) => {
    const technician = await User.findById(technicianId)
      .select("role disponibilite geoPoint positionUpdatedAt");

    if (!technician || technician.role !== "technicien") {
      throw createError(404, "Technicien introuvable.");
    }

    if (!technician.disponibilite || !technician.geoPoint) {
      throw createError(409, "Vous devez être disponible et partager votre position.");
    }

    const activeIntervention = await Intervention.exists({
      assignedTechnicien: technicianId,
      status: { $in: ACTIVE_INTERVENTION_STATUSES },
    });

    if (activeIntervention) {
      throw createError(409, "Vous avez déjà une intervention en cours.");
    }

    return technician;
  };

  const findNearbyInterventions = async (technicianId, radiusKm) => {
    const technician = await ensureEligibleTechnician(technicianId);

    return Intervention.aggregate([
      {
        $geoNear: {
          near: technician.geoPoint,
          key: "location",
          distanceField: "distanceMeters",
          maxDistance: radiusKm * 1000,
          spherical: true,
          query: {
            status: INTERVENTION_STATUS.OPEN,
            assignedTechnicien: null,
          },
        },
      },
      {
        $lookup: {
          from: Site.collection.name,
          localField: "site",
          foreignField: "_id",
          as: "site",
        },
      },
      { $unwind: "$site" },
      {
        $lookup: {
          from: Secteur.collection.name,
          localField: "secteur",
          foreignField: "_id",
          as: "secteur",
        },
      },
      { $unwind: "$secteur" },
      {
        $project: {
          _id: 1,
          title: 1,
          site: { _id: "$site._id", name: "$site.name" },
          secteur: {
            _id: "$secteur._id",
            name: "$secteur.name",
            code: "$secteur.code",
          },
          distanceKm: { $divide: ["$distanceMeters", 1000] },
        },
      },
      { $limit: 5 },
    ]);
  };

  const takeIntervention = async (interventionId, technicianId, radiusKm) => {
    const technician = await ensureEligibleTechnician(technicianId);
    const nearby = await Intervention.aggregate([
      {
        $geoNear: {
          near: technician.geoPoint,
          key: "location",
          distanceField: "distanceMeters",
          maxDistance: radiusKm * 1000,
          spherical: true,
          query: {
            _id: new mongoose.Types.ObjectId(interventionId),
            status: INTERVENTION_STATUS.OPEN,
            assignedTechnicien: null,
          },
        },
      },
      { $project: { _id: 1 } },
      { $limit: 1 },
    ]);

    if (nearby.length === 0) {
      throw createError(
        409,
        "L’intervention n’est plus disponible ou se trouve hors de votre rayon de recherche."
      );
    }

    const now = new Date();
    try {
      const intervention = await Intervention.findOneAndUpdate(
        {
          _id: interventionId,
          status: INTERVENTION_STATUS.OPEN,
          assignedTechnicien: null,
        },
        {
          $set: {
            assignedTechnicien: technicianId,
            assignmentDate: now,
            status: INTERVENTION_STATUS.ASSIGNED,
          },
          $push: {
            history: {
              status: INTERVENTION_STATUS.ASSIGNED,
              actor: technicianId,
              date: now,
            },
          },
        },
        { new: true, runValidators: true }
      );

      if (!intervention) {
        throw createError(409, "Cette intervention a déjà été prise en charge.");
      }

      return intervention;
    } catch (error) {
      if (error.code === 11000) {
        throw createError(409, "Vous avez déjà une intervention en cours.");
      }
      throw error;
    }
  };

  const changeInterventionStatus = async (id, technicianId, targetStatus) => {
    const expectedStatus =
      targetStatus === INTERVENTION_STATUS.IN_PROGRESS
        ? INTERVENTION_STATUS.ASSIGNED
        : INTERVENTION_STATUS.IN_PROGRESS;
    const current = await Intervention.findById(id);

    if (!current) {
      throw createError(404, "Intervention introuvable.");
    }
    if (!sameId(current.assignedTechnicien, technicianId)) {
      throw createError(403, "Seul le technicien assigné peut modifier cette intervention.");
    }
    if (current.status !== expectedStatus) {
      throw createError(409, "Cette transition de statut n’est pas autorisée.");
    }

    const now = new Date();
    const update = {
      $set: { status: targetStatus },
      $push: {
        history: { status: targetStatus, actor: technicianId, date: now },
      },
    };
    if (targetStatus === INTERVENTION_STATUS.IN_PROGRESS) {
      update.$set.startingDate = now;
    } else {
      update.$set.endingDate = now;
    }

    const intervention = await Intervention.findOneAndUpdate(
      { _id: id, assignedTechnicien: technicianId, status: expectedStatus },
      update,
      { new: true, runValidators: true }
    );

    if (!intervention) {
      throw createError(409, "Le statut a changé entre-temps. Rechargez la page et réessayez.");
    }

    return intervention;
  };

  const addNote = async (id, user, content) => {
    const intervention = await Intervention.findById(id);
    if (!intervention) {
      throw createError(404, "Intervention introuvable.");
    }

    const isClient = user.role === "client" && sameId(intervention.createdBy, user._id);
    const isAssignedTechnician =
      user.role === "technicien" &&
      sameId(intervention.assignedTechnicien, user._id);

    if (!isClient && !isAssignedTechnician) {
      throw createError(403, "Seul le client auteur ou le technicien assigné peut ajouter une note.");
    }
    if (intervention.status === INTERVENTION_STATUS.COMPLETED) {
      throw createError(409, "Impossible d’ajouter une note après la clôture de l’intervention.");
    }

    return Note.create({
      intervention: intervention._id,
      user: user._id,
      content: content.trim(),
    });
  };

  module.exports = {
    listInterventions,
    createIntervention,
    getInterventionForParticipant,
    findNearbyInterventions,
    takeIntervention,
    changeInterventionStatus,
    addNote,
  };
