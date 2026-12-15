function validateGeoPoint(point) {
  if (!point || typeof point !== "object" || Array.isArray(point)) {
    return "La localisation doit être un point GeoJSON.";
  }

  if (
    point.type !== "Point" ||
    !Array.isArray(point.coordinates) ||
    point.coordinates.length !== 2 ||
    !point.coordinates.every(Number.isFinite) ||
    point.coordinates[0] < -180 ||
    point.coordinates[0] > 180 ||
    point.coordinates[1] < -90 ||
    point.coordinates[1] > 90
  ) {
    return "La localisation doit contenir des coordonnées valides au format [longitude, latitude].";
  }

  return null;
}

module.exports = validateGeoPoint;
