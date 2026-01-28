const multer = require("multer");
const path = require("path");
const fs = require("fs");
// const fs = require("fs").promises;
const sharp = require("sharp");



const imageConversionMiddlewareMultiple = (req, res, next) => {
  const BASE_PATH = path.join(__dirname, "../../uploads");

  if (!fs.existsSync(BASE_PATH)) {
    fs.mkdirSync(BASE_PATH, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, BASE_PATH);
    },
    filename: function (req, file, cb) {
      const fileNameWithoutExt = path.parse(file.originalname).name;
      cb(null, fileNameWithoutExt + Date.now() + path.extname(file.originalname));
    },
  });

  const fileFilter = (req, file, cb) => {
    cb(null, true);
  };

  const upload = multer({
    storage: storage,
    limits: { fileSize: 1024 * 1024 * 1024 * 5 },
    fileFilter: fileFilter,
  });

  upload.fields([
    { name: "birthplace_media", maxCount: 10 },
    { name: "events_media", maxCount: 10 },
    { name: "exhibitions_media", maxCount: 10 },
    { name: "online_media", maxCount: 10 },
    { name: "cover_image", maxCount: 10 },
    { name: "images", maxCount: 10 },
    { name: "cover_image", maxCount: 10 },
    { name: "case_studies", maxCount: 10 },
    { name: "stories", maxCount: 10 },
    { name: "idProof", maxCount: 10 }
  ])(req, res, async (err) => {

    if (err) {
      // Detailed error handling
      console.error("Error in image upload middleware: ", err);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).send({ message: "File size exceeded. Maximum allowed size is 5MB." });
      }
      if (err instanceof multer.MulterError) {
        return res.status(400).send({ message: `Multer error: ${err.message}` });
      }
      return res.status(400).send({ message: `File upload failed: ${err.message}` });
    }

    if (!req.files || Object.keys(req.files).length === 0) {
      req.convertedFiles = {}; 
      return next();
    }

    const fileKeys = Object.keys(req.files);
    let convertedFiles = {};

    try {
      for (const key of fileKeys) {
        const files = req.files[key];
        const convertedFilePaths = [];

        for (const file of files) {
          const uploadedFilePath = path.join(BASE_PATH, file.filename);
          const webpFileName = Date.now() + "-" + file.originalname.split('.')[0] + ".webp";
          const webpFilePath = path.join(BASE_PATH, webpFileName);

          await sharp(uploadedFilePath).webp({ quality: 80 }).toFile(webpFilePath);

          fs.unlinkSync(uploadedFilePath);

          const convertedFileUrl = `${process.env.LiveLink}/media/${webpFileName}`;

          convertedFilePaths.push(convertedFileUrl);
        }

        convertedFiles[key] = convertedFilePaths;
      }

      req.convertedFiles = convertedFiles;

      next();
    } catch (error) {
      console.error("Error converting images to webp:", error);
      return res.status(500).send({ message: "Failed to convert images." });
    }
  });
};

// Video upload middleware 
const videoUploadMiddleware = (req, res, next) => {
  const BASE_PATH = path.join(__dirname, "../../uploads");

  if (!fs.existsSync(BASE_PATH)) {
    fs.mkdirSync(BASE_PATH, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, BASE_PATH); // Save videos inside the uploads folder
    },
    filename: function (req, file, cb) {
      const fileNameWithoutExt = path.parse(file.originalname).name;
      cb(null, fileNameWithoutExt + Date.now() + path.extname(file.originalname));
    },
  });

  const fileFilter = (req, file, cb) => {
    const validVideoTypes = ["video/mp4", "video/avi", "video/mkv", "video/mov"];
    if (validVideoTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only videos are allowed."), false);
    }
  };

  const upload = multer({
    storage: storage,
    limits: { fileSize: 1024 * 1024 * 1024 * 50 }, // Max file size: 50 MB
    fileFilter: fileFilter,
  });

  upload.array("videos", 10)(req, res, (err) => {
    if (err) {
      console.error("Error in video upload:", err);
      return res.status(400).send({ message: "File upload failed." });
    }

    if (!req.files) {
      return res.status(400).send({ message: "No files were uploaded." });
    }

    const uploadedFiles = req.files;
    let videoFilePaths = [];

    try {
      // Log the uploaded file paths to check the file storage location
      uploadedFiles.forEach((file) => {

        const filePath = path.join(BASE_PATH, file.filename);

        if (!fs.existsSync(filePath)) {
          console.error("File does not exist at path:", filePath);
        } else {
          const videoFileUrl = `${process.env.LiveLink}/media/${file.filename}`;
          videoFilePaths.push(videoFileUrl);
        }
      });

      req.convertedFiles = { videos: videoFilePaths };
      next();
    } catch (error) {
      console.error("Error handling video uploads:", error);
      return res.status(500).send({ message: "Failed to upload videos." });
    }
  });
};

/**
 * Deletes files from the uploads folder.
 * @param {string[]} fileUrls - Array of file URLs to delete.
 */
const deleteFiles = async (fileUrls) => {
  if (!Array.isArray(fileUrls) || fileUrls.length === 0) return;

  await Promise.all(
    fileUrls.map(async (fileUrl) => {
      try {
        const fileName = path.basename(fileUrl); // Extract filename from URL
        const filePath = path.join(__dirname, "../../uploads", fileName);
        if (fs.existsSync(filePath)) {
          await fs.promises.unlink(filePath);
          console.log(`Deleted file: ${fileName}`);
        } else {
          console.warn(`File not found: ${filePath}`);
        }
      } catch (error) {
        console.error(`Failed to delete file: ${fileUrl}`, error);
      }
    })
  );
};

module.exports = { imageConversionMiddlewareMultiple, videoUploadMiddleware, deleteFiles };
