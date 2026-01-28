const axios = require('axios');

exports.sendOTP = async (mobile, otp) => {
    const smsApiUrl = `https://api.smsgateway.com/send?phone=${mobile}&message=Your OTP is ${otp}&key=API_KEY`;
    await axios.get(smsApiUrl);
};