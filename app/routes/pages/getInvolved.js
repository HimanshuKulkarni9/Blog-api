const express = require("express");
const router = express.Router();
const { GetInvolved } = require("../../controller");
const { imageConversionMiddlewareMultiple } = require("../../middlewares/upload");
const { verifyAdmin, verifyToken } = require("../../middlewares/jwtAuth");

// Create a new involvement entry
router.post("/", verifyToken, verifyAdmin,imageConversionMiddlewareMultiple, GetInvolved.createInvolvement);

// Get all involvement entries
router.get("/", GetInvolved.getAllInvolvements);

// Get a specific involvement by ID
router.get("/:id", GetInvolved.getInvolvementById);

router.get("/type/:type", GetInvolved.getInvolvementsByType);

// Update an involvement by ID
router.put("/:id", verifyToken, verifyAdmin,imageConversionMiddlewareMultiple, GetInvolved.updateInvolvement);

// Delete an involvement by ID
router.delete("/:id",verifyToken, verifyAdmin, GetInvolved.deleteInvolvement);

module.exports = router;
