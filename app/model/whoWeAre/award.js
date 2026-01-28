const mongoose = require("mongoose");

const awardSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, },
        description: { type: String, trim: true, },
        images: { type: [String], required: true, },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Award", awardSchema);
