const express = require('express');
const router = express.Router();
const { Category } = require('../../controller');
const { imageConversionMiddlewareMultiple } = require('../../middlewares/upload');
const { verifyAdmin, verifyToken } = require('../../middlewares/jwtAuth');

// Get all categories with subcategories
router.get('/categories', Category.getCategories);

router.get('/categorieswithsubcategories', Category.getCategoriesWithSubcategories);

// Create a new category
router.post('/createCategories', verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, Category.createCategory);

// Get a category by ID
router.get('/:categoryId', Category.getCategoryById);

// Update a category by ID
router.put('/:categoryId', verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, Category.updateCategory);

// Delete a category by ID
router.delete('/:categoryId', verifyToken, verifyAdmin, Category.deleteCategory);



module.exports = router;
