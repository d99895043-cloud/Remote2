/**
 * Modèle Alertes - Système d'alerte intelligent
 */
const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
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
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: [
      'cyberbullying',
      'depression',
      'dangerous_location',
      'geofence_breach',
      'suspicious_app',
      'excessive_screen_time',
      'inappropriate_content',
      'predator_detected',
      'self_harm',
      'drug_related',
      'violence',
      'sexual_content',
      'unknown_contact',
      'sos_emergency',
      'low_battery',
      'device_offline',
      'custom'
    ],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  description: String,
  category: {
    type: String,
    enum: ['safety', 'health', 'behavior', 'security', 'system']
  },
  source: {
    type: String,
    enum: ['sms', 'social_media', 'call', 'location', 'keylogger', 'app', 'browser', 'system']
  },
  evidence: {
    content: String,
    screenshotUrl: String,
    recordingUrl: String,
    messageId: String,
    conversationId: String,
    location: {
      latitude: Number,
      longitude: Number,
      address: String
    },
    metadata: Object
  },
  analysis: {
    confidenceScore: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.5
    },
    aiAnalysis: String,
    keywords: [String],
    sentimentScore: Number,
    riskFactors: [String]
  },
  status: {
    type: String,
    enum: ['new', 'viewed', 'acknowledged', 'resolved', 'false_positive'],
    default: 'new'
  },
  notified: {
    push: { type: Boolean, default: false },
    email: { type: Boolean, default: false },
    sms: { type: Boolean, default: false }
  },
  acknowledgedAt: Date,
  acknowledgedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolvedAt: Date,
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolutionNotes: String,
  falsePositiveReason: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: Date
});

// Index pour requêtes rapides
alertSchema.index({ child: 1, createdAt: -1 });
alertSchema.index({ device: 1, createdAt: -1 });
alertSchema.index({ parent: 1, status: 1 });
alertSchema.index({ type: 1, severity: 1 });
alertSchema.index({ status: 1, createdAt: -1 });
alertSchema.index({ severity: 1, status: 1 });

// Méthode pour marquer comme vue
alertSchema.methods.markAsViewed = function(userId) {
  this.status = 'viewed';
  this.acknowledgedAt = new Date();
  this.acknowledgedBy = userId;
  return this.save();
};

// Méthode pour résoudre l'alerte
alertSchema.methods.resolve = function(userId, notes) {
  this.status = 'resolved';
  this.resolvedAt = new Date();
  this.resolvedBy = userId;
  this.resolutionNotes = notes;
  return this.save();
};

// Méthode pour marquer comme faux positif
alertSchema.methods.markAsFalsePositive = function(reason) {
  this.status = 'false_positive';
  this.falsePositiveReason = reason;
  this.resolvedAt = new Date();
  return this.save();
};

module.exports = mongoose.model('Alert', alertSchema);
