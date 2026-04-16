/**
 * Modèle Screenshot - Captures d'écran en temps réel
 */
const mongoose = require('mongoose');

const screenshotSchema = new mongoose.Schema({
  device: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true
  },
  child: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child',
    required: true
  },
  url: {
    type: String,
    required: true
  },
  thumbnailUrl: String,
  app: {
    packageName: String,
    appName: String,
    category: String
  },
  resolution: {
    width: Number,
    height: Number
  },
  fileSize: Number,
  format: {
    type: String,
    enum: ['jpg', 'png', 'webp'],
    default: 'jpg'
  },
  quality: {
    type: Number,
    min: 1,
    max: 100,
    default: 80
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now
  },
  trigger: {
    type: String,
    enum: ['interval', 'app_change', 'keyword', 'manual', 'alert', 'suspicious_activity']
  },
  analysis: {
    containsSensitiveContent: { type: Boolean, default: false },
    detectedText: [String],
    detectedObjects: [String],
    adultContent: { type: Boolean, default: false },
    violence: { type: Boolean, default: false },
    gambling: { type: Boolean, default: false },
    riskLevel: {
      type: String,
      enum: ['safe', 'suspicious', 'dangerous'],
      default: 'safe'
    },
    confidenceScore: Number
  },
  flagged: {
    type: Boolean,
    default: false
  },
  parentViewed: {
    type: Boolean,
    default: false
  },
  viewedAt: Date,
  expiresAt: Date,
  metadata: {
    batteryLevel: Number,
    networkType: String,
    isCharging: Boolean,
    screenOn: Boolean
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index pour requêtes rapides
screenshotSchema.index({ device: 1, timestamp: -1 });
screenshotSchema.index({ child: 1, timestamp: -1 });
screenshotSchema.index({ flagged: 1 });
screenshotSchema.index({ 'app.packageName': 1 });

module.exports = mongoose.model('Screenshot', screenshotSchema);
