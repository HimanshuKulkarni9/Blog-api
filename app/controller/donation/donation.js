const crypto = require('crypto');
const { Donation } = require('../../model/index');
const { sendEmailDonation } = require('../../utils/emailHandler');
const { handleResponse } = require('../../utils/helper');
const razorpayInstance = require('../../utils/razorpay');

exports.addDonation = async (req, res) => {
    try {
        const { name, mobile, email, city, amount, citizenship, donationType } = req.body;

        // Validate required fields
        if (!['indian', 'nri', 'foreign'].includes(citizenship)) {
            return handleResponse(res, 400, 'Invalid citizenship type.');
        }
        if (!['once', 'monthly'].includes(donationType)) {
            return handleResponse(res, 400, 'Invalid donation type.');
        }

        // Validate ID Proof
        const idProof = req.convertedFiles?.images || [];

        if (idProof.length === 0) {
            return handleResponse(res, 400, 'At least one ID proof is required.');
        }

        // Create a new donation entry
        const newDonation = new Donation({ name, mobile, email, amount, idProof, citizenship, donationType, city });

        await newDonation.save();

        return handleResponse(res, 201, 'Donation initiated successfully.', newDonation);
    } catch (error) {
        console.error('Error adding donation:', error);
        return handleResponse(res, 500, 'Error adding donation', error.message);
    }
};

exports.generateOTP = async (req, res) => {
    try {
        const { mobile } = req.body;

        if (!mobile) {
            return handleResponse(res, 400, 'Mobile number is required');
        }

        // Set a fixed OTP '123456'
        const otp = '123456'

        return handleResponse(res, 200, `OTP ${otp} sent to ${mobile}.`, { otp });
    } catch (error) {
        console.error('Error generating OTP:', error);
        return handleResponse(res, 500, 'Error generating OTP', error.message);
    }
};

exports.verifyOTP = async (req, res) => {
    try {
        const { mobile, otp } = req.body;

        // Validate mobile and OTP
        if (!mobile || !otp) {
            return handleResponse(res, 400, 'Mobile number and OTP are required.');
        }

        // Find the donation by mobile number
        const donation = await Donation.findOne({ mobile });
        if (!donation) {
            return handleResponse(res, 404, 'Donation not found for this mobile number');
        }

        // Check if OTP matches the fixed OTP
        if (otp !== '123456') {
            return handleResponse(res, 400, 'Invalid OTP');
        }

        return handleResponse(res, 200, 'OTP verified successfully. Proceed to payment.');
    } catch (error) {
        console.error('Error verifying OTP:', error);
        return handleResponse(res, 500, 'Error verifying OTP', error.message);
    }
};

exports.collectDonation = async (req, res) => {
    const { donationId } = req.body;

    try {
        const donation = await Donation.findById(donationId);

        // if (!donation || !donation.otpVerified) {
        //     return handleResponse(res, 400, 'OTP verification required before payment.');
        // }

        const orderOptions = {
            amount: donation.amount * 100,
            currency: 'INR',
            receipt: `receipt_${new Date().getTime()}`,
            payment_capture: 1,
        };

        const order = await razorpayInstance.orders.create(orderOptions);

        if (!order) {
            return handleResponse(res, 500, 'Error creating Razorpay order');
        }

        donation.orderId = order.id;
        await donation.save();

        return handleResponse(res, 201, 'Payment order created successfully.', {
            orderId: order.id,
            amount: donation.amount,
        });
    } catch (error) {
        console.error('Error creating payment order:', error);
        return handleResponse(res, 500, 'Error creating payment order', error.message);
    }
};

exports.verifyPayment = async (req, res) => {
    try {
        const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = JSON.parse(req.body.body);

        const generatedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');

        if (generatedSignature !== razorpay_signature) {
            return handleResponse(res, 400, 'Signature mismatch');
        }

        const payment = await razorpayInstance.payments.fetch(razorpay_payment_id);
        if (payment.status !== 'captured' || payment.order_id !== razorpay_order_id) {
            return handleResponse(res, 400, 'Payment not captured or incorrect order ID');
        }

        const donation = await Donation.findOne({ orderId: razorpay_order_id });
        if (!donation) return handleResponse(res, 404, 'Donation not found for the provided orderId');

        // Mark payment as completed
        donation.paymentStatus = 'completed';
        donation.paymentId = razorpay_payment_id;
        await donation.save();

        const receiptLink = `${process.env.BASE_URL}/receipts/receipt_${donation.paymentId}.pdf`;

        // Send success email
        await sendEmailDonation(
            donation.email,
            "Donation Successful - Download Your Receipt",
            "donationSuccess",
            {
                full_name: donation.name,
                amount: donation.amount,
                donationType: donation.donationType,
                paymentId: donation.paymentId,
                receiptLink
            },
            donation
        );

        return handleResponse(res, 200, 'Payment verified and donation successful. Receipt sent via email.');
    } catch (error) {
        console.error('Error verifying payment:', error);
        return handleResponse(res, 500, 'Error verifying payment', error.message);
    }
};

exports.getDonationsByStatus = async (req, res) => {
    try {
        const { status } = req.params;
        const validStatuses = ['pending', 'completed', 'failed'];

        if (!validStatuses.includes(status)) {
            return handleResponse(res, 400, 'Invalid status provided');
        }

        const donations = await Donation.find({ paymentStatus: status });
        return handleResponse(res, 200, `Donations with status: ${status}`, donations);
    } catch (error) {
        console.error('Error fetching donations:', error);
        return handleResponse(res, 500, 'Error fetching donations', error.message);
    }
};

exports.getDonationById = async (req, res) => {
    try {
        const { donationId } = req.params;
        const donation = await Donation.findById(donationId);

        if (!donation) return handleResponse(res, 404, 'Donation not found');
        return handleResponse(res, 200, 'Donation details fetched successfully.', donation);
    } catch (error) {
        console.error('Error fetching donation:', error);
        return handleResponse(res, 500, 'Error fetching donation', error.message);
    }
};