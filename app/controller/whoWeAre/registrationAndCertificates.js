const { registrationAndCertificates } = require("../../model");
const { deleteFiles } = require('../../middlewares/upload');
const { handleResponse } = require("../../utils/helper");

// Create Registration Details with certificates
exports.createRegistrationDetails = async (req, res) => {
    const { status, trustRegNumberAndDate, reg12A, reg80G, pan, tds } = req.body;

    const certificateImages = req.convertedFiles?.images || [];

    if (!status || !trustRegNumberAndDate || !reg12A || !reg80G || !pan || !tds) {
        return handleResponse(res, 400, "All registration fields are required.");
    }

    try {
        const newRegistration = new registrationAndCertificates({ status, trustRegNumberAndDate, reg12A, reg80G, pan, tds, certificateImages });

        const savedRegistration = await newRegistration.save();
        return handleResponse(res, 201, "Registration details created successfully.", savedRegistration);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error creating registration details.", err.message);
    }
};

// Get all registration details
exports.getAllRegistrationDetails = async (req, res) => {
    try {
        const registrations = await registrationAndCertificates.find({});
        return handleResponse(res, 200, "Registration details fetched successfully.", registrations);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching registration details.", err.message);
    }
};

// Update Registration Details (with certificates)
exports.updateRegistrationDetails = async (req, res) => {
    const { status, trustRegNumberAndDate, reg12A, reg80G, pan, tds } = req.body;

    try {
        const registration = await registrationAndCertificates.findById(req.params.id);
        if (!registration) {
            return handleResponse(res, 404, "Registration not found.");
        }

        const newCertificateImages = req.convertedFiles?.images || [];

        if (newCertificateImages.length > 0 && registration.certificateImages?.length > 0) {
            await deleteFiles(registration.certificateImages);
        }

        registration.status = status || registration.status;
        registration.trustRegNumberAndDate = trustRegNumberAndDate || registration.trustRegNumberAndDate;
        registration.reg12A = reg12A || registration.reg12A;
        registration.reg80G = reg80G || registration.reg80G;
        registration.pan = pan || registration.pan;
        registration.tds = tds || registration.tds;
        registration.certificateImages = newCertificateImages.length > 0 ? newCertificateImages : registration.certificateImages;

        const updatedRegistration = await registration.save();
        return handleResponse(res, 200, "Registration details updated successfully.", updatedRegistration);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error updating registration details.", err.message);
    }
};

// Delete Registration Details
exports.deleteRegistrationDetails = async (req, res) => {
    try {
        const registration = await registrationAndCertificates.findById(req.params.id);
        if (!registration) {
            return handleResponse(res, 404, "Registration not found.");
        }

        // Delete associated images if present
        if (registration.images?.length > 0) {
            await deleteFiles(registration.images);
        }

        await registration.deleteOne();

        return handleResponse(res, 200, "Registration details deleted successfully.", registration);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error deleting registration details.", err.message);
    }
};

