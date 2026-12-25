
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const uploadDirectory = path.join(__dirname, "../uploads");

// Create uploads directory if it does not exist
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Configure file storage
const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${crypto.randomUUID()}${extension}`;

    callback(null, uniqueName);
  },
});

// Validate uploaded files
function fileFilter(req, file, callback) {
  const extension = path.extname(file.originalname).toLowerCase();

  const allowedTypes = {
    ".pdf": ["application/pdf"],
    ".docx": [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
  };

  const isAllowed =
    allowedTypes[extension] &&
    allowedTypes[extension].includes(file.mimetype);

  if (!isAllowed) {
    const error = new Error("Only PDF and DOCX files are allowed");
    error.code = "UNSUPPORTED_FILE_TYPE";

    return callback(error);
  }

  callback(null, true);
}

// Configure Multer
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 1,
  },
});

module.exports = upload;
