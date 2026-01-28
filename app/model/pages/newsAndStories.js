const mongoose = require("mongoose");

const newsStorySchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, },
        content: { type: String, required: true, },
        type: { type: String, enum: ["news", "story"], required: true, },
        images: { type: [String], default: [], },
        publishedAt: { type: Date, default: Date.now, },
    },
    { timestamps: true }
);

module.exports = mongoose.model("NewsAndStories", newsStorySchema);
