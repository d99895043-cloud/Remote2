const mongoose = require('mongoose');

const screenTimeSchema = new mongoose.Schema({
  device: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  totalMinutes: {
    type: Number,
    default: 0
  },
  apps: [{
    packageName: String,
    appName: String,
    minutes: Number,
    category: String
  }],
  hourlyUsage: [{
    hour: Number,
    minutes: Number
  }]
});

screenTimeSchema.index({ device: 1, date: -1 });
screenTimeSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('ScreenTime', screenTimeSchema);
