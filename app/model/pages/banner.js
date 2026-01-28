const { required } = require('joi');
const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true, },
    description: { type: String, required: true, trim: true, },
    images: { type: [String], },
    pageName: { type: String, required: true, unique: true, trim: true }
},
    {
        timestamps: true,
    });

const Banner = mongoose.model('Banner', bannerSchema);
module.exports = Banner;
