/**
 * Modèle Appel - Historique et enregistrement des appels
 */
const mongoose = require('mongoose');

const callSchema = new mongoose.Schema({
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
    enum: ['incoming', 'outgoing', 'missed', 'rejected'],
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
  duration: {
    type: Number, // secondes
    default: 0
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  simSlot: Number,
  recording: {
    available: { type: Boolean, default: false },
    url: String,
    duration: Number,
    transcription: String,
    analysis: {
      sentimentScore: Number,
      riskLevel: {
        type: String,
        enum: ['safe', 'suspicious', 'dangerous'],
        default: 'safe'
      },
      keywords: [String],
      suspiciousPatterns: [String],
      emotionalState: String
    }
  },
  analysis: {
    frequency: Number, // nombre d'appels avec ce contact
    averageDuration: Number,
    timePatterns: [String],
    riskLevel: {
      type: String,
      enum: ['safe', 'suspicious', 'dangerous'],
      default: 'safe'
    },
    unknownContact: { type: Boolean, default: false },
    blockedNumber: { type: Boolean, default: false }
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

// Index pour requêtes rapides
callSchema.index({ device: 1, date: -1 });
callSchema.index({ child: 1, date: -1 });
callSchema.index({ phoneNumber: 1 });
callSchema.index({ type: 1 });

module.exports = mongoose.model('Call', callSchema);
