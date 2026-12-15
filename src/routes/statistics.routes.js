const express = require("express");
const { getSectorStatistics } = require("../controllers/statistics.controller");
const { protect } = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/authorize");
const { validateDateRange } = require("../validators/statistics.validator");

const router = express.Router();

router.get("/secteurs",protect,authorize("client"),validateDateRange,getSectorStatistics);
module.exports = router;
