function validateBody(req, res, next) {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({
      success: false,
      message: "Le corps de la requête doit être un objet JSON.",
    });
  }

  return next();
}

module.exports = { validateBody };
