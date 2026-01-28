const express = require("express");
const router = express.Router();
const { social_media } = require("../../controller");
const { verifyAdmin, verifyToken } = require("../../middlewares/jwtAuth");

router.post("/", verifyToken, verifyAdmin, social_media.createSocialMedia);
router.get("/", social_media.getSocialMedia);
router.delete("/:id", verifyToken, verifyAdmin, social_media.deleteSocialMedia);
router.put("/:id", verifyToken, verifyAdmin, social_media.updateSocialMedia);

module.exports = router;







