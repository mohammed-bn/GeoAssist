const mongoose = require("mongoose");

const connectDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connexion à MongoDB établie.");
  } catch (error) {
    console.error("Échec de la connexion à MongoDB :", error.message);
    throw error;
  }
};

module.exports = { connectDatabase };