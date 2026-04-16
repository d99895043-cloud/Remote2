/**
 * Modèle Historique Web - Navigation internet complète
 */
const mongoose = require('mongoose');

const browsingHistorySchema = new mongoose.Schema({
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
    required: true,
    trim: true
  },
  title: String,
  domain: {
    type: String,
    required: true
  },
  browser: {
    name: String,
    version: String,
    packageName: String
  },
  visitCount: {
    type: Number,
    default: 1
  },
  lastVisit: {
    type: Date,
    default: Date.now
  },
  firstVisit: {
    type: Date,
    default: Date.now
  },
  duration: Number, // secondes passées sur la page
  referrer: String,
  searchQuery: String,
  searchEngine: {
    type: String,
    enum: ['google', 'bing', 'yahoo', 'duckduckgo', 'other', null]
  },
  category: {
    type: String,
    enum: [
      'search_engine',
      'social_media',
      'entertainment',
      'education',
      'shopping',
      'news',
      'adult_content',
      'gambling',
      'violence',
      'drugs',
      'dating',
      'gaming',
      'streaming',
      'forum',
      'blog',
      'other'
    ]
  },
  analysis: {
    isBlocked: { type: Boolean, default: false },
    blockReason: String,
    riskLevel: {
      type: String,
      enum: ['safe', 'suspicious', 'dangerous'],
      default: 'safe'
    },
    adultContent: { type: Boolean, default: false },
    violence: { type: Boolean, default: false },
    gambling: { type: Boolean, default: false },
    drugRelated: { type: Boolean, default: false },
    selfHarm: { type: Boolean, default: false },
    suspiciousSearches: [String],
    keywords: [String]
  },
  bookmarked: {
    type: Boolean,
    default: false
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
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index pour requêtes rapides
browsingHistorySchema.index({ device: 1, lastVisit: -1 });
browsingHistorySchema.index({ child: 1, lastVisit: -1 });
browsingHistorySchema.index({ domain: 1 });
browsingHistorySchema.index({ 'analysis.riskLevel': 1 });
browsingHistorySchema.index({ flagged: 1 });
browsingHistorySchema.index({ searchQuery: 1 });

module.exports = mongoose.model('BrowsingHistory', browsingHistorySchema);
