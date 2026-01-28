const { Quote } = require('../../model');
const { quoteSchema } = require('../../vailidators/validaters');

// Create a new quote
exports.createQuote = async (req, res) => {
    const { error } = quoteSchema.validate(req.body);
    if (error) {
        return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const { name, email, mobile, inquire } = req.body;

    try {
        const newQuote = new Quote({ name, email, mobile, inquire });
        await newQuote.save();
        res.status(201).json({ success: true, message: 'Quote submitted successfully!', data: newQuote });
    } catch (error) {
        console.error('Error creating quote:', error);
        res.status(500).json({ success: false, message: 'Error submitting quote', error: error.message });
    }
};

// Get all quotes
exports.getAllQuotes = async (req, res) => {
    try {
        const quotes = await Quote.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: quotes });
    } catch (error) {
        console.error('Error fetching quotes:', error);
        res.status(500).json({ success: false, message: 'Error fetching quotes', error: error.message });
    }
};

// Get a single quote by ID
exports.getQuoteById = async (req, res) => {
    const { id } = req.params;

    try {
        const quote = await Quote.findById(id);
        if (!quote) {
            return res.status(404).json({ success: false, message: 'Quote not found' });
        }
        res.status(200).json({ success: true, data: quote });
    } catch (error) {
        console.error('Error fetching quote:', error);
        res.status(500).json({ success: false, message: 'Error fetching quote', error: error.message });
    }
};

// Delete a quote by ID
exports.deleteQuoteById = async (req, res) => {
    const { id } = req.params;

    try {
        const deletedQuote = await Quote.findByIdAndDelete(id);
        if (!deletedQuote) {
            return res.status(404).json({ success: false, message: 'Quote not found' });
        }
        res.status(200).json({ success: true, message: 'Quote deleted successfully!' });
    } catch (error) {
        console.error('Error deleting quote:', error);
        res.status(500).json({ success: false, message: 'Error deleting quote', error: error.message });
    }
};
