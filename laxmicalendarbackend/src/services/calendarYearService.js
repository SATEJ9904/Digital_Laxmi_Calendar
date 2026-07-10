const CalendarYear = require('../models/CalendarYear');
const MonthPage = require('../models/MonthPage');
const ApiError = require('../utils/ApiError');

async function createCalendarYear(year) {
  const existing = await CalendarYear.findOne({ year });
  if (existing) {
    throw new ApiError(409, `A calendar year for ${year} already exists.`, 'DUPLICATE_YEAR');
  }
  return CalendarYear.create({ year });
}

async function listCalendarYears() {
  return CalendarYear.find().sort({ year: -1 });
}

async function getCalendarYearOrThrow(calendarYearId) {
  const calendarYear = await CalendarYear.findById(calendarYearId);
  if (!calendarYear) {
    throw new ApiError(404, 'Calendar year not found.', 'NOT_FOUND');
  }
  return calendarYear;
}

async function listMonthPages(calendarYearId) {
  return MonthPage.find({ calendarYearId }).sort({ month: 1 });
}

async function getMonthPageOrThrow(monthPageId) {
  const monthPage = await MonthPage.findById(monthPageId);
  if (!monthPage) {
    throw new ApiError(404, 'Month page not found.', 'NOT_FOUND');
  }
  return monthPage;
}

module.exports = {
  createCalendarYear,
  listCalendarYears,
  getCalendarYearOrThrow,
  listMonthPages,
  getMonthPageOrThrow,
};
