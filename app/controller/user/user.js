const mongoose = require('mongoose');
const bcrypt = require("bcrypt");
const { userLoginSchema, userRegistrationSchema, forgatePasswordSchema, resetSchema } = require('../../vailidators/validaters');
const { handleResponse, errorResponse, successResponse } = require('../../utils/helper');
const { Users, Testimonials, Donation } = require('../../model');
const cloudinary = require("../../middlewares/cloudinaryConfig");
const { jwtAuthentication } = require("../../middlewares")
const { sendResetEmail, sendEmail } = require("../../utils/emailHandler");

// Create a new admin user
exports.createAdmin = async (req, res) => {
    const { error } = userRegistrationSchema.validate(req.body);
    if (error) {
        return errorResponse(res, error.details[0].message, 400);
    }

    const { full_name, email, mobile, password, confirmPassword, designations } = req.body;

    if (password !== confirmPassword) {
        return handleResponse(res, 400, 'Passwords do not match');
    }

    try {
        const existingUser = await Users.findOne({ email });
        if (existingUser) {
            return handleResponse(res, 400, 'Email is already registered.');
        }

        const data = { full_name, email, mobile, password, user_role: 'admin', designations };

        // Check for image upload
        const mediaUrls = req.convertedFiles?.images || [];
        if (mediaUrls.length > 0) {
            data.image = mediaUrls[0];
        }

        const newUser = new Users(data);
        await newUser.save();
        await sendEmail(email, 'Welcome to DAVKT - Admin Account Created', 'adminCreation', { full_name, email, password });

        return successResponse(res, 'Admin user created successfully!', newUser, 201);
    } catch (error) {
        console.error(error);
        return errorResponse(res, 'An unexpected error occurred while creating the admin.', 500);
    }
};

// Register a user trustees vai admin
exports.registerUser = async (req, res) => {
    const { error } = userRegistrationSchema.validate(req.body);
    if (error) {
        return handleResponse(res, 400, error.details[0].message);
    }

    const { full_name, email, mobile, password, confirmPassword, designations, user_role } = req.body;

    if (password !== confirmPassword) {
        return handleResponse(res, 400, 'Passwords do not match');
    }

    try {
        const existingUser = await Users.findOne({ email });
        if (existingUser) {
            return handleResponse(res, 400, 'Email is already registered.');
        }

        const data = { full_name, email, mobile, password, user_role, designations };


        const newUser = new Users(data);
        await newUser.save();
        await sendEmail(email, 'Welcome to DAVKT - Registration Successful', 'registration', { full_name, email, password });

        handleResponse(res, 201, 'User created successfully!', newUser);
    } catch (error) {
        console.error(error);
        handleResponse(res, 500, error.message || 'Error registering user');
    }
};

// Register a user
exports.registerUsers = async (req, res) => {
    const { error } = userRegistrationSchema.validate(req.body);
    if (error) {
        return handleResponse(res, 400, error.details[0].message);
    }

    const { full_name, email, mobile, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
        return handleResponse(res, 400, 'Passwords do not match');
    }

    try {
        const existingUser = await Users.findOne({ email });
        if (existingUser) {
            return handleResponse(res, 400, 'Email is already registered.');
        }

        const data = { full_name, email, mobile, password, user_role: 'user' };

        const newUser = new Users(data);
        await newUser.save();

        await sendEmail(email, 'Welcome to DAVKT - Registration Successful', 'registration', { full_name, email });

        handleResponse(res, 201, 'User registered successfully!', newUser);
    } catch (error) {
        console.error('Error registering user:', error);
        handleResponse(res, 500, 'Error registering user', error.message);
    }
};

exports.loginUser = async (req, res, next) => {
    const { error } = userLoginSchema.validate(req.body);
    if (error) return handleResponse(res, 400, error.details[0].message);

    const { email, password } = req.body;

    try {
        const user = await Users.findOne({ email });
        if (!user) {
            return handleResponse(res, 400, 'Invalid username or password.');
        }

        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return handleResponse(res, 400, 'Invalid username or password.');
        }

        const accessToken = await jwtAuthentication.signAccessToken(user.id, user.user_role);



        req.user = { id: user.id, user_role: user.user_role, accessToken: accessToken };

        next();

    } catch (error) {
        return handleResponse(res, 500, 'An unexpected error occurred during login.', error.message);
    }
};

exports.me = async (req, res) => {
    try {
        if (!req.user || !req.user.user_id) {
            return handleResponse(res, 401, "Unauthorized user");
        }

        // Fetch user details
        const user = await Users.findOne({ _id: req.user.user_id });

        if (!user) {
            return handleResponse(res, 404, "User not found");
        }

        // Fetch donations based on user's mobile number
        const donations = await Donation.find({ mobile: user.mobile });

        // Remove password before sending response
        user.password = undefined;

        // Send user details along with donations
        handleResponse(res, 200, "User details retrieved successfully!", { user, donations });
    } catch (error) {
        console.error("Error retrieving user profile:", error);
        return handleResponse(res, 500, "Internal server error", error.message);
    }
};

// Update user details
exports.updateUser = async (req, res) => {
    
    const { error } = userRegistrationSchema.validate(req.body);
    if (error) {
        return handleResponse(res, 400, error.details[0].message);
    }

    const { full_name, email, mobile, } = req.body;
    const userId = req.params.id;

    try {
        const existingUser = await Users.findById(userId);
        if (!existingUser) {
            return handleResponse(res, 404, 'User not found.');
        }

        // If the user role is "trustees" or "user", restrict updates to name, email, and mobile
        if (existingUser.user_role === 'trustees' || existingUser.user_role === 'user') {
            if (full_name) existingUser.full_name = full_name;
            if (email) existingUser.email = email;
            if (mobile) existingUser.mobile = mobile;
        }

        // Check for email conflicts
        if (email && existingUser.email !== email) {
            const emailConflict = await Users.findOne({ email });
            if (emailConflict) {
                return handleResponse(res, 400, 'Email is already registered.');
            }
        }

        const updatedUser = await existingUser.save();
        await sendEmail(email, 'Your Account Information Updated', 'userUpdate', { full_name, email, mobile });

        return handleResponse(res, 200, 'User updated successfully!', { updatedUser });
    } catch (error) {
        console.error(error);
        return handleResponse(res, 500, error.message);
    }
};

exports.getAllUsers = async (req, res) => {
    try {

        const data = await Users.find({ user_role: 'user' });

        if (!data || data.length === 0) {
            return handleResponse(res, 404, "No User found in the database");
        }

        return handleResponse(res, 200, "User fetched successfully!", data);
    } catch (error) {
        return handleResponse(res, 500, "Error fetching User details", error.message);
    }
};

exports.deletUserbyId = async (req, res) => {
    try {

        if (!req.params.id || !mongoose.Types.ObjectId.isValid(req.params.id)) {
            return handleResponse(res, 400, "The provided ID is not valid. Please provide a valid ID.");
        }

        const data = await Users.findByIdAndDelete(req.params.id);
        if (!data) {
            return handleResponse(res, 404, "User details not found");
        }

        return handleResponse(res, 200, "User  deleted successfully", data);
    } catch (error) {
        return handleResponse(res, 500, "Error deleting user ", error.message);
    }
};

exports.forgatePassword = async (req, res) => {
    try {
        const { error } = forgatePasswordSchema.validate(req.body);
        if (error) {
            return handleResponse(res, 400, error.details[0].message);
        }

        const { email } = req.body;

        const user = await Users.findOne({ email });

        if (!user) {
            return handleResponse(res, 404, "User is not registered");
        }

        const resetToken = await jwtAuthentication.signResetToken(email);

        await user.save();
        await sendResetEmail(user.email, resetToken);

        return handleResponse(res, 200, "Password reset email sent successfully", { token: resetToken });
    } catch (error) {
        console.error(error);
        return handleResponse(res, 400, error.message || "An error occurred during the password reset process");
    }
};

exports.resetPassword = async (req, res) => {
    const { newPassword, confirmPassword } = req.body;
 
    const { email } = req.user;

    // Validate input with Joi or any schema
    const { error } = resetSchema.validate(req.body);
    if (error) {
        return handleResponse(res, 400, error.details[0].message);
    }

    try {
        const user = await Users.findOne({ email: email });

        if (!user) {
            return handleResponse(res, 404, 'User not found');
        }

        // Check if new password and confirmPassword match
        if (newPassword !== confirmPassword) {
            return handleResponse(res, 400, 'Passwords do not match');
        }

        user.confirmPassword = newPassword; 
        user.password = newPassword;
        await user.save();

        return handleResponse(res, 200, 'Password has been successfully reset');
    } catch (err) {
        console.error('Error resetting password:', err);
        return handleResponse(res, 400, err.message || 'An error occurred during the password reset process');
    }
};



