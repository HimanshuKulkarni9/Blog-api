const mongoose = require('mongoose');
const { Events } = require('../../model');
const { deleteFiles } = require('../../middlewares/upload');
const { handleResponse, getPaginationParams } = require('../../utils/helper');

// Create Event
exports.createEvent = async (req, res) => {
    try {
        const { title, description, categoryId } = req.body;
        const images = req.convertedFiles?.images || [];

        const event = new Events({ title, description, images, categoryId });
        await event.save();

        handleResponse(res, 201, 'Event created successfully', event);
    } catch (err) {
        console.error(err);
        handleResponse(res, 500, 'Error creating event', err.message);
    }
};

// Get All Events
exports.getAllEvents = async (req, res) => {
    try {
        const { page, limit } = getPaginationParams(req.query, 10);

        const events = await Events.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);

        const total = await Events.countDocuments();

        handleResponse(res, 200, 'Events fetched successfully', {
            events,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total
        });
    } catch (err) {
        console.error(err);
        handleResponse(res, 500, 'Error fetching events', err.message);
    }
};

// Get Event by ID
exports.getEventById = async (req, res) => {
    try {
        const event = await Events.findById(req.params.id);
        if (!event) return handleResponse(res, 404, 'Event not found');
        handleResponse(res, 200, 'Event fetched successfully', event);
    } catch (err) {
        console.error(err);
        handleResponse(res, 500, 'Error fetching event', err.message);
    }
};

// Update Event

exports.updateEvents = async (req, res) => {

    try {
        const { title, description, categoryId } = req.body;
        const event = await Events.findById(req.params.id);

        if (!event) return handleResponse(res, 404, 'Event not found');

        // Conditionally update images
        const newImages = req.convertedFiles?.images;

        if (newImages && newImages.length > 0) {
            if (event.images && event.images.length > 0) {
                await deleteFiles(event.images);
            }
            event.images = newImages;
        }

        // Update other fields if provided
        event.title = title || event.title;
        event.description = description || event.description;
        event.categoryId = categoryId || event.categoryId;

        const updatedEvent = await event.save();
        handleResponse(res, 200, 'Event updated successfully', updatedEvent);
    } catch (err) {
        console.error(err);
        handleResponse(res, 500, 'Error updating event', err.message);
    }
};


// Delete Event
exports.deleteEvent = async (req, res) => {
    try {
        const event = await Events.findById(req.params.id);
        if (!event) return handleResponse(res, 404, 'Event not found');

        if (event.images.length > 0) {
            await deleteFiles(event.image);
        }

        await event.deleteOne();
        handleResponse(res, 200, 'Event deleted successfully');
    } catch (err) {
        console.error(err);
        handleResponse(res, 500, 'Error deleting event', err.message);
    }
};

exports.getEventsByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const { page, limit } = getPaginationParams(req.query, 10);

        if (!categoryId) {
            return handleResponse(res, 400, 'Category ID is required.');
        }

        const categoryObjectId = new mongoose.Types.ObjectId(categoryId);

        const events = await Events.find({ category: categoryObjectId }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);

        const total = await Events.countDocuments({ category: categoryObjectId });

        if (!events || events.length === 0) {
            return handleResponse(res, 404, 'No events found for this category.');
        }

        return handleResponse(res, 200, 'Events fetched successfully.', {
            events,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total
        });
    } catch (error) {
        console.error('Error fetching events by category:', error);
        return handleResponse(res, 500, 'An error occurred while fetching events.', error.message);
    }
};