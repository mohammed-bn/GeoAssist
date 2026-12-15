const express = require("express");
const controller = require("../controllers/intervention.controller");
const { protect } = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/authorize");
const {
  validateBody,
  validateId,
  validateCreateIntervention,
  validateInterventionFilters,
  validateRadius,
  validateStatusUpdate,
  validateNote,} = require("../validators/intervention.validator");

const router = express.Router();

router.use(protect);
router.get("/proches", authorize("technicien"),validateRadius, controller.nearby);
router.patch("/:id/statut",authorize("technicien"),validateId,validateBody,validateStatusUpdate,controller.updateStatus);
router.patch("/:id/prise-en-charge",authorize("technicien"),validateId,validateBody,validateRadius,controller.take);

router.get("/",authorize("client", "technicien"),validateInterventionFilters,controller.list);
router.post("/",authorize("client"),validateBody,validateCreateIntervention,controller.create);
router.get("/:id",authorize("client", "technicien"),validateId,controller.getById);
router.post("/:id/notes", authorize("client", "technicien"),validateId,validateBody,validateNote,controller.addNote);

module.exports = router;
