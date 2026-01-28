const mongoose = require("mongoose");

const committeeOrTrusteeSchema = new mongoose.Schema({
    name: { type: String, required: true },
    position: { type: String, required: true },
    type: { type: String, enum: ['Committee', 'Trustee', 'Leadership'], required: true },
    profileImage: { type: [String], default: [] },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("CommitteeOrTrustee", committeeOrTrusteeSchema);
