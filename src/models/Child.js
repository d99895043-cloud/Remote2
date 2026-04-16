/**
 * Modèle Enfant - Profil de l'enfant surveillé
 */
const mongoose = require('mongoose');

const childSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  birthDate: {
    type: Date,
    required: true
  },
  avatar: String,
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  devices: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device'
  }],
  profile: {
    school: String,
    grade: String,
    interests: [String],
    friends: [{
      name: String,
      contact: String,
      verified: { type: Boolean, default: false }
    }]
  },
  restrictions: {
    bedtime: {
      start: String, // Format HH:mm
      end: String
    },
    screenTimeLimit: {
      daily: { type: Number, default: 480 }, // minutes
      weekend: { type: Number, default: 600 }
    },
    appLimits: [{
      packageName: String,
      dailyLimit: Number, // minutes
      blocked: { type: Boolean, default: false }
    }],
    contentFilters: {
      adultContent: { type: Boolean, default: true },
      violence: { type: Boolean, default: true },
      gambling: { type: Boolean, default: true },
      socialMedia: { type: Boolean, default: false },
      customBlockedSites: [String]
    }
  },
  alerts: {
    cyberbullying: { type: Boolean, default: true },
    depression: { type: Boolean, default: true },
    location: { type: Boolean, default: true },
    suspiciousApps: { type: Boolean, default: true },
    excessiveScreenTime: { type: Boolean, default: true }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Child', childSchema);
