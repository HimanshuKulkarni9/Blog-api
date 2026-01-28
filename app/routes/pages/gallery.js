const express = require('express');
const router = express.Router();
const { Gallery } = require('../../controller');
const { imageConversionMiddlewareMultiple, videoUploadMiddleware } = require('../../middlewares/upload');
const { verifyToken, verifyAdmin } = require('../../middlewares/jwtAuth');


// Route to add gallery items (supporting multiple files upload)
router.post('/addImages', verifyToken, verifyAdmin,imageConversionMiddlewareMultiple,  Gallery.addGalleryImage);

router.post('/addVideos',verifyToken, verifyAdmin, videoUploadMiddleware, Gallery.addGalleryVideo);

// Get all gallery items
router.get('/', Gallery.getAllGalleryItems);

// Get gallery items by category (Projects, Infrastructure, News)
router.get('/category/:category', Gallery.getGalleryItemsByCategory);

// Delete a gallery item by ID
router.delete('/:id', verifyToken, verifyAdmin,Gallery.deleteGalleryItem);

router.put('/update/:id', verifyToken, verifyAdmin,Gallery.updateGalleryItem);

router.get('/:id', Gallery.getGalleryItemById);



router.get('/media/:mediaType', Gallery.getGalleryItemsByMediaType);

module.exports = router;
