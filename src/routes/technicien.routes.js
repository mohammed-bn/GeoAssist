const express = require("express");
const controller = require("../controllers/technicien.controller");
const { protect } = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/authorize");
const { validatePosition, validateAvailability } = require("../validators/technicien.validator");
const { validateBody } = require("../validators/common.validator");

const router = express.Router();





router.use(protect, authorize("technicien"));
router.patch("/me/position",validateBody,validatePosition,controller.updatePosition);
router.patch("/me/disponibilite",validateBody,validateAvailability,controller.updateAvailability);

module.exports = router;
