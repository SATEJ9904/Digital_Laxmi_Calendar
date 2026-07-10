const mongoose = require('mongoose');

const monthPageSchema = new mongoose.Schema(
  {
    calendarYearId: { type: mongoose.Schema.Types.ObjectId, ref: 'CalendarYear', required: true, index: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    pageNumber: { type: Number, required: true },
    previewImagePath: { type: String, required: true },
    thumbnailPath: { type: String, required: true },
    previewWidth: { type: Number, required: true },
    previewHeight: { type: Number, required: true },
    mappingStatus: { type: String, enum: ['not_started', 'in_progress', 'completed'], default: 'not_started' },
    // totalDates/mappedDates are denormalized counters (updated on TouchPoint
    // create/delete only) so the sidebar can list progress without a count query per month.
    totalDates: { type: Number, required: true },
    mappedDates: { type: Number, default: 0 },
  },
  { timestamps: true }
);

monthPageSchema.index({ calendarYearId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('MonthPage', monthPageSchema);
