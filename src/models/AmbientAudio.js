/**
 * Modèle Audio Ambiant - Enregistrement audio à distance
 */
const mongoose = require('mongoose');

const ambientAudioSchema = new mongoose.Schema({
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
  duration: {
    type: Number, // secondes
    required: true
  },
  fileSize: Number,
  format: {
    type: String,
    enum: ['mp3', 'wav', 'aac', 'ogg'],
    default: 'mp3'
  },
  quality: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  sampleRate: Number,
  channels: {
    type: Number,
    default: 1 // mono
  },
  trigger: {
    type: String,
    enum: ['scheduled', 'manual', 'alert', 'keyword', 'suspicious_activity']
  },
  location: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now
  },
  transcription: {
    available: { type: Boolean, default: false },
    text: String,
    language: String,
    confidence: Number
  },
  analysis: {
    voicesDetected: Number,
    speakers: [{
      id: String,
      duration: Number,
      gender: String,
      ageRange: String
    }],
    keywords: [String],
    sentimentScore: Number,
    riskLevel: {
      type: String,
      enum: ['safe', 'suspicious', 'dangerous'],
      default: 'safe'
    },
    backgroundNoise: {
      level: String, // quiet, moderate, loud
      type: String // music, traffic, crowd, etc.
    },
    suspiciousSounds: [String],
    conversationTopics: [String],
    emotionalState: String,
    distressIndicators: [String]
  },
  flagged: {
    type: Boolean,
    default: false
  },
  parentNotified: {
    type: Boolean,
    default: false
  },
  parentListened: {
    type: Boolean,
    default: false
  },
  listenedAt: Date,
  expiresAt: Date,
  metadata: {
    batteryLevel: Number,
    networkType: String,
    isCharging: Boolean,
    appInForeground: String,
    microphoneSource: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index pour requêtes rapides
ambientAudioSchema.index({ device: 1, timestamp: -1 });
ambientAudioSchema.index({ child: 1, timestamp: -1 });
ambientAudioSchema.index({ flagged: 1 });

module.exports = mongoose.model('AmbientAudio', ambientAudioSchema);
