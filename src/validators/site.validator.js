const mongoose = require("mongoose");
const { validateBody } = require("./common.validator");
const validateGeoPoint = require("../utils/validateGeoPoint");

const allowedUpdateFields = new Set([
  "name",
  "address",
  "secteur",
  "location",
]);

const reject = (res, message) =>
  res.status(400).json({ success: false, message });

function validateSiteId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return reject(res, "Identifiant de site invalide.");
  }

  return next();
}

function validateTextField(value, fieldName) {
  if (typeof value !== "string" || !value.trim()) {
    return `${fieldName} doit être une chaîne de caractères non vide.`;
  }

  return null;
}

function validateCreateSite(req, res, next) {
  const { name, address, secteur, location } = req.body;
  const textError = validateTextField(name, "Le nom") ||
    validateTextField(address, "L’adresse");
  if (textError) {
    return reject(res, textError);
  }

  if (!mongoose.isValidObjectId(secteur)) {
    return reject(res, "Un identifiant de secteur valide est obligatoire.");
  }

  const locationError = validateGeoPoint(location);
  if (locationError) {
    return reject(res, locationError);
  }

  return next();
}

function validateUpdateSite(req, res, next) {
  const updates = req.body;
  const fields = Object.keys(updates);

  if (fields.length === 0) {
    return reject(res, "Indiquez au moins un champ à modifier.");
  }

  const unsupportedField = fields.find((field) => !allowedUpdateFields.has(field));
  if (unsupportedField) {
    return reject(res, `Le champ « ${unsupportedField} » ne peut pas être modifié.`);
  }

  for (const [field, label] of [["name", "Le nom"], ["address", "L’adresse"]]) {
    if (Object.prototype.hasOwnProperty.call(updates, field)) {
      const textError = validateTextField(updates[field], label);
      if (textError) {
        return reject(res, textError);
      }
    }
  }

  if (
    Object.prototype.hasOwnProperty.call(updates, "secteur") &&
    !mongoose.isValidObjectId(updates.secteur)
  ) {
    return reject(res, "Un identifiant de secteur valide est obligatoire.");
  }

  if (Object.prototype.hasOwnProperty.call(updates, "location")) {
    const locationError = validateGeoPoint(updates.location);
    if (locationError) {
      return reject(res, locationError);
    }
  }

  return next();
}

module.exports = {
  validateBody,
  validateSiteId,
  validateCreateSite,
  validateUpdateSite,
};
