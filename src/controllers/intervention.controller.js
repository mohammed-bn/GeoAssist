const interventionService = require("../services/intervention.service");

const list = async (req, res, next) => {
  try {
    const data = await interventionService.listInterventions(req.user, req.query);
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const data = await interventionService.createIntervention(req.user._id, req.body);
    return res.status(201).json({
      success: true,
      message: "Intervention créée.",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const data = await interventionService.getInterventionForParticipant(
      req.params.id,
      req.user
    );
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const nearby = async (req, res, next) => {
  try {
    const data = await interventionService.findNearbyInterventions(
      req.user._id,
      req.radiusKm
    );
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return next(error);
  }
};

const take = async (req, res, next) => {
  try {
    const data = await interventionService.takeIntervention(
      req.params.id,
      req.user._id,
      req.radiusKm
    );
    return res.status(200).json({
      success: true,
      message: "Intervention prise en charge.",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const data = await interventionService.changeInterventionStatus(
      req.params.id,
      req.user._id,
      req.body.status
    );
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const addNote = async (req, res, next) => {
  try {
    const data = await interventionService.addNote(
      req.params.id,
      req.user,
      req.body.content
    );
    return res.status(201).json({
      success: true,
      message: "Note ajoutée.",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  list,
  create,
  getById,
  nearby,
  take,
  updateStatus,
  addNote,
};
