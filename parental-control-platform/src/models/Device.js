const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  platform: {
    type: String,
    enum: ['android', 'ios'],
    required: true
  },
  deviceId: {
    type: String,
    required: true,
    unique: true
  },
  osVersion: {
    type: String
  },
  appVersion: {
    type: String
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isOnline: {
    type: Boolean,
    default: false
  },
  lastSeen: {
    type: Date,
    default: Date.now
  },
  isBlocked: {
    type: Boolean,
    default: false
  },
  location: {
    latitude: Number,
    longitude: Number,
    accuracy: Number,
    timestamp: Date
  },
  batteryLevel: {
    type: Number,
    min: 0,
    max: 100
  },
  isCharging: {
    type: Boolean,
    default: false
  },
  screenTimeToday: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

deviceSchema.index({ deviceId: 1 });
deviceSchema.index({ owner: 1 });

module.exports = mongoose.model('Device', deviceSchema);
