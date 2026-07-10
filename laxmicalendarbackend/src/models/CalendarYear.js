const mongoose = require('mongoose');

const adLinkSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    order: { type: Number, required: true },
  },
  { _id: false }
);

const calendarYearSchema = new mongoose.Schema(
  {
    year: { type: Number, required: true, unique: true, index: true },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
    originalPdfPath: { type: String, default: null },
    pageCount: { type: Number, default: null },
    hasAdLinksPage: { type: Boolean, default: false },
    adLinks: {
      type: [adLinkSchema],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 5,
        message: 'A calendar year may have at most 5 ad links.',
      },
    },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CalendarYear', calendarYearSchema);
