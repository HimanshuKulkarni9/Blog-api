const { SubCategory } = require('../../model');
const { Category } = require('../../model');
const { handleResponse } = require('../../utils/helper');

// Create a new subcategory
exports.createSubcategory = async (req, res) => {
    const { name, category, description } = req.body;

    if (!name || !category || !description) {
        return handleResponse(res, 400, 'Name, Category and Description are required.');
    }

    try {
        // Validate if category exists in Category collection
        const categoryExists = await Category.findById(category);
        if (!categoryExists) {
            return handleResponse(res, 400, 'Category not found with the provided ID.');
        }

        // Create the subcategory if category is valid
        const newSubcategory = new SubCategory({ name, category, description });
        const savedSubcategory = await newSubcategory.save();
        return handleResponse(res, 201, 'Subcategory created successfully.', savedSubcategory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, 'Error creating subcategory.', err.message);
    }
};

// Get all subcategories
exports.getAllSubcategories = async (req, res) => {
    try {
        // Get all subcategories
        const subcategories = await SubCategory.find();

        // Fetch all categories to map their names
        const categories = await Category.find();
        const categoryMap = {};
        categories.forEach(cat => {
            categoryMap[cat._id.toString()] = cat.category;
        });

        // Merge category data into each subcategory
        const subcategoriesWithCategory = subcategories.map(sub => ({
            _id: sub._id,
            name: sub.name,
            description: sub.description,
            categoryId: sub.category,
            categoryName: categoryMap[sub.category.toString()] || null
        }));

        return handleResponse(res, 200, 'Subcategories retrieved successfully.', subcategoriesWithCategory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, 'Error fetching subcategories.', err.message);
    }
};

// Get subcategory by ID
exports.getSubcategoryById = async (req, res) => {
    const { subcategoryId } = req.params;

    try {
        const subcategory = await SubCategory.findById(subcategoryId);
        if (!subcategory) {
            return handleResponse(res, 404, 'Subcategory not found.');
        }

        const category = await Category.findById(subcategory.category);

        const subcategoryWithCategory = {
            _id: subcategory._id,
            name: subcategory.name,
            description: subcategory.description,
            categoryId: category?._id || null,
            categoryName: category?.category || null
        };

        return handleResponse(res, 200, 'Subcategory retrieved successfully.', subcategoryWithCategory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, 'Error fetching subcategory.', err.message);
    }
};

// Update subcategory
exports.updateSubcategory = async (req, res) => {
    const { subcategoryId } = req.params;
    const { name, category, description } = req.body;

    try {
        // Validate category before updating
        if (category) {
            const categoryExists = await Category.findById(category);
            if (!categoryExists) {
                return handleResponse(res, 400, 'Category not found with the provided ID.');
            }
        }

        const updatedSubcategory = await SubCategory.findByIdAndUpdate(
            subcategoryId,
            { name, category, description, updated_at: Date.now() },
            { new: true }
        );

        if (!updatedSubcategory) {
            return handleResponse(res, 404, 'Subcategory not found.');
        }

        return handleResponse(res, 200, 'Subcategory updated successfully.', updatedSubcategory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, 'Error updating subcategory.', err.message);
    }
};

// Delete subcategory
exports.deleteSubcategory = async (req, res) => {
    const { subcategoryId } = req.params;

    try {
        const deletedSubcategory = await SubCategory.findByIdAndDelete(subcategoryId);
        if (!deletedSubcategory) {
            return handleResponse(res, 404, 'Subcategory not found.');
        }
        return handleResponse(res, 200, 'Subcategory deleted successfully.');
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, 'Error deleting subcategory.', err.message);
    }
};

exports.getSubcategoriesByCategoryId = async (req, res) => {
    const { categoryId } = req.params;

    if (!categoryId) {
        return handleResponse(res, 400, 'Category ID is required.');
    }

    try {
        // Check if the category exists
        const category = await Category.findById(categoryId);
        if (!category) {
            return handleResponse(res, 404, 'Category not found.');
        }

        // Get all subcategories linked to the given category ID
        const subcategories = await SubCategory.find({ category: categoryId });

        // Merge category info directly into each subcategory
        const subcategoriesWithCategory = subcategories.map(sub => ({
            _id: sub._id,
            name: sub.name,
            categoryId: category._id,
            categoryName: category.category,
        }));

        return handleResponse(res, 200, 'Subcategories retrieved successfully.', subcategoriesWithCategory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, 'Error fetching subcategories.', err.message);
    }
};
