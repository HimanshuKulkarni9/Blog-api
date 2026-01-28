const Joi = require("joi");

exports.userRegistrationSchema = Joi.object({
  full_name: Joi.string().max(50).required(),
  email: Joi.string()
    .email({ tlds: { allow: ["com", "net", "org"] } })
    .required()
    .messages({
      "string.email": "Please provide a valid email",
      "string.empty": "Email cannot be empty",
    }),
  mobile: Joi.string()
    .pattern(/^[0-9]{10,13}$/)
    .required()
    .messages({
      "string.pattern.base":
        "Mobile number must be between 10 digits and contain only numbers.",
    }),
  password: Joi.string().min(8).required().messages({
    "string.min": "Password must be at least 8 characters long.",
    "string.empty": "Password cannot be empty.",
  }),
  confirmPassword: Joi.string().min(8).required().messages({
    "string.min": "Password must be at least 8 characters long.",
    "string.empty": "Password cannot be empty.",
  }),
  designations:Joi.string().min(2),
  user_role:Joi.string()
});

exports.forgatePasswordSchema=Joi.object({
  email:Joi.string().required()
})

exports.resetSchema=Joi.object({
  newPassword:Joi.string().required(),
  confirmPassword:Joi.string().required()
})

exports.userLoginSchema = Joi.object({
  email: Joi.string().email().max(50).required(),
  password: Joi.string().min(8).required(),
});

exports.bannerSchema = Joi.object({
  heading: Joi.string().min(3).required(),
});

exports.biographySchema = Joi.object({
  name: Joi.string().required(),
  title: Joi.string().required(),
  biography: Joi.string().required(),
  removeImages:Joi.string().optional()
});

exports.validationSchema = Joi.object({
  name: Joi.string().required(),
  title: Joi.string().required(),
  description: Joi.string().required(),
  removeImages:Joi.string().optional()
});

exports.newsSchema = Joi.object({
  latest_news: Joi.string().required(),
  headline: Joi.string().required(),
  description: Joi.string().required(),
  removeImages:Joi.string().optional()
});

exports.donationCollectionSchema = Joi.object({
  amount: Joi.number().required(),
  full_name: Joi.string().required(),
  email: Joi.string().required(),
  phone:Joi.string().required()

});

exports.bookListingSchema = Joi.object({
  author_name: Joi.string().required(),
  book_title: Joi.string().required(),
  description: Joi.string().required(),
  removeImages:Joi.string().optional()
});

exports.eventListingSchema = Joi.object({
  event_title: Joi.string().required(),
  organized_by: Joi.string().required(),
  description: Joi.string().required(),
  removeImages:Joi.string().optional()
});

exports.contactSchema=Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: ["com", "net", "org"] } })
    .required()
    .messages({
      "string.email": "Please provide a valid email",
      "string.empty": "Email cannot be empty",
    }),
    phone_no: Joi.string()
    .pattern(/^[0-9]{10,13}$/)
    .required()
    .messages({
      "string.pattern.base":
        "Phone number must be between 10 digits and contain only numbers.",
    }),
    location:Joi.string().required()
})
exports.gallerySchema=Joi.object({
  gallery_info: Joi.string().required(),
  gallery_description: Joi.string().required(),
  removeImages:Joi.string().optional()
})

exports.quoteSchema = Joi.object({
  name: Joi.string().max(50).required(),
  email: Joi.string().email().required(),
  mobile: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
  inquire: Joi.string().min(5).max(500).required(),
});
