
const fs = require("fs/promises");
const path = require("path");
const mammoth = require("mammoth");
const pdfjsLib = require("pdfjs-dist/legacy/build/pdf.mjs");

async function extractDocumentText(filePath, mimeType) {
  const extension = path.extname(filePath).toLowerCase();

  // Extract text from PDF
  if (extension === ".pdf" && mimeType === "application/pdf") {
    const fileBuffer = await fs.readFile(filePath);

    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(fileBuffer),
      useSystemFonts: true,
    });

    const pdfDocument = await loadingTask.promise;

    let extractedText = "";

    for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber++) {
      const page = await pdfDocument.getPage(pageNumber);
      const textContent = await page.getTextContent();

      const pageText = textContent.items
        .map((item) => item.str)
        .join(" ");

      extractedText += pageText + "\n";
    }

    return {
      text: extractedText.trim(),
      pages: pdfDocument.numPages,
    };
  }

  // Extract text from DOCX
  if (
    extension === ".docx" &&
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const result = await mammoth.extractRawText({
      path: filePath,
    });

    return {
      text: result.value.trim(),
      pages: 0,
    };
  }

  throw new Error("Unsupported document format");
}

module.exports = extractDocumentText;
