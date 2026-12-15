const validateGeoPoint = require("../utils/validateGeoPoint");
const reject = (res, message) =>
  res.status(400).json({ success: false, message });

function validatePosition(req, res, next) {
  const error = validateGeoPoint(req.body.geoPoint);
  if (error) {
    return reject(res, error);
  }
  return next();
}

function validateAvailability(req, res, next) {
  if (typeof req.body.disponibilite !== "boolean") {
    return reject(res, "Le champ « disponibilite » doit être une valeur booléenne.");
  }
  return next();
}

module.exports = { validatePosition, validateAvailability };
