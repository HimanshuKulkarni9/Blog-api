const { GetInvolved } = require("../../model");
const { handleResponse, deleteFiles } = require("../../utils/helper");

// Create
exports.createInvolvement = async (req, res) => {
    const { name, description, type } = req.body;
    const images = req.convertedFiles?.images || [];
    if (!name || !type) {
        return handleResponse(res, 400, "All required fields must be provided.");
    }

    try {
        const newInvolvement = new GetInvolved({ name, description, type, images });
        const savedInvolvement = await newInvolvement.save();
        return handleResponse(res, 201, "Involvement added successfully!", savedInvolvement);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error adding involvement.", err.message);
    }
};


exports.getAllInvolvements = async (req, res) => {
    try {
        const involvements = await GetInvolved.find().sort({ createdAt: -1 });
        return handleResponse(res, 200, "Involvement details retrieved successfully.", involvements);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Failed to retrieve involvement details.");
    }
};

// Get by ID
exports.getInvolvementById = async (req, res) => {
    try {
        const involvement = await GetInvolved.findById(req.params.id);
        if (!involvement) {
            return handleResponse(res, 404, "Involvement not found.");
        }
        return handleResponse(res, 200, "Involvement details retrieved successfully.", involvement);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error retrieving involvement.");
    }
};

// Update
exports.updateInvolvement = async (req, res) => {
    const { name, description, type } = req.body;

    try {
        const involvement = await GetInvolved.findById(req.params.id);
        if (!involvement) {
            return handleResponse(res, 404, "Involvement not found.");
        }

        const newImages = req.convertedFiles?.images || [];

        // If new images are uploaded, delete old ones
        if (newImages.length > 0 && involvement.images.length > 0) {
            await deleteFiles(involvement.images);
            involvement.images = newImages;
        }

        if (name) involvement.name = name;
        if (description) involvement.description = description;
        if (type) involvement.type = type;

        const updatedInvolvement = await involvement.save();
        return handleResponse(res, 200, "Involvement updated successfully!", updatedInvolvement);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error updating involvement.", err.message);
    }
};

// Delete
exports.deleteInvolvement = async (req, res) => {
    try {
        const involvement = await GetInvolved.findByIdAndDelete(req.params.id);

        if (!involvement) {
            return handleResponse(res, 404, "Involvement not found.");
        }

        // Only attempt to delete images if images is an array
        if (Array.isArray(involvement.images) && involvement.images.length > 0) {
            try {
                await deleteFiles(involvement.images);
            } catch (fileErr) {
                console.error("Image deletion error:", fileErr);
                // Optionally return a warning or proceed
            }
        }

        return handleResponse(res, 200, "Involvement deleted successfully.", involvement);
    } catch (err) {
        console.error("Deletion error:", err);
        return handleResponse(res, 500, "Error deleting involvement.");
    }
};

// Get by type
exports.getInvolvementsByType = async (req, res) => {
    const { type } = req.params;

    const validTypes = ["Seva_Karyakarta", "Honorary_Seva_Karyakarta"];
    if (!validTypes.includes(type)) {
        return handleResponse(res, 400, "Invalid type provided.");
    }

    try {
        const filtered = await GetInvolved.find({ type }).sort({ createdAt: -1 });
        if (filtered.length === 0) {
            return handleResponse(res, 404, "No involvement found for the given type.");
        }

        return handleResponse(res, 200, "Involvement retrieved by type successfully.", filtered);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error retrieving involvement by type.");
    }
};
