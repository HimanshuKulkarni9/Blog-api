const express = require("express");
const router = express.Router();
const { Award } = require("../../controller");
const { imageConversionMiddlewareMultiple } = require('../../middlewares/upload');
const { verifyAdmin, verifyToken } = require("../../middlewares/jwtAuth");


router.post("/", verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, Award.createAward);
router.get("/", Award.getAllAwards);
router.get("/:id", Award.getAwardById);
router.put("/:id", verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, Award.updateAward);
router.delete("/:id", verifyToken, verifyAdmin, Award.deleteAward);

module.exports = router;
