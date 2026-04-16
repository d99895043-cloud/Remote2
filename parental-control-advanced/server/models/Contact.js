const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  deviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true,
    index: true,
  },
  
  // Informations principales
  contactId: {
    type: String,
    required: true,
    index: true,
  },
  displayName: {
    type: String,
    required: true,
  },
  firstName: String,
  lastName: String,
  
  // Numéros de téléphone
  phoneNumbers: [{
    number: String,
    label: {
      type: String,
      enum: ['mobile', 'home', 'work', 'main', 'work_fax', 'home_fax', 'pager', 'other'],
    },
    isPrimary: { type: Boolean, default: false },
  }],
  
  // Emails
  emails: [{
    address: String,
    label: {
      type: String,
      enum: ['home', 'work', 'other'],
    },
    isPrimary: { type: Boolean, default: false },
  }],
  
  // Adresses
  addresses: [{
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: String,
    label: {
      type: String,
      enum: ['home', 'work', 'other'],
    },
  }],
  
  // Réseaux sociaux liés
  socialProfiles: [{
    network: {
      type: String,
      enum: ['facebook', 'twitter', 'instagram', 'linkedin', 'snapchat', 'tiktok', 'whatsapp', 'telegram'],
    },
    username: String,
    url: String,
  }],
  
  // Autres informations
  organization: String,
  jobTitle: String,
  department: String,
  nickname: String,
  notes: String,
  birthday: Date,
  anniversary: Date,
  
  // Photo
  photo: {
    thumbnail: String, // Base64 ou URL
    fullSize: String,
  },
  
  // URLs personnalisées
  urls: [{
    url: String,
    label: String,
  }],
  
  // Relations
  relations: [{
    name: String,
    relationship: {
      type: String,
      enum: ['spouse', 'child', 'parent', 'sibling', 'friend', 'assistant', 'manager', 'other'],
    },
  }],
  
  // Instant Messaging
  imAddresses: [{
    username: String,
    service: {
      type: String,
      enum: ['aim', 'gtalk', 'icq', 'jabber', 'msn', 'skype', 'yahoo', 'wechat', 'line', 'viber'],
    },
  }],
  
  // Groupes
  groups: [String],
  
  // Favoris
  isFavorite: {
    type: Boolean,
    default: false,
  },
  isStarred: {
    type: Boolean,
    default: false,
  },
  
  // Statistiques d'interaction
  interactionStats: {
    callCount: { type: Number, default: 0 },
    smsCount: { type: Number, default: 0 },
    emailCount: { type: Number, default: 0 },
    lastContacted: Date,
    averageCallDuration: { type: Number, default: 0 }, // secondes
  },
  
  // Analyse de risque
  riskAnalysis: {
    isRisky: { type: Boolean, default: false },
    riskScore: { type: Number, min: 0, max: 100, default: 0 },
    riskFactors: [{
      type: String,
      enum: [
        'unknown_contact',
        'frequent_night_calls',
        'blocked_number',
        'reported_spam',
        'adult_content_sharing',
        'age_inappropriate',
        'stranger_danger',
      ],
    }],
    detectedAt: Date,
  },
  
  // Métadonnées
  source: {
    type: String,
    enum: ['device', 'google', 'icloud', 'sim', 'imported', 'manual'],
    default: 'device',
  },
  isSynced: {
    type: Boolean,
    default: true,
  },
  lastModified: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  deletedAt: Date,
}, {
  timestamps: true,
});

// Index composites
contactSchema.index({ deviceId: 1, contactId: 1 }, { unique: true });
contactSchema.index({ deviceId: 1, displayName: 1 });
contactSchema.index({ 'phoneNumbers.number': 1 });
contactSchema.index({ 'emails.address': 1 });
contactSchema.index({ isFavorite: 1 });

// Méthode pour analyser le risque
contactSchema.methods.analyzeRisk = function(interactionHistory = []) {
  let score = 0;
  const factors = [];
  
  // Contact inconnu (pas de nom complet)
  if (!this.firstName && !this.lastName && this.phoneNumbers.length > 0) {
    score += 20;
    factors.push('unknown_contact');
  }
  
  // Appels fréquents la nuit
  const nightCalls = interactionHistory.filter(h => {
    const hour = new Date(h.timestamp).getHours();
    return hour >= 22 || hour <= 6;
  }).length;
  
  if (nightCalls > 5) {
    score += 25;
    factors.push('frequent_night_calls');
  }
  
  // Vérifier si le numéro est signalé comme spam
  // (Dans une implémentation réelle, on utiliserait une API de vérification)
  const spamPatterns = [/^089/, /^090/, /^\+3389/];
  const hasSpamNumber = this.phoneNumbers.some(p => 
    spamPatterns.some(pattern => pattern.test(p.number))
  );
  
  if (hasSpamNumber) {
    score += 30;
    factors.push('reported_spam');
  }
  
  // Analyse des interactions
  if (this.interactionStats.callCount > 0 || this.interactionStats.smsCount > 0) {
    const totalInteractions = this.interactionStats.callCount + this.interactionStats.smsCount;
    const avgDailyInteractions = totalInteractions / 30; // Sur 30 jours
    
    if (avgDailyInteractions > 20) {
      score += 15;
      factors.push('excessive_contact');
    }
  }
  
  this.riskAnalysis.riskScore = Math.min(score, 100);
  this.riskAnalysis.riskFactors = [...new Set(factors)];
  this.riskAnalysis.isRisky = score >= 40;
  this.riskAnalysis.detectedAt = new Date();
  
  return this.riskAnalysis;
};

// Statiques pour les recherches
contactSchema.statics.getFrequentContacts = async function(deviceId, limit = 20) {
  return await this.aggregate([
    { $match: { deviceId: mongoose.Types.ObjectId(deviceId), deletedAt: null } },
    {
      $addFields: {
        totalInteractions: {
          $add: ['$interactionStats.callCount', '$interactionStats.smsCount'],
        },
      },
    },
    { $sort: { totalInteractions: -1 } },
    { $limit: limit },
  ]);
};

contactSchema.statics.searchContacts = async function(deviceId, query) {
  const searchRegex = new RegExp(query, 'i');
  return await this.find({
    deviceId: mongoose.Types.ObjectId(deviceId),
    deletedAt: null,
    $or: [
      { displayName: searchRegex },
      { firstName: searchRegex },
      { lastName: searchRegex },
      { 'phoneNumbers.number': searchRegex },
      { 'emails.address': searchRegex },
      { organization: searchRegex },
    ],
  }).limit(50);
};

contactSchema.statics.getNewContacts = async function(deviceId, days = 7) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return await this.find({
    deviceId: mongoose.Types.ObjectId(deviceId),
    createdAt: { $gte: since },
    deletedAt: null,
  }).sort({ createdAt: -1 });
};

module.exports = mongoose.model('Contact', contactSchema);
