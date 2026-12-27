
const express = require("express");
const multer = require("multer");

const authenticateToken = require("../middleware/authMiddleware");
const upload = require("../services/fileService");

const {
  uploadDocument,
  getDocuments,
} = require("../controllers/documentController");

const router = express.Router();

// Handle file upload and Multer errors
function handleFileUpload(req, res, next) {
  upload.single("file")(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          success: false,
          message: "File size must not exceed 20 MB",
        });
      }
    }

    if (error.code === "UNSUPPORTED_FILE_TYPE") {
      return res.status(415).json({
        success: false,
        message: "Only PDF and DOCX files are allowed",
      });
    }

    return res.status(400).json({
      success: false,
      message: "File upload failed",
    });
  });
}

// Upload a document
router.post(
  "/",
  authenticateToken,
  handleFileUpload,
  uploadDocument
);

// Get current user's documents
router.get(
  "/",
  authenticateToken,
  getDocuments
);

module.exports = router;
