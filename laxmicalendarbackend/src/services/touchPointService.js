const TouchPoint = require('../models/TouchPoint');
const MonthPage = require('../models/MonthPage');
const ApiError = require('../utils/ApiError');

const EPSILON = 0.001;

function assertWithinBounds(rect) {
  if (rect.x + rect.width > 1 + EPSILON || rect.y + rect.height > 1 + EPSILON) {
    throw new ApiError(400, 'The mapped region extends outside the page.', 'RECT_OUT_OF_BOUNDS');
  }
}

// Idempotent - safe to call defensively after any bulk operation (e.g. version restore).
async function recomputeMonthCounts(monthPageId) {
  const mappedDates = await TouchPoint.countDocuments({ monthPageId });
  const monthPage = await MonthPage.findById(monthPageId);
  if (!monthPage) return;

  const mappingStatus =
    mappedDates === 0 ? 'not_started' : mappedDates >= monthPage.totalDates ? 'completed' : 'in_progress';

  await MonthPage.updateOne({ _id: monthPageId }, { $set: { mappedDates, mappingStatus } });
}

async function listByMonth(monthPageId) {
  return TouchPoint.find({ monthPageId }).sort({ date: 1 });
}

async function upsertTouchPoint(monthPageId, date, { x, y, width, height, locked }) {
  const monthPage = await MonthPage.findById(monthPageId);
  if (!monthPage) {
    throw new ApiError(404, 'Month page not found.', 'NOT_FOUND');
  }
  if (date > monthPage.totalDates) {
    throw new ApiError(400, `This month only has ${monthPage.totalDates} days.`, 'INVALID_DATE');
  }

  assertWithinBounds({ x, y, width, height });

  const existing = await TouchPoint.findOne({ monthPageId, date });
  const wasNew = !existing;

  const touchPoint = await TouchPoint.findOneAndUpdate(
    { monthPageId, date },
    {
      $set: { x, y, width, height, locked: Boolean(locked), calendarYearId: monthPage.calendarYearId, month: monthPage.month },
      $inc: { version: 1 },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  if (wasNew) {
    await recomputeMonthCounts(monthPageId);
  }

  return touchPoint;
}

async function deleteTouchPoint(monthPageId, date) {
  const result = await TouchPoint.deleteOne({ monthPageId, date });
  if (result.deletedCount > 0) {
    await recomputeMonthCounts(monthPageId);
  }
}

module.exports = { listByMonth, upsertTouchPoint, deleteTouchPoint, recomputeMonthCounts };
