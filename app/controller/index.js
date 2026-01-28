

module.exports = {
    users: require('./user/user'),
    otp: require('./otp/verifyMobileNumber'),
    donation: require('./donation/donation'),
    banner:require('./pages/banner'),
    contact:require('./others/contactUs'),
    social_media:require('./others/social_media'),
    Project:require('./projectAndCategory/project'),
    Category:require('./projectAndCategory/category'),
    GetInvolved:require('./pages/getInvolved'),
    NewsAndStories:require('./pages/newsAndStories'),
    RegistrationAndCertificates:require('./whoWeAre/registrationAndCertificates'),
    CommitteeOrTrustee:require('./whoWeAre/committeeOrTrustee'),
    Gallery:require('./pages/gallery'),
    PagesDetails:require('./pages/pagesDetails'),
    SubCategory:require('./projectAndCategory/subCategory'),
    Quote:require('./others/quotes'),
    Section:require('./pages/sections'),
    Award:require('./whoWeAre/award'),
    Events:require('./projectAndCategory/events'),
    LatestUpdates:require('./others/latestUpdates'),
    Count:require('./others/count'),
    
}