const express = require('express');
const router = express.Router();
const { banner } = require("../../controller")
const { imageConversionMiddlewareMultiple } = require('../../middlewares/upload');
const { verifyToken, verifyAdmin } = require('../../middlewares/jwtAuth');


router.get("/getAll", banner.getAllBanners);
router.get("/:id", banner.getBannerById);
router.get('/page/:pageName', banner.getBannerByPageName);

router.post("/add", verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, banner.createBanner);
router.put("/:id", verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, banner.updateBanner);
router.delete("/:id", verifyToken, verifyAdmin, banner.deleteBanner);

module.exports = router;
