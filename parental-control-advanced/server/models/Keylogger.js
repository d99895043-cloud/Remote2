const mongoose = require('mongoose');

const keyloggerSchema = new mongoose.Schema({
  // Appareil et enfant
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
  
  // Application source
  appInfo: {
    packageName: {
      type: String,
      required: true,
      index: true,
    },
    appName: String,
    appVersion: String,
    category: String,
    icon: String,
  },
  
  // Fenêtre active
  windowInfo: {
    title: String,
    className: String,
    url: String, // pour navigateurs
    inputField: String, // nom du champ de saisie
  },
  
  // Frappes capturées
  keystrokes: [{
    key: {
      type: String,
      required: true,
    },
    keyCode: Number,
    modifiers: [{
      type: String,
      enum: ['shift', 'ctrl', 'alt', 'meta', 'cmd'],
    }],
    timestamp: {
      type: Date,
      default: Date.now,
    },
    isSpecialKey: { type: Boolean, default: false },
    specialKeyName: String, // enter, backspace, tab, etc.
  }],
  
  // Texte reconstitué
  reconstructedText: {
    type: String,
    index: true,
  },
  
  // Période de capture
  sessionStart: {
    type: Date,
    required: true,
    index: true,
  },
  sessionEnd: Date,
  totalKeystrokes: {
    type: Number,
    default: 0,
  },
  
  // Analyse IA
  aiAnalysis: {
    analyzed: { type: Boolean, default: false },
    analyzedAt: Date,
    
    // Types de données détectés
    detectedDataTypes: [{
      type: {
        type: String,
        enum: ['password', 'email', 'phone', 'credit_card', 'ssn', 'address', 'url', 'search_query', 'message', 'username'],
      },
      confidence: Number,
      value: String, // masqué pour les données sensibles
      position: { start: Number, end: Number },
    }],
    
    // Catégories de contenu
    contentCategories: [{
      name: String,
      confidence: Number,
    }],
    
    // Risque
    riskLevel: {
      type: String,
      enum: ['none', 'low', 'medium', 'high', 'critical'],
      default: 'none',
    },
    
    // Drapeaux
    flags: {
      containsPassword: { type: Boolean, default: false },
      containsPersonalInfo: { type: Boolean, default: false },
      containsSearchQueries: { type: Boolean, default: false },
      suspiciousActivity: { type: Boolean, default: false },
      adultContent: { type: Boolean, default: false },
      potentialThreat: { type: Boolean, default: false },
    },
    
    // Mots-clés détectés
    keywords: [String],
  },
  
  // Statut
  isProcessed: { type: Boolean, default: false },
  parentNotified: { type: Boolean, default: false },
}, {
  timestamps: true,
});

// Index
keyloggerSchema.index({ child: 1, sessionStart: -1 });
keyloggerSchema.index({ 'appInfo.packageName': 1, sessionStart: -1 });
keyloggerSchema.index({ 'aiAnalysis.riskLevel': 1 });
keyloggerSchema.index({ 'aiAnalysis.detectedDataTypes.type': 1 });

module.exports = mongoose.model('Keylogger', keyloggerSchema);
