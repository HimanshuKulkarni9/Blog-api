const express = require('express');
const router = express.Router();
const { Section } = require('../../controller');
const { imageConversionMiddlewareMultiple } = require('../../middlewares/upload');
const { verifyAdmin, verifyToken } = require('../../middlewares/jwtAuth');

// Create a new section
router.post('/create', verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, Section.createSection);

// Get all sections
router.get('/all', Section.getAllSections);

// Get a single section by ID
router.get('/:id', Section.getSectionById);

// Update a section by ID
router.put('/update/:id', verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, Section.updateSection);

// Delete a section by ID
router.delete('/delete/:id', verifyToken, verifyAdmin, Section.deleteSection);

module.exports = router;
