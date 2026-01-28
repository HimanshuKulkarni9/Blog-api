const express = require('express');
const { Count } = require('../../controller');
const router = express.Router();

router.get("/", Count.getProjectCount);

module.exports = router;
