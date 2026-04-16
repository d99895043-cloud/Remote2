/**
 * Modèle SMS - Surveillance complète des messages texte
 */
const mongoose = require('mongoose');

const smsSchema = new mongoose.Schema({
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
  type: {
    type: String,
    enum: ['received', 'sent', 'failed'],
    required: true
  },
  phoneNumber: {
    type: String,
    required: true,
    trim: true
  },
  contactName: {
    type: String,
    trim: true
  },
  body: {
    type: String,
    required: true
  },
  threadId: String,
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  read: {
    type: Boolean,
    default: false
  },
  simSlot: Number,
  analysis: {
    sentimentScore: Number,
    riskLevel: {
      type: String,
      enum: ['safe', 'suspicious', 'dangerous'],
      default: 'safe'
    },
    categories: [String],
    keywords: [String],
    isSpam: { type: Boolean, default: false },
    isPhishing: { type: Boolean, default: false },
    containsPersonalInfo: { type: Boolean, default: false },
    cyberbullyingScore: Number,
    depressionIndicators: [String]
  },
  flagged: {
    type: Boolean,
    default: false
  },
  parentNotified: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index pour recherche rapide
smsSchema.index({ device: 1, date: -1 });
smsSchema.index({ child: 1, date: -1 });
smsSchema.index({ phoneNumber: 1 });
smsSchema.index({ 'analysis.riskLevel': 1 });
smsSchema.index({ flagged: 1 });

module.exports = mongoose.model('SMS', smsSchema);
