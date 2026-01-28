const mongoose = require("mongoose");

const registrationDetailsSchema = new mongoose.Schema({
    status: { type: String, required: true }, 
    trustRegNumberAndDate: { type: String, required: true }, 
    reg12A: { type: String, required: true },
    reg80G: { type: String, required: true }, 
    pan: { type: String, required: true },
    tds: { type: String, required: true }, 
    certificateImages: { type: [String], default: [] },
}, { timestamps: true });

module.exports = mongoose.model("registrationAndCertificates", registrationDetailsSchema);
