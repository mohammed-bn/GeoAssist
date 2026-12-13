
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Accès refusé : aucun jeton d’authentification fourni.",
    });
  }

  if (!process.env.JWT_SECRET) {
    const error = new Error("L’authentification n’est pas configurée.");
    error.statusCode = 500;
    return next(error);
  }

  let decoded;
  try {
    const token = authHeader.slice("Bearer ".length).trim();
    if (!token) {
      throw new Error("Jeton d’authentification manquant.");
    }
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Jeton d’authentification invalide ou expiré.",
    });
  }

  try {
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Utilisateur introuvable.",
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = { protect };
