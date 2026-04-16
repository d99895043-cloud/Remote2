const mongoose = require('mongoose');
const crypto = require('crypto');
const config = require('../config');

const smsSchema = new mongoose.Schema({
  // Appareil source
  device: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true,
    index: true,
  },
  child: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child',
    required: true,
    index: true,
  },
  
  // Informations du message
  messageId: {
    type: String,
    required: true,
  },
  threadId: {
    type: String,
    index: true,
  },
  type: {
    type: String,
    enum: ['inbox', 'sent', 'draft', 'failed'],
    required: true,
  },
  
  // Expéditeur/Destinataire
  address: {
    type: String,
    required: true,
    index: true,
  },
  contactName: {
    type: String,
    default: 'Inconnu',
  },
  contactPhoto: String,
  
  // Contenu (chiffré)
  body: {
    type: String,
    required: true,
  },
  encryptedBody: {
    type: String,
    select: false,
  },
  
  // Métadonnées
  date: {
    type: Date,
    required: true,
    index: true,
  },
  dateSent: Date,
  read: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ['complete', 'partial', 'failed'],
    default: 'complete',
  },
  
  // Pièces jointes
  attachments: [{
    type: {
      type: String,
      enum: ['image', 'video', 'audio', 'document', 'vcard', 'location'],
    },
    mimeType: String,
    filename: String,
    size: Number,
    url: String,
    thumbnailUrl: String,
    width: Number,
    height: Number,
    duration: Number, // pour vidéo/audio
  }],
  
  // Analyse IA
  aiAnalysis: {
    analyzed: { type: Boolean, default: false },
    categories: [{
      name: String,
      confidence: Number,
      keywords: [String],
    }],
    sentiment: {
      score: Number, // -1 à 1
      label: { type: String, enum: ['positive', 'neutral', 'negative'] },
    },
    isSuspicious: { type: Boolean, default: false },
    riskLevel: {
      type: String,
      enum: ['none', 'low', 'medium', 'high', 'critical'],
      default: 'none',
    },
    flaggedFor: [String],
    requiresParentReview: { type: Boolean, default: false },
  },
  
  // Contact是否在黑名单/白名单
  isInAllowedContacts: { type: Boolean, default: null },
  isInBlockedContacts: { type: Boolean, default: null },
  
  // Statut de notification
  parentNotified: { type: Boolean, default: false },
  notifiedAt: Date,
}, {
  timestamps: true,
});

// Index
smsSchema.index({ device: 1, date: -1 });
smsSchema.index({ address: 1, date: -1 });
smsSchema.index({ 'aiAnalysis.isSuspicious': 1 });
smsSchema.index({ 'aiAnalysis.riskLevel': 1 });

// Chiffrement du corps du message
smsSchema.pre('save', function(next) {
  if (this.body && !this.encryptedBody && config.encryption.key) {
    try {
      const cipher = crypto.createCipher(
        config.encryption.algorithm,
        config.encryption.key
      );
      let encrypted = cipher.update(this.body, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      this.encryptedBody = encrypted;
    } catch (error) {
      // Continuer sans chiffrement si erreur
    }
  }
  next();
});

// Méthode pour déchiffrer le message
smsSchema.methods.getDecryptedBody = function() {
  if (!this.encryptedBody || !config.encryption.key) {
    return this.body;
  }
  try {
    const decipher = crypto.createDecipher(
      config.encryption.algorithm,
      config.encryption.key
    );
    let decrypted = decipher.update(this.encryptedBody, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    return this.body;
  }
};

module.exports = mongoose.model('SMS', smsSchema);
