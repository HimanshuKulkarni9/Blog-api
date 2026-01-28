const { deleteFiles } = require("../../middlewares/upload");
const { NewsAndStories } = require("../../model");
const { handleResponse, getPaginationParams } = require("../../utils/helper");

// Get all news and stories
exports.getAllNewsStories = async (req, res) => {
    const { skip, limit, page } = getPaginationParams(req.query);

    try {
        const total = await NewsAndStories.countDocuments();
        const newsStories = await NewsAndStories.find({})
            .sort({ publishedAt: -1 })
            .skip(skip)
            .limit(limit);

        return handleResponse(res, 200, "News and stories fetched successfully.", {
            total,
            page,
            pageSize: limit,
            data: newsStories,
        });
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching news and stories.", err.message);
    }
};

// Get latest news & articles
exports.getLatestNews = async (req, res) => {
    const { skip, limit, page } = getPaginationParams(req.query);

    try {
        const total = await NewsAndStories.countDocuments({ type: "news" });
        const news = await NewsAndStories.find({ type: "news" })
            .sort({ publishedAt: -1 })
            .skip(skip)
            .limit(limit);

        return handleResponse(res, 200, "Latest news & articles fetched successfully.", {
            total,
            page,
            pageSize: limit,
            data: news,
        });
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching news.", err.message);
    }
};

// Get success stories
exports.getSuccessStories = async (req, res) => {
    const { skip, limit, page } = getPaginationParams(req.query);

    try {
        const total = await NewsAndStories.countDocuments({ type: "story" });
        const stories = await NewsAndStories.find({ type: "story" })
            .sort({ publishedAt: -1 })
            .skip(skip)
            .limit(limit);

        return handleResponse(res, 200, "Success stories fetched successfully.", {
            total,
            page,
            pageSize: limit,
            data: stories,
        });
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching success stories.", err.message);
    }
};

// Get a single news or story by ID
exports.getNewsStoryById = async (req, res) => {
    try {
        const newsStory = await NewsAndStories.findById(req.params.id);
        if (!newsStory) {
            return handleResponse(res, 404, "News/Story not found.");
        }
        return handleResponse(res, 200, "News/Story fetched successfully.", newsStory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching news/story.", err.message);
    }
};

// Create a new news or story
exports.createNewsStory = async (req, res) => {
    const { title, content, type, publishedAt } = req.body;

    // Ensure images are processed correctly
    const images = req.convertedFiles?.images || [];

    // Validate type
    if (!["news", "story"].includes(type)) {
        return handleResponse(res, 400, "Invalid type. Allowed types are 'news' and 'story'.");
    }

    try {
        const newNewsStory = new NewsAndStories({ title, content, type, images, publishedAt, });

        const savedNewsStory = await newNewsStory.save();
        return handleResponse(res, 201, "News/Story created successfully.", savedNewsStory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error creating news/story.", err.message);
    }
};

// Update news or story
exports.updateNewsStory = async (req, res) => {
    try {
        const newsStory = await NewsAndStories.findById(req.params.id);
        if (!newsStory) {
            return handleResponse(res, 404, "News/Story not found.");
        }

        const { title, content, type, publishedAt } = req.body;

        // Preserve existing values if the fields are not provided
        newsStory.title = title || newsStory.title;
        newsStory.content = content || newsStory.content;
        newsStory.type = type || newsStory.type;
        newsStory.publishedAt = publishedAt || newsStory.publishedAt;

        // Conditionally update images
        const newImages = req.convertedFiles?.images;

        if (newImages && newImages.length > 0) {
            // Delete old images only if they exist
            if (newsStory.images && newsStory.images.length > 0) {
                await deleteFiles(newsStory.images);
            }

            // Update with new images
            newsStory.images = newImages;
        }

        const updatedNewsStory = await newsStory.save();
        return handleResponse(res, 200, "News/Story updated successfully.", updatedNewsStory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error updating news/story.", err.message);
    }
};

// Delete news or story
exports.deleteNewsStory = async (req, res) => {
    try {
        const deletedNewsStory = await NewsAndStories.findByIdAndDelete(req.params.id);
        if (!deletedNewsStory) {
            return handleResponse(res, 404, "News/Story not found.");
        }

        // If it has images, delete from storage
        if (deletedNewsStory.images && deletedNewsStory.images.length > 0) {
            await deleteFiles(deletedNewsStory.images);
        }

        return handleResponse(res, 200, "News/Story deleted successfully.", deletedNewsStory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error deleting news/story.", err.message);
    }
};