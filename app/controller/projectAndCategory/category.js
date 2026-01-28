const { deleteFiles } = require('../../middlewares/upload');
const { Category, SubCategory } = require('../../model');
const { handleResponse } = require('../../utils/helper');

// Create a new category
exports.createCategory = async (req, res) => {
    const { category, shortDescription } = req.body;
    const images = req.convertedFiles?.images || [];

    try {
        const newCategory = new Category({ category, shortDescription, images: images[0] });
        const savedCategory = await newCategory.save();
        return handleResponse(res, 201, "Category created successfully.", savedCategory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error creating category.", err.message);
    }
};

// Get all categories
exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.find({});
        return handleResponse(res, 200, "Categories retrieved successfully.", categories);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching categories.", err.message);
    }
};

// Get a category by ID
exports.getCategoryById = async (req, res) => {
    const { categoryId } = req.params;

    try {
        const category = await Category.findById(categoryId);
        if (!category) {
            return handleResponse(res, 404, "Category not found.");
        }
        return handleResponse(res, 200, "Category retrieved successfully.", category);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching category.", err.message);
    }
};

// Update a category by ID
exports.updateCategory = async (req, res) => {
    const { categoryId } = req.params;
    const { category, shortDescription } = req.body;

    try {
        // Fetch the existing category
        const existingCategory = await Category.findById(categoryId);
        if (!existingCategory) {
            return handleResponse(res, 404, "Category not found.");
        }

        // Get new image URLs if uploaded
        const newImageUrls = req.convertedFiles?.images;

        if (newImageUrls && newImageUrls.length > 0) {
            if (existingCategory.images) {
                await deleteFiles([existingCategory.images]);
            }
            existingCategory.images = newImageUrls[0]; 
        }

        const updatedData = {
            category: category || existingCategory.category,
            shortDescription: shortDescription || existingCategory.shortDescription,
            images: existingCategory.images, 
        };

        // Update the category
        const updatedCategory = await Category.findByIdAndUpdate(categoryId, updatedData, { new: true });

        return handleResponse(res, 200, "Category updated successfully.", updatedCategory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error updating category.", err.message);
    }
};

// Delete a category by ID
exports.deleteCategory = async (req, res) => {
    const { categoryId } = req.params;

    try {
        const category = await Category.findById(categoryId);
        if (!category) {
            return handleResponse(res, 404, "Category not found.");
        }

        // Delete associated images if any
        if (category.images?.length > 0) {
            await deleteFiles(category.images);
        }

        await category.deleteOne();

        return handleResponse(res, 200, "Category deleted successfully.", category);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error deleting category.", err.message);
    }
};

exports.getCategoriesWithSubcategories = async (req, res) => {
    try {
        // Fetch all categories
        const categories = await Category.find({});

        // Fetch all subcategories
        const subcategories = await SubCategory.find({});

        // Create a map to associate subcategories with categories
        const subcategoryMap = subcategories.reduce((acc, subcategory) => {
            if (!acc[subcategory.category.toString()]) {
                acc[subcategory.category.toString()] = [];
            }
            // Only include id and name for subcategories
            acc[subcategory.category.toString()].push({
                _id: subcategory._id,
                name: subcategory.name
            });
            return acc;
        }, {});

        // Add subcategories to their respective categories
        const categoriesWithSubcategories = categories.map(category => ({
            _id: category._id,
            name: category.category,
            subcategories: subcategoryMap[category._id.toString()] || [],
        }));

        return handleResponse(res, 200, "Categories with subcategories retrieved successfully.", categoriesWithSubcategories);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching categories with subcategories.", err.message);
    }
};