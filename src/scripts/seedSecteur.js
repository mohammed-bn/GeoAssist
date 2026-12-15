  const secteurs = [
    {
      name: "Agadir",
      code: "AGADIR",
      active: true,
      geoPoint: { type: "Point", coordinates: [-9.5838532, 30.4205162] },
    },
    {
      name: "Inzegane",
      code: "INZEGANE",
      active: true,
      geoPoint: { type: "Point", coordinates: [-9.5459347, 30.3562929] },
    },
    {
      name: "Ait Melloul",
      code: "AIT_MELLOUL",
      active: true,
      geoPoint: { type: "Point", coordinates: [-9.5044701, 30.3387947] },
    },
    {
      name: "Bensergao",
      code: "BENSERGAO",
      active: true,
      geoPoint: { type: "Point", coordinates: [-9.5694073, 30.3886754] },
    },
    {
      name: "Dchira",
      code: "DCHIRA",
      active: true,
      geoPoint: { type: "Point", coordinates: [-9.528495, 30.375281] },
    },
  ];

  async function upsertSecteurs(Secteur) {
    return Secteur.bulkWrite(
      secteurs.map(({ code, ...secteur }) => ({
        updateOne: {
          filter: { code },
          update: { $set: secteur, $setOnInsert: { code } },
          upsert: true,
        },
      }))
    );
  }

  async function seedSecteur() {
    require("dotenv").config({
      path: require("path").resolve(__dirname, "../../.env"),
    });

    const mongoose = require("mongoose");
    const { connectDatabase } = require("../config/db");
    const Secteur = require("../models/Secteur");

    try {
      await connectDatabase();
      const result = await upsertSecteurs(Secteur);
      console.log(
        `Secteurs initialisés : ${result.upsertedCount} créés, ${result.modifiedCount} mis à jour.`
      );
    } finally {
      await mongoose.disconnect();
    }
  }

  if (require.main === module) {
    seedSecteur().catch((error) => {
      console.error("Échec de l’initialisation des secteurs :", error.message);
      process.exitCode = 1;
    });
  }

  module.exports = { secteurs, upsertSecteurs, seedSecteur };
