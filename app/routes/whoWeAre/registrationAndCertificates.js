const express = require("express");
const router = express.Router();
const { RegistrationAndCertificates } = require("../../controller");
const { imageConversionMiddlewareMultiple } = require("../../middlewares/upload");
const { verifyAdmin, verifyToken } = require("../../middlewares/jwtAuth");


// Create registration details with certificate images
router.post("/", verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, RegistrationAndCertificates.createRegistrationDetails);

// Get all registration details
router.get("/", RegistrationAndCertificates.getAllRegistrationDetails);

// Update registration details
router.put("/:id", verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, RegistrationAndCertificates.updateRegistrationDetails);

// Delete registration details
router.delete("/:id", verifyToken, verifyAdmin, RegistrationAndCertificates.deleteRegistrationDetails);

module.exports = router;
