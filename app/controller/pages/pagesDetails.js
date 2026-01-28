const { PagesDetails } = require('../../model');
const { deleteFiles } = require("../../middlewares/upload");
const { handleResponse, getPaginationParams } = require('../../utils/helper');

// Create a new page
exports.createPage = async (req, res) => {
    try {
        const { title, description, pageName, type } = req.body;

        const imagesUrls = req.convertedFiles?.images || [];

        // Allow skipping image only for type = shortDescription
        if ((!imagesUrls || imagesUrls.length === 0) && type !== "shortDescription") {
            return handleResponse(res, 400, "At least one image is required for this type.");
        }

        const page = new PagesDetails({ images: imagesUrls, title, description, pageName, type });

        await page.save();
        handleResponse(res, 201, 'Page created successfully!', page);
    } catch (error) {
        console.error(error);
        handleResponse(res, 500, 'An error occurred while creating the page.');
    }
};

// Get all pages
exports.getAllPages = async (req, res) => {
    try {
        // const { page, limit } = getPaginationParams(req.query, 10);

        const pages = await PagesDetails.find().sort({ createdAt: -1 });

        // const total = await PagesDetails.countDocuments();

        handleResponse(res, 200, 'Pages fetched successfully!', { pages });
    } catch (error) {
        console.error(error);
        handleResponse(res, 500, 'An error occurred while fetching pages.');
    }
};

// Get page by ID
exports.getPageById = async (req, res) => {
    try {
        const page = await PagesDetails.findById(req.params.id);
        if (!page) {
            return handleResponse(res, 404, 'Page not found.');
        }
        handleResponse(res, 200, 'Page details fetched successfully!', page);
    } catch (error) {
        console.error(error);
        handleResponse(res, 500, 'An error occurred while fetching the page.');
    }
};

// Get page by pageName
exports.getPageByName = async (req, res) => {
    try {
        const page = await PagesDetails.find({ pageName: req.params.pageName });
        if (!page) {
            return handleResponse(res, 404, 'Page not found.');
        }
        handleResponse(res, 200, 'Page details fetched successfully!', page);
    } catch (error) {
        console.error(error);
        handleResponse(res, 500, 'An error occurred while fetching the page.');
    }
};

// Get page by pageName and type
exports.getPageByNameAndType = async (req, res) => {
    try {
        const { pageName, type } = req.params;

        // Validate if pageName and type are provided
        if (!pageName || !type) {
            return handleResponse(res, 400, 'Please provide both pageName and type.');
        }

        // Find page by pageName and type
        const page = await PagesDetails.find({ pageName, type });

        // Check if page exists
        if (!page) {
            return handleResponse(res, 404, `No page found for pageName: ${pageName} with type: ${type}`);
        }

        // Return the found page
        handleResponse(res, 200, 'Page details fetched successfully!', page);
    } catch (error) {
        console.error('Error fetching page by name and type:', error);
        handleResponse(res, 500, 'An error occurred while fetching the page.');
    }
};

// Update page
exports.updatePage = async (req, res) => {
    try {
        const { title, description, pageName, type } = req.body;

        const page = await PagesDetails.findById(req.params.id);
        if (!page) {
            return handleResponse(res, 404, 'Page not found.');
        }

        // If new images are uploaded, delete old ones and update
        const newImageUrls = req.convertedFiles?.images;
        if (newImageUrls && newImageUrls.length > 0) {
            if (page.images && page.images.length > 0) {
                await deleteFiles(page.images);
            }
            page.images = newImageUrls;
        }

        // Update fields if provided
        if (title) page.title = title;
        if (description) page.description = description;
        if (pageName) page.pageName = pageName;
        if (type) page.type = type;

        await page.save();
        handleResponse(res, 200, 'Page updated successfully!', page);
    } catch (error) {
        console.error(error);
        handleResponse(res, 500, 'An error occurred while updating the page.', error.message);
    }
};

// Delete page
exports.deletePage = async (req, res) => {
    try {
        const page = await PagesDetails.findById(req.params.id);
        if (!page) {
            return handleResponse(res, 404, 'Page not found.');
        }

        // Delete 
        if (page.images && page.images.length > 0) {
            await deleteFiles(page.images);
        }

        await page.deleteOne();
        handleResponse(res, 200, 'Page deleted successfully!');
    } catch (error) {
        console.error(error);
        handleResponse(res, 500, 'An error occurred while deleting the page.');
    }
};