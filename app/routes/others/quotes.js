const express = require('express');
const router = express.Router();
const { Quote } = require('../../controller');

// POST - Create a new quote
router.post('/create', Quote.createQuote);

// GET - Get all quotes
router.get('/', Quote.getAllQuotes);

// GET - Get a quote by ID
router.get('/:id', Quote.getQuoteById);

// DELETE - Delete a quote by ID
router.delete('/:id', Quote.deleteQuoteById);

module.exports = router;
