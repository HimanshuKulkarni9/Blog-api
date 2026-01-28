const express = require('express');
const router = express.Router();
const { Events } = require('../../controller');
const { imageConversionMiddlewareMultiple } = require('../../middlewares/upload');
const { verifyAdmin, verifyToken } = require('../../middlewares/jwtAuth');

// Create
router.post('/create', verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, Events.createEvent);

router.get('/category/:categoryId', Events.getEventsByCategory);

// Read
router.get('/all', Events.getAllEvents);
router.get('/:id', Events.getEventById);

// Update
router.patch('/update/:id', verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, Events.updateEvents);

// Delete
router.delete('/delete/:id', verifyToken, verifyAdmin, Events.deleteEvent);


module.exports = router;
