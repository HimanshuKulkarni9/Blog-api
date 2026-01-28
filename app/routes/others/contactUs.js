const express = require('express');
const router = express.Router();
const { contact } = require("../../controller");
const { verifyAdmin, verifyToken } = require('../../middlewares/jwtAuth');

router.post("/", verifyToken, verifyAdmin, contact.addContact)
router.get("/", contact.getContactDetails);
router.get("/get/:id", contact.getContactDetailsById);
router.put("/:id", verifyToken, verifyAdmin, contact.updateContactDetails)
router.delete("/:id", verifyToken, verifyAdmin, contact.deleteContactDetails)

module.exports = router;
