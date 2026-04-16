const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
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
  type: {
    type: String,
    enum: [
      'app_usage',
      'website_visit',
      'location_update',
      'screen_time',
      'app_install',
      'app_uninstall',
      'screenshot',
      'call_log',
      'sms_log',
      'notification',
      'block_event'
    ],
    required: true
  },
  data: {
    appName: String,
    packageName: String,
    url: String,
    title: String,
    duration: Number,
    category: String,
    latitude: Number,
    longitude: Number,
    accuracy: Number,
    phoneNumber: String,
    contactName: String,
    messageBody: String,
    notificationText: String,
    timestamp: Date
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

activitySchema.index({ device: 1, timestamp: -1 });
activitySchema.index({ user: 1, timestamp: -1 });
activitySchema.index({ type: 1 });

module.exports = mongoose.model('Activity', activitySchema);
