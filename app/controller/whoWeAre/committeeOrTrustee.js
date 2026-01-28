const { CommitteeOrTrustee } = require('../../model');
const { handleResponse } = require('../../utils/helper');
const { deleteFiles } = require('../../middlewares/upload');


// Create a new committee or trustee entry
exports.createCommitteeOrTrustee = async (req, res) => {
    const { name, position, type, } = req.body;

    // Ensure 'type' is valid
    if (!['Committee', 'Trustee'].includes(type)) {
        return handleResponse(res, 400, "Invalid type. Allowed types are 'Managing Committee' and 'Board of Trustees'.");
    }

    // Handle image upload (if any)
    const profileImage = req.convertedFiles?.images || [];

    try {
        const newCommitteeOrTrustee = new CommitteeOrTrustee({ name, position, type, profileImage });

        const savedCommitteeOrTrustee = await newCommitteeOrTrustee.save();
        return handleResponse(res, 201, "Committee or Trustee details created successfully.", savedCommitteeOrTrustee);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error creating committee or trustee details.", err.message);
    }
};

// Update an existing committee or trustee entry
exports.updateCommitteeOrTrustee = async (req, res) => {
    const { name, position, type } = req.body;

    try {
        const committeeOrTrustee = await CommitteeOrTrustee.findById(req.params.id);
        if (!committeeOrTrustee) {
            return handleResponse(res, 404, "Committee or Trustee not found.");
        }

        // Get new image URL if uploaded
        const newProfileImage = req.convertedFiles?.images?.[0];

        // Delete old profile image only if a new one is uploaded
        if (newProfileImage && committeeOrTrustee.profileImage) {
            await deleteFiles([committeeOrTrustee.profileImage]);
        }

        // Update only the provided fields, keep existing values if unchanged
        committeeOrTrustee.name = name || committeeOrTrustee.name;
        committeeOrTrustee.position = position || committeeOrTrustee.position;
        committeeOrTrustee.type = type || committeeOrTrustee.type;
        committeeOrTrustee.profileImage = newProfileImage || committeeOrTrustee.profileImage;

        // Save the updated record
        const updatedCommitteeOrTrustee = await committeeOrTrustee.save();
        return handleResponse(res, 200, "Committee or Trustee updated successfully.", updatedCommitteeOrTrustee);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error updating committee or trustee details.", err.message);
    }
};

// Get all committee or trustee details
exports.getAllCommitteeOrTrustees = async (req, res) => {
    try {
        const committeeOrTrustees = await CommitteeOrTrustee.find().sort({ created_at: -1 });
        return handleResponse(res, 200, "Committee or Trustee details retrieved successfully.", committeeOrTrustees);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching committee or trustee details.", err.message);
    }
};

// Get committee or trustee details by ID
exports.getCommitteeOrTrusteeById = async (req, res) => {
    try {
        const committeeOrTrustee = await CommitteeOrTrustee.findById(req.params.id);
        if (!committeeOrTrustee) {
            return handleResponse(res, 404, "Committee or Trustee not found.");
        }
        return handleResponse(res, 200, "Committee or Trustee details retrieved successfully.", committeeOrTrustee);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching committee or trustee details.", err.message);
    }
};

// Delete a committee or trustee entry
exports.deleteCommitteeOrTrustee = async (req, res) => {
    try {
        const committeeOrTrustee = await CommitteeOrTrustee.findById(req.params.id);
        if (!committeeOrTrustee) {
            return handleResponse(res, 404, "Committee or Trustee not found.");
        }

        // Delete associated images if present
        if (committeeOrTrustee.images?.length > 0) {
            await deleteFiles(committeeOrTrustee.images);
        }

        await committeeOrTrustee.deleteOne();

        return handleResponse(res, 200, "Committee or Trustee deleted successfully.", committeeOrTrustee);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error deleting committee or trustee.", err.message);
    }
};


// Get committee or trustee details by type (Committee or Trustee)
exports.getCommitteeOrTrusteeByType = async (req, res) => {
    try {
        const { type } = req.query;

        // Validate the 'type' query parameter
        if (!type || !['Committee', 'Trustee', 'Leadership'].includes(type)) {
            return handleResponse(res, 400, "Invalid or missing type. Allowed types are 'Leadership', 'Committee' and 'Trustee'.");
        }

        // Query the database for the 'type'
        const members = await CommitteeOrTrustee.find({ type: type }).sort({ created_at: -1 });

        // Check if any members were found
        if (members.length === 0) {
            return handleResponse(res, 404, `${type} members not found.`);
        }

        // Return the filtered members
        return handleResponse(res, 200, `${type} members retrieved successfully.`, members);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error retrieving members.", err.message);
    }
};