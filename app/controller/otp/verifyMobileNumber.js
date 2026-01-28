// const admin = require('../../middlewares/firebase');
// const axios = require('axios');

// const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY;

// // Send OTP without creating a user
// exports.sendOtpToUser = async (req, res) => {
//     const { mobile } = req.body;

//     try {
//         const phoneNumber = `+91${mobile}`;

//         // Send OTP via Firebase API
//         const response = await axios.post(
//             `https://identitytoolkit.googleapis.com/v1/accounts:sendVerificationCode?key=${FIREBASE_API_KEY}`,
//             {
//                 phoneNumber,
//                 recaptchaToken: 'RECAPTCHA_TOKEN',
//             }
//         );

//         res.status(200).json({ success: true, message: 'OTP sent successfully.', sessionInfo: response.data.sessionInfo, });
//     } catch (error) {
//         console.error('Error sending OTP:', error);
//         res.status(500).json({ success: false, message: 'Error sending OTP.', error: error.response ? error.response.data : error.message, });
//     }
// };

// // Verify OTP without creating a user
// exports.verifyOtp = async (req, res) => {
//     const { sessionInfo, otp } = req.body;

//     try {
//         // Verify OTP via Firebase API
//         const response = await axios.post(
//             `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPhoneNumber?key=${FIREBASE_API_KEY}`,
//             {
//                 sessionInfo,
//                 code: otp,
//             }
//         );

//         res.status(200).json({ success: true, message: 'OTP verified successfully.', phoneNumber: response.data.phoneNumber, });
//     } catch (error) {
//         console.error('Error verifying OTP:', error);
//         res.status(500).json({ success: false, message: 'OTP verification failed.', error: error.response ? error.response.data : error.message, });
//     }
// };


