
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const createError = require("../utils/createError");

const ensureJwtConfigured = () => {
  if (!process.env.JWT_SECRET) {
    throw createError(500, "L’authentification n’est pas configurée.");
  }
};

const generateToken = (user) => {
  ensureJwtConfigured();

  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    }
  );
};


const login = async (credentials = {}) => {
  const { emailAddress, password } = credentials;

  if (typeof emailAddress !== "string" || typeof password !== "string" || !password) {
    throw createError(400, "L’adresse e-mail et le mot de passe sont obligatoires.");
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw createError(400, "Le mot de passe ne peut pas dépasser 72 octets.");
  }

  const normalizedEmail = emailAddress.trim().toLowerCase();
  if (!normalizedEmail) {
    throw createError(400, "L’adresse e-mail et le mot de passe sont obligatoires.");
  }

  ensureJwtConfigured();

  const user = await User.findOne({ emailAddress: normalizedEmail });

  if (!user) {
    throw createError(401, "Adresse e-mail ou mot de passe incorrect.");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw createError(401, "Adresse e-mail ou mot de passe incorrect.");
  }

  const token = generateToken(user);

  return {
    user: {
      id: user._id,
      name: user.name,
      emailAddress: user.emailAddress,
      role: user.role,
    },
    token,
  };
};

module.exports = {
  login,
};
