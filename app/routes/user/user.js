const express = require('express');
const router = express.Router();
const { users } = require("../../controller")
const { verifyToken, verifyRole, verifyAdmin, verifyResetToken } = require('../../middlewares/jwtAuth');
const { imageConversionMiddlewareMultiple } = require('../../middlewares/upload');


router.post("/register", verifyToken, verifyAdmin, users.registerUser);

router.post("/adminRegister", users.createAdmin);

router.post("/registerUsers", users.registerUsers);

router.post("/login", users.loginUser, verifyRole);

router.get("/me", verifyToken, users.me);

router.put("/:id", verifyToken, users.updateUser);

router.get("/", verifyToken, verifyAdmin, users.getAllUsers);

router.delete("/:id", verifyToken, verifyAdmin, users.deletUserbyId)

router.post("/forgate", users.forgatePassword);

router.post("/reset-password/:token", verifyResetToken, users.resetPassword);



module.exports = router;
