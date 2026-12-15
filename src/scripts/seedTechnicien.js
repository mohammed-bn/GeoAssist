require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { connectDatabase } = require("../config/db");
const User = require("../models/User");

async function seedTechnicien() {
  const emailAddress = process.env.SEED_TECHNICIAN_EMAIL;
  const password = process.env.SEED_TECHNICIAN_PASSWORD;

  if (!emailAddress || !password) {
    throw new Error(
      "SEED_TECHNICIAN_EMAIL et SEED_TECHNICIAN_PASSWORD doivent être définis dans .env."
    );
  }
  if (Buffer.byteLength(password, "utf8") < 8) {
    throw new Error("Le mot de passe du technicien doit contenir au moins 8 octets.");
  }

  try {
    await connectDatabase();

    const existingUser = await User.findOne({ emailAddress });
    if (existingUser) {
      throw new Error(`Un compte existe déjà pour ${emailAddress}. Aucun changement effectué.`);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({
      name: "Mohammed",
      emailAddress,
      password: hashedPassword,
      role: "technicien",
      disponibilite: false,
      geoPoint: {
        type: "Point",
        coordinates: [-9.583, 30.421],
      },
      positionUpdatedAt: new Date(),
    });

    console.log(`Compte technicien créé pour ${emailAddress}.`);
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seedTechnicien().catch((error) => {
    console.error("Échec de la création du compte technicien :", error.message);
    process.exitCode = 1;
  });
}

module.exports = { seedTechnicien };
