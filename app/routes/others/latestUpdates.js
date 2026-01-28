const express = require('express');
const { LatestUpdates } = require('../../controller');
const router = express.Router();

// Get latest posts from all collections
router.get('/latest', LatestUpdates.getLatestPosts);

// Get individual post by ID from a specified collection
router.get('/post/:collectionType/:postId', LatestUpdates.getPostById); 

// Route for fetching individual post details by postId
router.get('/post/:postId', LatestUpdates.getPostDetails);


module.exports = router;
