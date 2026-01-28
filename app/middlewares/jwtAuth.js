const JWT = require("jsonwebtoken");
const crypto = require('crypto');
const { handleResponse } = require('../utils/helper');



exports.signAccessToken = (userId, user_role) => {
  return exports.generateToken(userId, user_role, process.env.ACCESS_TOKEN_SECRET);
};

exports.generateToken = (userId, user_role, secret, expiresIn = process.env.EXPIREIN) => {
  return new Promise((resolve, reject) => {
    const payload = {
      user_id: userId,
      user_role: user_role,
    };

    const options = {
      subject: `${userId}`,
      expiresIn,
    };

    JWT.sign(payload, secret, options, (err, token) => {
      if (err) reject(err);
      resolve(token);
    });
  });
};

exports.signResetToken = async (email) => {
  try {
    const payload = { email };
    const options = { expiresIn: '30m' };

    // Return a promise that resolves with the token
    return new Promise((resolve, reject) => {
      JWT.sign(payload, process.env.RESET_TOKEN_SECRET, options, (err, token) => {
        if (err) {
          console.error('Error signing reset token:', err);
          reject(err);
        } else {
          resolve(token);
        }
      });
    });
  } catch (err) {
    console.error('Error generating reset token:', err);
    throw new Error('Error generating reset token');
  }
};

exports.verifyToken = async (req, res, next) => {
  let token = req.headers.authorization
    ? req.headers.authorization.split(' ')[1]
    : req.headers['x-auth-token'] ||
    req.query.q ||
    req.body.token;


  if (!token) {
    return handleResponse(res, 401, "No token provided");
  }

  try {
    const decodedToken = JWT.verify(token, process.env.ACCESS_TOKEN_SECRET);
    if (!decodedToken) {
      return handleResponse(res, 401, "Invalid or expired token");
    }

    req.user = decodedToken;

    next();
  } catch (err) {
    return handleResponse(res, 401, "Invalid or expired token");
  }
};

exports.verifyResetToken = async (req, res, next) => {
  const { token } = req.params; 

  if (!token) {
      return handleResponse(res, 401, "No token provided");
  }

  try {
      const decodedToken = JWT.verify(token, process.env.RESET_TOKEN_SECRET);
      if (!decodedToken) {
          return handleResponse(res, 401, "Invalid or expired token");
      }

      req.user = decodedToken; 
      next();
  } catch (err) {
      return handleResponse(res, 401, "Invalid or expired token");
  }
};
exports.verifyAdmin = (req, res, next) => {
  const { user_role } = req.user;
  if (user_role !== 'admin') {
    return handleResponse(res, 403, "Access forbidden: Admins only");
  }
  next();
};

exports.verifyRole = (req, res) => {
  const { user_role, accessToken } = req.user;
  let dashboardUrl = '';
  let responseMessage = '';

  if (user_role === 'super_admin') {
    responseMessage = 'Super Admin Login successfully!';
  } else if (user_role === 'admin') {
    responseMessage = 'Admin Login successfully!';
  } else if (user_role === 'user') {
    responseMessage = 'User Login successfully!';
  }

  return handleResponse(res, 200, responseMessage, { accessToken, user_role });
};