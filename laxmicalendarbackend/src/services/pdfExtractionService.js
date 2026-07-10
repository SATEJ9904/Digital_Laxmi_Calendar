const sharp = require('sharp');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');
const storageService = require('./storageService');
const loadMupdf = require('./mupdfLoader');
const CalendarYear = require('../models/CalendarYear');
const MonthPage = require('../models/MonthPage');

const MAX_PREVIEW_LONG_EDGE = 2000;

function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

async function renderPage(mupdf, doc, pageIndex) {
  const dpi = config.pdfRenderDpi;
  const scale = dpi / 72;
  const matrix = mupdf.Matrix.scale(scale, scale);
  const page = doc.loadPage(pageIndex);
  const pixmap = page.toPixmap(matrix, mupdf.ColorSpace.DeviceRGB, false);
  const png = Buffer.from(pixmap.asPNG());
  return png;
}

// Validates the PDF, renders every page, persists files, and returns everything
// needed to build the MonthPage documents. Does NOT write to Mongo itself - the
// caller does one insertMany + one CalendarYear update at the end, so a mid-pipeline
// failure (bad page, disk error) can never leave a half-created year in the database.
async function extractCalendarPdf(pdfBuffer, calendarYearId, year) {
  const { fileTypeFromBuffer } = await import('file-type');
  const detected = await fileTypeFromBuffer(pdfBuffer);
  if (!detected || detected.mime !== 'application/pdf') {
    throw new ApiError(422, 'The uploaded file is not a valid PDF.', 'INVALID_FILE_TYPE');
  }

  const mupdf = await loadMupdf();
  let doc;
  try {
    doc = mupdf.Document.openDocument(pdfBuffer, 'application/pdf');
  } catch {
    throw new ApiError(422, 'The uploaded PDF could not be opened. It may be corrupted.', 'INVALID_PDF');
  }

  const pageCount = doc.countPages();
  if (pageCount !== 12 && pageCount !== 13) {
    throw new ApiError(
      422,
      `Calendar PDFs must have exactly 12 pages (Jan-Dec) or 13 pages (Jan-Dec + Ad Links). This file has ${pageCount}.`,
      'INVALID_PAGE_COUNT',
      { pageCount }
    );
  }

  const originalPdfPath = await storageService.savePdf(pdfBuffer, calendarYearId);

  const monthPageDocs = [];
  const monthCount = pageCount === 13 ? 12 : pageCount;

  for (let i = 0; i < monthCount; i++) {
    const pageNumber = i + 1;
    const month = pageNumber;

    const rawPng = await renderPage(mupdf, doc, i);

    const previewSharp = sharp(rawPng).resize({
      width: MAX_PREVIEW_LONG_EDGE,
      height: MAX_PREVIEW_LONG_EDGE,
      fit: 'inside',
      withoutEnlargement: true,
    });
    const previewBuffer = await previewSharp.png({ compressionLevel: 8 }).toBuffer();
    const previewMeta = await sharp(previewBuffer).metadata();

    const thumbnailBuffer = await sharp(rawPng)
      .resize({ width: config.thumbnailWidth, withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();

    const previewImagePath = await storageService.saveImage(
      previewBuffer,
      'previews',
      `${calendarYearId}-month${month}.png`
    );
    const thumbnailPath = await storageService.saveImage(
      thumbnailBuffer,
      'thumbnails',
      `${calendarYearId}-month${month}.jpg`
    );

    monthPageDocs.push({
      calendarYearId,
      month,
      pageNumber,
      previewImagePath,
      thumbnailPath,
      previewWidth: previewMeta.width,
      previewHeight: previewMeta.height,
      mappingStatus: 'not_started',
      totalDates: daysInMonth(year, month),
      mappedDates: 0,
    });
  }

  const hasAdLinksPage = pageCount === 13;

  await MonthPage.insertMany(monthPageDocs);
  await CalendarYear.updateOne(
    { _id: calendarYearId },
    { $set: { originalPdfPath, pageCount, hasAdLinksPage } }
  );

  return MonthPage.find({ calendarYearId }).sort({ month: 1 });
}

module.exports = { extractCalendarPdf };
