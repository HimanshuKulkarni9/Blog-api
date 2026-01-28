exports.successResponse = (res, message, data = {}, statusCode = 200) => {
    return res.status(statusCode).json({
        success: true,
        message: message || 'Operation completed successfully.',
        data: data,
        statusCode: statusCode,
    });
},

// utils/helper.js
exports.handleResponse = (res, statusCode, message, data = {}) => {
    return res.status(statusCode).json({
        status: statusCode,
        message: message,
        data: data,
    });
};

// Conditional Middleware Setup
exports.handleMediaUpload = (req, res, next) => {
    const { mediaType } = req.body;

    if (mediaType === 'photo') {
        // Use image conversion middleware for photo uploads
        return imageConversionMiddlewareMultiple(req, res, next);
    } else if (mediaType === 'video') {
        // Use video upload middleware for video uploads
        return videoUploadMiddleware(req, res, next);
    } else {
        return res.status(400).send({ message: "Invalid media type. Allowed types are 'photo' and 'video'." });
    }
};

exports.getPaginationParams = (query) => {
    const page = Math.max(parseInt(query.page));
    const limit = 10; 
    const skip = (page - 1) * limit;

    return { page, limit, skip };
};

exports.errorResponse = (res, message, statusCode = 500) => {
    let errorMessage = message || 'An error occurred while processing your request.';
    let errorData = {};

    // If the error has details (like from Joi or validation), extract and structure them
    if (message.details) {
        message.details.forEach(detail => {
            errorData[detail.context?.key] = [detail.message.replace(/"/g, '')];
        });
        errorMessage = 'Validation error(s) occurred.';
    }

    return res.status(statusCode).json({
        error: true,
        message: errorMessage,
        error: errorData,
        statusCode: statusCode,
    });
}