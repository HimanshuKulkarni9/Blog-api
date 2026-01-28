const userRoutes = require("../routes/user/user");
const otpRoutes = require("../routes/otp/verifyMobileNumber");
const donationRoutes = require("../routes/donation/donation");
const bannerRoutes=require("../routes/pages/banner")
const contactRoutes=require("../routes/others/contactUs")
const social_mediaRoutes=require('../routes/others/social_media');
const projectRoutes=require('./projectAndCategory/project');
const categoryRoutes=require('./projectAndCategory/category');
const getInvolvedRoutes=require('../routes/pages/getInvolved');
const newsAndStories = require("../routes/pages/newsAndStories");
const registrationAndCertificates = require("../routes/whoWeAre/registrationAndCertificates");
const committeeOrTrustee = require("../routes/whoWeAre/committeeOrTrustee");
const gallery = require("../routes/pages/gallery");
const pagesDetails = require("../routes/pages/pagesDetails");
const subCategory = require("../routes/projectAndCategory/subCategory");
const quote = require("../routes/others/quotes");
const section = require("../routes/pages/sections");
const award = require("../routes/whoWeAre/award");
const events = require("../routes/projectAndCategory/events");
const latestUpdates = require("../routes/others/latestUpdates");
const count = require("../routes/others/count");

module.exports = (app) => {

    app.use("/api/v1/user", userRoutes);
    app.use("/api/v1/otp", otpRoutes);
    app.use("/api/v1/donation", donationRoutes);
    app.use("/api/v1/banner", bannerRoutes);
    app.use("/api/v1/contact",contactRoutes);
    app.use("/api/v1/socialmedia",social_mediaRoutes);
    app.use("/api/v1/project",projectRoutes);
    app.use("/api/v1/category",categoryRoutes);
    app.use("/api/v1/getInvolved",getInvolvedRoutes);
    app.use("/api/v1/newsAndStories",newsAndStories);
    app.use("/api/v1/registrationAndCertificates",registrationAndCertificates);
    app.use("/api/v1/committeeOrTrustee",committeeOrTrustee);
    app.use("/api/v1/gallery",gallery);
    app.use("/api/v1/pagesDetails",pagesDetails);
    app.use("/api/v1/subCategory",subCategory);
    app.use("/api/v1/quote",quote);
    app.use("/api/v1/section",section);
    app.use("/api/v1/award",award);
    app.use("/api/v1/events",events);
    app.use("/api/v1/latestUpdates",latestUpdates);
    app.use("/api/v1/count",count);

};
