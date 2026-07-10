const calendarYearService = require('../services/calendarYearService');
const pdfExtractionService = require('../services/pdfExtractionService');
const storageService = require('../services/storageService');
const touchPointService = require('../services/touchPointService');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/ApiResponse');

const createCalendarYear = async (req, res) => {
  const calendarYear = await calendarYearService.createCalendarYear(req.body.year);
  sendSuccess(res, 201, { calendarYear }, 'Calendar year created.');
};

const listCalendarYears = async (req, res) => {
  const calendarYears = await calendarYearService.listCalendarYears();
  sendSuccess(res, 200, { calendarYears });
};

const getCalendarYear = async (req, res) => {
  const calendarYear = await calendarYearService.getCalendarYearOrThrow(req.params.yearId);
  sendSuccess(res, 200, { calendarYear });
};

const uploadPdf = async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'No PDF file was uploaded.', 'FILE_MISSING');
  }
  const calendarYear = await calendarYearService.getCalendarYearOrThrow(req.params.yearId);
  const monthPages = await pdfExtractionService.extractCalendarPdf(req.file.buffer, calendarYear._id, calendarYear.year);
  sendSuccess(res, 200, { monthPages }, 'PDF processed successfully.');
};

const listMonthPages = async (req, res) => {
  const monthPages = await calendarYearService.listMonthPages(req.params.yearId);
  sendSuccess(res, 200, { monthPages });
};

const getMonthPage = async (req, res) => {
  const monthPage = await calendarYearService.getMonthPageOrThrow(req.params.monthPageId);
  sendSuccess(res, 200, { monthPage });
};

const serveFile = async (req, res) => {
  const splat = req.params.splat;
  const relativePath = Array.isArray(splat) ? splat.join('/') : splat;
  const exists = await storageService.fileExists(relativePath);
  if (!exists) {
    throw new ApiError(404, 'File not found.', 'NOT_FOUND');
  }
  const stream = storageService.readFile(relativePath);
  stream.on('error', () => {
    if (!res.headersSent) res.status(500).end();
  });
  stream.pipe(res);
};

const getTouchPoints = async (req, res) => {
  const touchPoints = await touchPointService.listByMonth(req.params.monthPageId);
  sendSuccess(res, 200, { touchPoints });
};

const saveTouchPoint = async (req, res) => {
  const { x, y, width, height, locked } = req.body;
  const touchPoint = await touchPointService.upsertTouchPoint(req.params.monthPageId, Number(req.params.date), {
    x,
    y,
    width,
    height,
    locked,
  });
  sendSuccess(res, 200, { touchPoint }, 'Saved.');
};

const deleteTouchPoint = async (req, res) => {
  await touchPointService.deleteTouchPoint(req.params.monthPageId, Number(req.params.date));
  sendSuccess(res, 200, null, 'Deleted.');
};

module.exports = {
  createCalendarYear,
  listCalendarYears,
  getCalendarYear,
  uploadPdf,
  listMonthPages,
  getMonthPage,
  serveFile,
  getTouchPoints,
  saveTouchPoint,
  deleteTouchPoint,
};
