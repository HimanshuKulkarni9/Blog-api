const express = require('express');
const router = express.Router();
const { donation } = require('../../controller/index');
const { imageConversionMiddlewareMultiple } = require('../../middlewares/upload');


router.post('/send-otp', donation.generateOTP);
router.post('/verify-otp', donation.verifyOTP);
router.post('/add', imageConversionMiddlewareMultiple, donation.addDonation);
router.post('/create-order', donation.collectDonation);
router.post('/verify-payment', donation.verifyPayment);
router.get('/status/:status', donation.getDonationsByStatus);
router.get('/:donationId', donation.getDonationById);




module.exports = router;
