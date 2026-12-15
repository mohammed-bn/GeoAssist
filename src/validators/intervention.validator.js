const mongoose = require("mongoose");
const { validateBody } = require("./common.validator");
const { INTERVENTION_STATUS } = require("../constants/intervention");

const allowedStatuses = new Set(Object.values(INTERVENTION_STATUS));
const reject = (res, message) =>
  res.status(400).json({ success: false, message });

function validateId(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return reject(res, "Identifiant d’intervention invalide.");
  }
  return next();
}

function validateCreateIntervention(req, res, next) {
  const { title, description, siteId } = req.body;
  if (typeof title !== "string" || !title.trim()) {
    return reject(res, "Le titre est obligatoire.");
  }
  if (typeof description !== "string" || !description.trim()) {
    return reject(res, "La description est obligatoire.");
  }
  if (!mongoose.isObjectIdOrHexString(siteId)) {
    return reject(res, "Un identifiant de site valide est obligatoire.");
  }
  return next();
}

function validateInterventionFilters(req, res, next) {
  const { status, secteur } = req.query;
  if (status !== undefined && !allowedStatuses.has(status)) {
    return reject(res, "Le filtre de statut de l’intervention est invalide.");
  }
  if (secteur !== undefined && !mongoose.isObjectIdOrHexString(secteur)) {
    return reject(res, "Le filtre d’identifiant du secteur est invalide.");
  }
  return next();
}

function validateRadius(req, res, next) {
  const value = req.method === "GET" ? req.query.radiusKm : req.body.radiusKm;
  const radiusKm = Number(value);
  if (
    value === undefined ||
    !Number.isFinite(radiusKm) ||
    radiusKm < 0.1 ||
    radiusKm > 50
  ) {
    return reject(res, "Le rayon doit être compris entre 0,1 et 50 km.");
  }
  req.radiusKm = radiusKm;
  return next();
}

function validateStatusUpdate(req, res, next) {
  const { status } = req.body;
  if (
    status !== INTERVENTION_STATUS.IN_PROGRESS &&
    status !== INTERVENTION_STATUS.COMPLETED
  ) {
    return reject(res, "Le statut doit être « en_cours » ou « terminee ».");
  }
  return next();
}

function validateNote(req, res, next) {
  const { content } = req.body;
  if (typeof content !== "string" || !content.trim()) {
    return reject(res, "Le contenu de la note est obligatoire.");
  }
  if (content.trim().length > 1000) {
    return reject(res, "Le contenu de la note ne peut pas dépasser 1 000 caractères.");
  }
  return next();
}

module.exports = {
  validateBody,
  validateId,
  validateCreateIntervention,
  validateInterventionFilters,
  validateRadius,
  validateStatusUpdate,
  validateNote,
};
