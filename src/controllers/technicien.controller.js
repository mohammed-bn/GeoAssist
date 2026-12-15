const technicienService = require("../services/technicien.service");

const updatePosition = async (req, res, next) => {
  try {
    const data = await technicienService.setPosition(req.user._id, req.body.geoPoint);
    return res.status(200).json({
      success: true,
      message: "Position mise à jour.",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const updateAvailability = async (req, res, next) => {
  try {
    const data = await technicienService.setAvailability(
      req.user._id,
      req.body.disponibilite
    );
    return res.status(200).json({
      success: true,
      message: "Disponibilité mise à jour.",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { updatePosition, updateAvailability };
