const multer = require("multer");
const path = require("path");
const sharp = require("sharp");
const fs = require("fs");

// Define uploads directory
// const uploadDir = path.join(__dirname, "../../uploads");

// Ensure uploads folder exists
// if (!fs.existsSync(uploadDir)) {
//   fs.mkdirSync(uploadDir, { recursive: true });
// }

// Multer storage for memory (we'll save it manually after processing)
const storage = multer.memoryStorage();

// Allowed file types
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
  if (!allowedTypes.includes(file.mimetype)) {
    return cb(new Error("Invalid file type. Only JPEG, PNG, and JPG are allowed."), false);
  }
  cb(null, true);
};

// Single file upload middleware
const uploadSingle = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // Max 50MB
  fileFilter,
}).single("image");

// Multiple file upload middleware
const uploadMultiple = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter,
}).fields([
  { name: "birthplace_media", maxCount: 10 },
  { name: "events_media", maxCount: 10 },
  { name: "exhibitions_media", maxCount: 10 },
  { name: "online_media", maxCount: 10 },
  { name: "cover_image", maxCount: 10 },
  { name: "images", maxCount: 10 },
  { name: "case_studies", maxCount: 10 },
  { name: "stories", maxCount: 10 },
]);

// Array upload for multiple images
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
}).array("images", 10);

// Save single image to local folder as WebP
const convertSingleImageToWebP = async (req, res, next) => {
  try {
    if (!req.file) {
      return next();
    }

    // Generate WebP file name and save path
    const fileName = `${Date.now()}-${path.parse(req.file.originalname).name}.webp`;
    const filePath = path.join(uploadDir, fileName);

    // Convert to WebP and save
    await sharp(req.file.buffer).webp().toFile(filePath);

    // Attach file path to req for further processing
    req.file.path = `/uploads/${fileName}`;
    req.file.mimetype = "image/webp";
    next();
  } catch (err) {
    console.error("Error converting and saving single image:", err);
    next(err);
  }
};

// Save multiple images to local folder as WebP
const convertImagesToWebPMultiple = async (req, res, next) => {
  try {
    if (!req.files || Object.keys(req.files).length === 0) {
      return next();
    }

    const promises = Object.keys(req.files).map(async (field) => {
      const files = req.files[field];
      for (const file of files) {
        const fileName = `${Date.now()}-${path.parse(file.originalname).name}.webp`;
        const filePath = path.join(uploadDir, fileName);

        // Convert to WebP and save
        await sharp(file.buffer).webp().toFile(filePath);

        // Attach file path info to each file
        file.path = `/uploads/${fileName}`;
        file.mimetype = "image/webp";
      }
    });

    await Promise.all(promises);
    next();
  } catch (err) {
    console.error("Error converting and saving multiple images:", err);
    next(err);
  }
};

// Save array of images to local folder as WebP
const convertImagesToWebP = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return next();
    }

    const promises = req.files.map(async (file) => {
      const fileName = `${Date.now()}-${path.parse(file.originalname).name}.webp`;
      const filePath = path.join(uploadDir, fileName);

      // Convert to WebP and save
      await sharp(file.buffer).webp().toFile(filePath);

      // Attach file path info to each file
      file.path = `/uploads/${fileName}`;
      file.mimetype = "image/webp";
    });

    await Promise.all(promises);
    next();
  } catch (err) {
    console.error("Error converting and saving array of images:", err);
    next(err);
  }
};

module.exports = { upload, convertImagesToWebP, uploadMultiple, convertImagesToWebPMultiple, uploadSingle, convertSingleImageToWebP, };
