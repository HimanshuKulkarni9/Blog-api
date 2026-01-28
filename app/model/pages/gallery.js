const mongoose = require("mongoose");

const gallerySchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    mediaType: { type: String, enum: ['photo', 'video'], required: true }, 
    mediaUrls: { type: [String], required: true }, 
    category: { type: String, enum: ['Projects', 'Infrastructure', 'News'], required: true }, 
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Gallery", gallerySchema);
