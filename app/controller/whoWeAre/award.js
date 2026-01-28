const { Award } = require("../../model");
const { handleResponse } = require('../../utils/helper');
const { deleteFiles } = require('../../middlewares/upload');

// Create Award
exports.createAward = async (req, res) => {
    try {
        const { title, description } = req.body;
        const images = req.convertedFiles?.images || [];

        if (!title || !images) {
            return handleResponse(res, 400, "Title and image are required.");
        }

        const newAward = new Award({ title, description, images });
        const saved = await newAward.save();

        return handleResponse(res, 201, "Award created successfully.", saved);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Failed to create award.", err.message);
    }
};

// Get all awards
exports.getAllAwards = async (req, res) => {
    try {
        const awards = await Award.find().sort({ createdAt: -1 });
        return handleResponse(res, 200, "Awards retrieved successfully.", awards);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching awards.", err.message);
    }
};

// Get award by ID
exports.getAwardById = async (req, res) => {
    try {
        const award = await Award.findById(req.params.id);
        if (!award) return handleResponse(res, 404, "Award not found.");
        return handleResponse(res, 200, "Award retrieved successfully.", award);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error retrieving award.", err.message);
    }
};

// Update Award
exports.updateAward = async (req, res) => {
    try {
        const { title, description } = req.body;
        const award = await Award.findById(req.params.id);

        if (!award) return handleResponse(res, 404, "Award not found.");

        const newImage = req.convertedFiles?.images?.[0];

        if (newImage && award.images) {
            await deleteFiles([award.images]); 
        }

        award.title = title || award.title;
        award.description = description || award.description;
        award.images = newImage || award.images;

        const updated = await award.save();
        return handleResponse(res, 200, "Award updated successfully.", updated);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Failed to update award.", err.message);
    }
};

// Delete Award
exports.deleteAward = async (req, res) => {
    try {
        const award = await Award.findByIdAndDelete(req.params.id);
        if (!award) return handleResponse(res, 404, "Award not found.");

        if (award.images) {
            await deleteFiles([award.images]);
        }

        return handleResponse(res, 200, "Award deleted successfully.");
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Failed to delete award.", err.message);
    }
};
