
const express = require("express");

const router = express.Router();

const siteController = require("../controllers/site.controller");

const { protect } = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/authorize");

const {
    validateBody,
    validateSiteId,
    validateCreateSite,
    validateUpdateSite} = require("../validators/site.validator");


router.use(protect, authorize("client"));
router.get("/", siteController.getMySites);
router.post("/",validateBody,validateCreateSite,siteController.createSite);
router.patch("/:id", validateSiteId, validateBody,validateUpdateSite,siteController.updateSite);

module.exports = router;
