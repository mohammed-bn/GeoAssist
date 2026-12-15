const express = require("express");
const { getSecteur } = require("../controllers/secteur.controller");
const { protect } = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/authorize");

const router = express.Router();

router.get("/", protect, authorize("client"), getSecteur);

module.exports = router;
