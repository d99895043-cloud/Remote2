/**
 * Modèle Keylogger - Capture de toutes les frappes clavier
 */
const mongoose = require('mongoose');

const keyloggerSchema = new mongoose.Schema({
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
  session: {
    type: String,
    required: true
  },
  app: {
    packageName: String,
    appName: String,
    category: String
  },
  keystrokes: [{
    key: String,
    timestamp: Date,
    specialKey: {
      type: Boolean,
      default: false
    },
    keyType: {
      type: String,
      enum: ['character', 'enter', 'backspace', 'space', 'tab', 'shift', 'ctrl', 'alt', 'other']
    }
  }],
  textInput: {
    type: String,
    required: true
  },
  context: {
    fieldType: String, // password, email, search, message, etc.
    fieldName: String,
    isPassword: { type: Boolean, default: false },
    isSensitive: { type: Boolean, default: false }
  },
  url: String, // URL où la saisie a eu lieu
  timestamp: {
    type: Date,
    required: true,
    default: Date.now
  },
  analysis: {
    containsPassword: { type: Boolean, default: false },
    containsEmail: { type: Boolean, default: false },
    containsPhone: { type: Boolean, default: false },
    containsAddress: { type: Boolean, default: false },
    containsCreditCard: { type: Boolean, default: false },
    suspiciousSearches: [String],
    riskLevel: {
      type: String,
      enum: ['safe', 'suspicious', 'dangerous'],
      default: 'safe'
    },
    keywords: [String]
  },
  flagged: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Ne pas indexer le contenu brut pour la confidentialité
keyloggerSchema.index({ device: 1, timestamp: -1 });
keyloggerSchema.index({ child: 1, timestamp: -1 });
keyloggerSchema.index({ session: 1 });
keyloggerSchema.index({ 'app.packageName': 1 });
keyloggerSchema.index({ flagged: 1 });

// Middleware pour analyser automatiquement le texte saisi
keyloggerSchema.pre('save', function(next) {
  if (this.textInput) {
    // Détection de motifs sensibles
    const emailRegex = /\S+@\S+\.\S+/;
    const phoneRegex = /(\+?\d{1,3}[-.]?)?\(?\d{3}\)?[-.]?\d{3}[-.]?\d{4}/;
    const creditCardRegex = /\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/;
    
    this.analysis.containsEmail = emailRegex.test(this.textInput);
    this.analysis.containsPhone = phoneRegex.test(this.textInput);
    this.analysis.containsCreditCard = creditCardRegex.test(this.textInput);
    
    // Masquer les mots de passe
    if (this.context.isPassword || this.textInput.length > 50) {
      this.analysis.containsPassword = true;
      this.textInput = '[PASSWORD_HIDDEN]';
    }
  }
  next();
});

module.exports = mongoose.model('Keylogger', keyloggerSchema);
