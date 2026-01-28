const express = require('express');
const { PagesDetails } = require('../../controller');
const { imageConversionMiddlewareMultiple } = require('../../middlewares/upload');
const { verifyAdmin, verifyToken } = require('../../middlewares/jwtAuth');

const router = express.Router();

// Get all pages
router.get('/all', PagesDetails.getAllPages);

// Create a new page
router.post('/create', verifyToken, verifyAdmin,imageConversionMiddlewareMultiple, PagesDetails.createPage);

// Get page by ID
router.get('/:id', PagesDetails.getPageById);

// Get page by pageName
router.get('/name/:pageName', PagesDetails.getPageByName);

// Get page by pageName and type
router.get('/name/:pageName/type/:type', PagesDetails.getPageByNameAndType);

// Update page
router.put('/update/:id', verifyToken, verifyAdmin,imageConversionMiddlewareMultiple, PagesDetails.updatePage);

// Delete page
router.delete('/delete/:id', verifyToken, verifyAdmin,PagesDetails.deletePage);

module.exports = router;
