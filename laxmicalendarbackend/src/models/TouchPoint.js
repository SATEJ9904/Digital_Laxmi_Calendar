const mongoose = require('mongoose');

const touchPointSchema = new mongoose.Schema(
  {
    calendarYearId: { type: mongoose.Schema.Types.ObjectId, ref: 'CalendarYear', required: true, index: true },
    monthPageId: { type: mongoose.Schema.Types.ObjectId, ref: 'MonthPage', required: true, index: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    date: { type: Number, required: true, min: 1, max: 31 },
    x: { type: Number, required: true, min: 0, max: 1 },
    y: { type: Number, required: true, min: 0, max: 1 },
    width: { type: Number, required: true, min: 0, max: 1 },
    height: { type: Number, required: true, min: 0, max: 1 },
    locked: { type: Boolean, default: false },
    version: { type: Number, default: 1 },
  },
  { timestamps: true }
);

// A date can only have one active touch point - this is what makes PUT a clean
// upsert-by-date instead of needing separate create/update endpoints.
touchPointSchema.index({ monthPageId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('TouchPoint', touchPointSchema);
