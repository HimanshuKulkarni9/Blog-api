const { deleteFiles } = require('../../middlewares/upload');
const { Section } = require('../../model');
const { handleResponse } = require('../../utils/helper');

// Create a new section
exports.createSection = async (req, res) => {
    try {
        const { title, category, description } = req.body;

        const imagesUrls = req.convertedFiles?.images || [];

        const section = new Section({ title, category, description, images: imagesUrls });
        await section.save();
        handleResponse(res, 201, 'Section created successfully!', section);
    } catch (error) {
        console.error(error);
        handleResponse(res, 500, 'An error occurred while creating the section.');
    }
};

// Get all sections
exports.getAllSections = async (req, res) => {
    try {
        const sections = await Section.find();
        handleResponse(res, 200, 'Sections retrieved successfully!', sections);
    } catch (error) {
        console.error(error);
        handleResponse(res, 500, 'Error retrieving sections.');
    }
};

// Get a single section by ID
exports.getSectionById = async (req, res) => {
    try {
        const { id } = req.params;
        const section = await Section.findById(id);

        if (!section) {
            return handleResponse(res, 404, 'Section not found.');
        }

        handleResponse(res, 200, 'Section retrieved successfully!', section);
    } catch (error) {
        console.error(error);
        handleResponse(res, 500, 'Error retrieving section.');
    }
};

// Update a section by ID
exports.updateSection = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, category, description } = req.body;

        const existingSection = await Section.findById(id);
        if (!existingSection) {
            return handleResponse(res, 404, 'Section not found.');
        }

        // Get new image URLs if uploaded
        const newImageUrls = req.convertedFiles?.images;

        // Delete old images only if new ones are provided
        if (newImageUrls.length > 0) {
            await deleteFiles(existingSection.images);
        }

        // Prepare updated data
        const updatedData = {
            title: title || existingSection.title,
            category: category || existingSection.category,
            description: description || existingSection.description,
            images: newImageUrls.length > 0 ? newImageUrls : existingSection.images,
        };

        const section = await Section.findByIdAndUpdate(id, updatedData, { new: true });

        handleResponse(res, 200, 'Section updated successfully!', section);
    } catch (error) {
        console.error(error);
        handleResponse(res, 500, 'Error updating section.');
    }
};

// Delete a section by ID
exports.deleteSection = async (req, res) => {
    try {
        const { id } = req.params;
        const section = await Section.findByIdAndDelete(id);

        if (!section) {
            return handleResponse(res, 404, 'Section not found.');
        }

        handleResponse(res, 200, 'Section deleted successfully!');
    } catch (error) {
        console.error(error);
        handleResponse(res, 500, 'Error deleting section.');
    }
};
