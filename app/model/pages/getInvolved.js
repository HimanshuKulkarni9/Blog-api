const mongoose = require("mongoose");

const getInvolvedSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
        type: { type: String, enum: ["Seva_Karyakarta", "Honorary_Seva_Karyakarta"], required: true },
        images: { type: [String], default: [] },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("GetInvolved", getInvolvedSchema);
