const { handleResponse } = require('../../utils/helper');
const { Banner } = require('../../model/index');
const { deleteFiles } = require("../../middlewares/upload");

exports.createBanner = async (req, res) => {
    try {

        const { title, description, pageName } = req.body;

        const { id } = req.query.id ? req.query : req.body;

        let existingBanner = null;
        if (id) {
            existingBanner = await Banner.findById(id);
        }

        let imageUrls = [];

        if (req.convertedFiles && req.convertedFiles.images) {
            imageUrls = [...imageUrls, ...req.convertedFiles.images];
        }

        const data = { title, description, images: imageUrls, pageName };

        let newBanner;
        if (existingBanner) {
            existingBanner.set(data);
            newBanner = await existingBanner.save();
            return handleResponse(res, 200, 'Banner updated successfully!', newBanner);
        } else {
            newBanner = new Banner(data);
            await newBanner.save();
            return handleResponse(res, 201, 'Banner created successfully!', newBanner);
        }
    } catch (error) {
        console.error(error);
        return handleResponse(res, 500, 'Failed to create or update banner details.', error.message);
    }
};

exports.getAllBanners = async (req, res) => {
    try {
        const banners = await Banner.find().sort({ createdAt: -1 });
        if (!banners || banners.length === 0) {
            return handleResponse(res, 404, 'No data available in the database');
        }

        return handleResponse(res, 200, 'Banners retrieved successfully.', banners);
    } catch (error) {
        console.error(error);
        return handleResponse(res, 500, 'Failed to retrieve banners.');
    }
};

exports.getBannerById = async (req, res) => {
    const { id } = req.params;

    try {
        if (!id) {
            return handleResponse(res, 400, "Please provide an ID");
        }

        const banner = await Banner.findById(id);

        if (!banner) {
            return handleResponse(res, 404, `No banner found for ID: ${id}`);
        }

        return handleResponse(res, 200, 'Banner retrieved successfully.', banner);
    } catch (error) {
        console.error(error);
        return handleResponse(res, 500, 'Failed to retrieve banner.');
    }
};

exports.updateBanner = async (req, res) => {
    const { id } = req.params;
    const { title, description, pageName } = req.body;

    try {
        // Fetch the existing banner to preserve old values if not updated
        const existingBanner = await Banner.findById(id);

        if (!existingBanner) {
            return handleResponse(res, 404, 'Banner not found.');
        }

        // Handle image updates
        let newImageUrls = existingBanner.image_urls;
        if (req.convertedFiles?.images?.length > 0) {
            await deleteFiles(existingBanner.images);
            newImageUrls = req.convertedFiles.images;
        }

        const updatedBanner = await Banner.findByIdAndUpdate(id,
            {
                title: title || existingBanner.title,
                description: description || existingBanner.description,
                pageName: pageName || existingBanner.pageName,
                images: newImageUrls,   
            },
            { new: true }
        );

        return handleResponse(res, 200, 'Banner updated successfully.', updatedBanner);
    } catch (error) {
        console.error('Error updating banner:', error);
        return handleResponse(res, 500, 'Failed to update banner.');
    }
};

exports.deleteBanner = async (req, res) => {
    const { id } = req.params;

    try {
        const banner = await Banner.findByIdAndDelete(id);

        if (!banner) {
            return handleResponse(res, 404, 'Banner not found.');
        }

        return handleResponse(res, 200, 'Banner deleted successfully.', banner);
    } catch (error) {
        console.error(error);
        return handleResponse(res, 500, 'Failed to delete banner.');
    }
};

exports.getBannerByPageName = async (req, res) => {
    const { pageName } = req.params;

    try {
        if (!pageName) {
            return handleResponse(res, 400, 'Please provide a pageName.');
        }

        // Find all banners that match the pageName
        const banners = await Banner.find({ pageName });

        if (!banners || banners.length === 0) {
            return handleResponse(res, 404, `No banners found for pageName: ${pageName}`);
        }

        return handleResponse(res, 200, 'Banners retrieved successfully.', banners);
    } catch (error) {
        console.error('Error retrieving banners by pageName:', error);
        return handleResponse(res, 500, 'Failed to retrieve banners by pageName.');
    }
};