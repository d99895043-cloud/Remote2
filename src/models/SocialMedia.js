/**
 * Modèle Réseaux Sociaux - Surveillance complète des messages sociaux
 */
const mongoose = require('mongoose');

const socialMediaSchema = new mongoose.Schema({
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
  platform: {
    type: String,
    enum: ['whatsapp', 'facebook', 'instagram', 'snapchat', 'tiktok', 'telegram', 'discord', 'twitter', 'messenger', 'wechat', 'line', 'viber', 'other'],
    required: true
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'video', 'audio', 'sticker', 'file', 'location', 'contact'],
    required: true
  },
  direction: {
    type: String,
    enum: ['received', 'sent'],
    required: true
  },
  conversationId: {
    type: String,
    required: true
  },
  participant: {
    name: String,
    username: String,
    phoneNumber: String,
    profilePicture: String,
    isGroup: { type: Boolean, default: false },
    groupName: String,
    groupMembers: [String]
  },
  content: {
    text: String,
    mediaUrl: String,
    thumbnailUrl: String,
    fileName: String,
    fileSize: Number,
    duration: Number, // pour audio/vidéo
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now
  },
  read: {
    type: Boolean,
    default: false
  },
  deleted: {
    type: Boolean,
    default: false
  },
  edited: {
    type: Boolean,
    default: false
  },
  originalContent: String, // contenu avant édition
  analysis: {
    sentimentScore: Number,
    riskLevel: {
      type: String,
      enum: ['safe', 'suspicious', 'dangerous'],
      default: 'safe'
    },
    categories: [String],
    keywords: [String],
    cyberbullyingScore: Number,
    depressionIndicators: [String],
    sexualContent: { type: Boolean, default: false },
    violenceContent: { type: Boolean, default: false },
    drugRelated: { type: Boolean, default: false },
    selfHarm: { type: Boolean, default: false },
    grooming: { type: Boolean, default: false },
    predatorialBehavior: { type: Boolean, default: false },
    inappropriateForAge: { type: Boolean, default: false }
  },
  flagged: {
    type: Boolean,
    default: false
  },
  parentNotified: {
    type: Boolean,
    default: false
  },
  screenshot: {
    available: { type: Boolean, default: false },
    url: String
  },
  metadata: {
    appId: String,
    appVersion: String,
    extractionMethod: String,
    confidence: Number
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index pour recherche rapide
socialMediaSchema.index({ device: 1, timestamp: -1 });
socialMediaSchema.index({ child: 1, timestamp: -1 });
socialMediaSchema.index({ platform: 1, timestamp: -1 });
socialMediaSchema.index({ 'analysis.riskLevel': 1 });
socialMediaSchema.index({ flagged: 1 });
socialMediaSchema.index({ conversationId: 1 });

module.exports = mongoose.model('SocialMedia', socialMediaSchema);
