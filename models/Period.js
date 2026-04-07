const mongoose = require('mongoose');

const PeriodSchema = new mongoose.Schema({
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date
  },
  flow: {
    type: String,
    required: true
  },
  symptoms: [String],
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Period', PeriodSchema);