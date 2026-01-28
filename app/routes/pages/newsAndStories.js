const express = require("express");
const { NewsAndStories } = require("../../controller");
const { imageConversionMiddlewareMultiple } = require("../../middlewares/upload");
const { verifyAdmin, verifyToken } = require("../../middlewares/jwtAuth");

const router = express.Router();

// Get all news & stories
router.get("/", NewsAndStories.getAllNewsStories);

// Get latest news & articles
router.get("/news", NewsAndStories.getLatestNews);

// Get success stories
router.get("/stories", NewsAndStories.getSuccessStories);

// Get a single news or story by ID
router.get("/:id", NewsAndStories.getNewsStoryById);

// Create a new news or story
router.post("/", verifyToken, verifyAdmin,imageConversionMiddlewareMultiple, NewsAndStories.createNewsStory);

// Update news or story
router.put("/:id", verifyToken, verifyAdmin,imageConversionMiddlewareMultiple, NewsAndStories.updateNewsStory);

// Delete news or story
router.delete("/:id", verifyToken, verifyAdmin,NewsAndStories.deleteNewsStory);

module.exports = router;
