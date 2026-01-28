
const { deleteFiles } = require('../../middlewares/upload');
const { Gallery } = require('../../model');
const { handleResponse, getPaginationParams } = require('../../utils/helper');

// Add a new gallery item (photos/videos)
exports.addGalleryImage = async (req, res) => {
    const { title, description, mediaType, category } = req.body;

    try {
        // Handle image and video uploads
        if (mediaType === 'photo') {
            // Use image conversion middleware for photo uploads

            const mediaUrls = req.convertedFiles?.images || [];


            // Check if mediaUrls were returned
            if (!mediaUrls || mediaUrls.length === 0) {
                return handleResponse(res, 400, "No valid image files uploaded.");
            }

            const newGalleryItem = new Gallery({ title, description, mediaType, mediaUrls, category });

            const savedGalleryItem = await newGalleryItem.save();
            return handleResponse(res, 201, "Gallery item added successfully.", savedGalleryItem);

        } 
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error adding gallery item.", err.message);
    }
};

exports.addGalleryVideo = async (req, res) => {
    const { title, description, mediaType, category } = req.body;

    try {
        if (mediaType === 'video') {
            // Use video upload middleware for video uploads

            const mediaUrls = req.convertedFiles.videos;

            // Check if mediaUrls were returned
            if (!mediaUrls || mediaUrls.length === 0) {
                return handleResponse(res, 400, "No valid video files uploaded.");
            }

            const newGalleryItem = new Gallery({ title, description, mediaType, mediaUrls, category });

            const savedGalleryItem = await newGalleryItem.save();
            return handleResponse(res, 201, "Gallery item added successfully.", savedGalleryItem);

        }
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error adding gallery item.", err.message);
    }
};

// Get all gallery items
exports.getAllGalleryItems = async (req, res) => {
    const { page, limit, skip } = getPaginationParams(req.query);

    try {
        const total = await Gallery.countDocuments();
        const galleryItems = await Gallery.find()
            .sort({ created_at: -1 })
            .skip(skip)
            .limit(limit);

        return handleResponse(res, 200, "Gallery items retrieved successfully.", {
            data: galleryItems,
            total,
            page,
            limit
        });
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching gallery items.", err.message);
    }
};

// Get gallery items by category (Projects, Infrastructure, News)
exports.getGalleryItemsByCategory = async (req, res) => {
    const { page, limit, skip } = getPaginationParams(req.query);
    const { category } = req.params;

    try {
        if (!['Projects', 'Infrastructure', 'News'].includes(category)) {
            return handleResponse(res, 400, "Invalid category. Allowed: Projects, Infrastructure, News.");
        }

        const total = await Gallery.countDocuments({ category });
        const galleryItems = await Gallery.find({ category })
            .sort({ created_at: -1 })
            .skip(skip)
            .limit(limit);

        return handleResponse(res, 200, `${category} items retrieved successfully.`, {
            data: galleryItems,
            total,
            page,
            limit
        });
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching gallery items by category.", err.message);
    }
};

// Delete a gallery item by ID
exports.deleteGalleryItem = async (req, res) => {
    const { id } = req.params;

    try {
        const deletedItem = await Gallery.findByIdAndDelete(id);
        if (!deletedItem) {
            return handleResponse(res, 404, "Gallery item not found.");
        }

        // Delete associated files
        if (deletedItem?.images?.length > 0) {
            await deleteFiles(deletedItem.images);
        }

        return handleResponse(res, 200, "Gallery item deleted successfully.", deletedItem);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error deleting gallery item.", err.message);
    }
};

// Get gallery items by media type (photo or video)
exports.getGalleryItemsByMediaType = async (req, res) => {
    const { page, limit, skip } = getPaginationParams(req.query);
    const { mediaType } = req.params;

    try {
        if (!['photo', 'video'].includes(mediaType)) {
            return handleResponse(res, 400, "Invalid media type. Allowed: photo, video.");
        }

        const total = await Gallery.countDocuments({ mediaType });
        const galleryItems = await Gallery.find({ mediaType })
            .sort({ created_at: -1 })
            .skip(skip)
            .limit(limit);

        return handleResponse(res, 200, `${mediaType} items retrieved successfully.`, {
            data: galleryItems,
            total,
            page,
            limit
        });
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching gallery items by media type.", err.message);
    }
};

exports.updateGalleryItem = async (req, res) => {
    const { id } = req.params;
    const { title, description, mediaType, category } = req.body;

    try {
        const existingItem = await Gallery.findById(id);
        if (!existingItem) {
            return handleResponse(res, 404, "Gallery item not found.");
        }

        // Preserve existing mediaUrls if no new media is provided
        let mediaUrls = existingItem.mediaUrls || [];

        // Conditionally handle media updates
        if (mediaType) {
            if (mediaType === "photo" && req.convertedFiles?.images?.length > 0) {
                // Delete old images if new ones are uploaded
                if (mediaUrls.length > 0) {
                    await deleteFiles(mediaUrls);
                }
                mediaUrls = req.convertedFiles.images;
            } else if (mediaType === "video" && req.convertedFiles?.videos?.length > 0) {
                // Delete old videos if new ones are uploaded
                if (mediaUrls.length > 0) {
                    await deleteFiles(mediaUrls);
                }
                mediaUrls = req.convertedFiles.videos;
            }
        }

        // Update fields only if new values are provided, otherwise keep existing values
        existingItem.title = title || existingItem.title;
        existingItem.description = description || existingItem.description;
        existingItem.mediaType = mediaType || existingItem.mediaType;
        existingItem.category = category || existingItem.category;
        existingItem.mediaUrls = mediaUrls;

        // Save the updated item
        const updatedItem = await existingItem.save();
        return handleResponse(res, 200, "Gallery item updated successfully.", updatedItem);
    } catch (err) {
        console.error("Error updating gallery item:", err);
        return handleResponse(res, 500, "Error updating gallery item.", err.message);
    }
};

exports.getGalleryItemById = async (req, res) => {
    const { id } = req.params;

    try {
        const galleryItem = await Gallery.findById(id);

        if (!galleryItem) {
            return handleResponse(res, 404, "Gallery item not found.");
        }

        return handleResponse(res, 200, "Gallery item retrieved successfully.", galleryItem);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching gallery item.", err.message);
    }
};
