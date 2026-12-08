
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


const generateToken = (user) => {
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


const register = async (userData) => {
  const { name, emailAddress, password } = userData;

  if (!name || !emailAddress || !password) {
    const error = new Error("All fields are required.");
    error.statusCode = 400;
    throw error;
  }

  const existingUser = await User.findOne({
    emailAddress: emailAddress.trim().toLowerCase(),
  });

  if (existingUser) {
    const error = new Error("Email already exists.");
    error.statusCode = 409;
    throw error;
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name: name.trim(),
    emailAddress: emailAddress.trim().toLowerCase(),
    password: hashedPassword,
    role: "client",
  });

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


const login = async ({ emailAddress, password }) => {
  
  if (!emailAddress || !password) {
    const error = new Error("Email and password are required.");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({
    emailAddress: emailAddress.trim().toLowerCase(),
  });

  if (!user) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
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
  register,
  login,
};
