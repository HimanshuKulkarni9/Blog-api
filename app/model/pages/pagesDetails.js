const mongoose = require('mongoose');

const pagesDetailsSchema = new mongoose.Schema(
    {
        images: { type: [String], },
        title: { type: String, required: true, trim: true, },
        description: { type: String, required: true, },
        pageName: { type: String, required: true, trim: true },
        type: { type: String, enum: ["shortDescription", "container"], require: true }
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('PagesDetails', pagesDetailsSchema);