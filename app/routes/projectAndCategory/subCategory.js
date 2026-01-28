const express = require('express');
const router = express.Router();
const { SubCategory } = require('../../controller');
const { verifyAdmin, verifyToken } = require('../../middlewares/jwtAuth');

// Create Subcategory
router.post('/create', verifyToken, verifyAdmin, SubCategory.createSubcategory);

// Get All Subcategories
router.get('/', SubCategory.getAllSubcategories);

// Get Subcategory by ID
router.get('/:subcategoryId', SubCategory.getSubcategoryById);

router.get('/by-category/:categoryId', SubCategory.getSubcategoriesByCategoryId);

// Update Subcategory
router.put('/:subcategoryId', verifyToken, verifyAdmin, SubCategory.updateSubcategory);

// Delete Subcategory
router.delete('/:subcategoryId', verifyToken, verifyAdmin, SubCategory.deleteSubcategory);

module.exports = router;
