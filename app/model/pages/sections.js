const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        category: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
        images: [{ type: String }], 
    },
    {
        timestamps: true,
    }
);

const Section = mongoose.model('Section', sectionSchema);
module.exports = Section;
