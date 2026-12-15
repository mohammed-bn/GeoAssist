const Secteur = require("../models/Secteur");

const getSecteur = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.active === undefined) {
      filter.active = true;
    }
    if (req.query.active !== undefined) {
      if (req.query.active !== "true" && req.query.active !== "false") {
        return res.status(400).json({
          success: false,
          message: "Le filtre « active » doit valoir true ou false.",
        });
      }
      filter.active = req.query.active === "true";
    }

    const secteurs = await Secteur.find(filter).sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: secteurs.length,
      data: secteurs,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getSecteur };
