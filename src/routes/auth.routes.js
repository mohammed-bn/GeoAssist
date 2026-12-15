
const express = require("express");
const router = express.Router();

const authController = require("../controllers/auth.controller");
const { protect } = require("../middlewares/auth.middleware");

router.post("/login", authController.login);
router.get("/me", protect, authController.me);
router.post("/logout", protect, authController.logout);

module.exports = router;
