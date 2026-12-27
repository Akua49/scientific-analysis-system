
const fs = require("fs/promises");
const Document = require("../models/Document");
const extractDocumentText = require("../services/documentParser");

// Upload document
async function uploadDocument(req, res) {
  let uploadedFilePath = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a file",
      });
    }

    uploadedFilePath = req.file.path;

    const extractedData = await extractDocumentText(
      req.file.path,
      req.file.mimetype
    );

    const document = await Document.create({
      filename: req.file.originalname,
      user: req.user.userId,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      language: "en",
      pages: extractedData.pages,
      extractedText: extractedData.text,
      status: "completed",
    });

    return res.status(201).json({
      id: document._id,
      filename: document.filename,
      language: document.language,
      pages: document.pages,
      uploadedAt: document.uploadedAt,
      extractedText: document.extractedText,
    });
  } catch (error) {
    console.error("Document upload error:", error.message);

    if (uploadedFilePath) {
      await fs.unlink(uploadedFilePath).catch(() => {});
    }

    return res.status(500).json({
      success: false,
      message: "Failed to process document",
    });
  }
}

// Get current user's documents
async function getDocuments(req, res) {
  try {
    const documents = await Document.find({
      user: req.user.userId,
    }).sort({ uploadedAt: -1 });

    const result = documents.map((document) => ({
      id: document._id,
      filename: document.filename,
      language: document.language,
      pages: document.pages,
      uploadedAt: document.uploadedAt,
    }));

    return res.status(200).json(result);
  } catch (error) {
    console.error("Get documents error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve documents",
    });
  }
}

module.exports = {
  uploadDocument,
  getDocuments,
};
