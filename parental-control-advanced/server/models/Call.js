const mongoose = require('mongoose');

const callSchema = new mongoose.Schema({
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
  
  // Type d'appel
  callType: {
    type: String,
    enum: ['incoming', 'outgoing', 'missed', 'rejected', 'voicemail'],
    required: true,
  },
  
  // Informations du contact
  phoneNumber: {
    type: String,
    required: true,
    index: true,
  },
  contactName: {
    type: String,
    default: 'Inconnu',
  },
  contactPhoto: String,
  isBlockedContact: { type: Boolean, default: false },
  isInAllowedContacts: { type: Boolean, default: null },
  
  // Détails de l'appel
  startTime: {
    type: Date,
    required: true,
    index: true,
  },
  endTime: Date,
  duration: {
    type: Number,
    default: 0, // secondes
  },
  
  // Enregistrement audio
  recording: {
    available: { type: Boolean, default: false },
    url: String,
    filename: String,
    size: Number,
    duration: Number,
    format: { type: String, default: 'mp3' },
    transcription: String,
    transcribed: { type: Boolean, default: false },
  },
  
  // Analyse IA de l'enregistrement
  aiAnalysis: {
    analyzed: { type: Boolean, default: false },
    analyzedAt: Date,
    
    // Transcription analysée
    keywords: [String],
    topics: [String],
    
    // Catégories détectées
    categories: [{
      name: String,
      confidence: Number,
    }],
    
    // Sentiment
    sentiment: {
      score: Number,
      label: String,
    },
    
    // Risque
    riskLevel: {
      type: String,
      enum: ['none', 'low', 'medium', 'high', 'critical'],
      default: 'none',
    },
    flaggedFor: [String],
    
    // Drapeaux spécifiques
    flags: {
      potentialPredator: { type: Boolean, default: false },
      distress: { type: Boolean, default: false },
      adultContent: { type: Boolean, default: false },
      bullying: { type: Boolean, default: false },
      scam: { type: Boolean, default: false },
    },
  },
  
  // Localisation pendant l'appel
  location: {
    latitude: Number,
    longitude: Number,
    accuracy: Number,
    address: String,
  },
  
  // Statut de notification
  parentNotified: { type: Boolean, default: false },
  notifiedAt: Date,
}, {
  timestamps: true,
});

// Index
callSchema.index({ child: 1, startTime: -1 });
callSchema.index({ phoneNumber: 1, startTime: -1 });
callSchema.index({ callType: 1, startTime: -1 });
callSchema.index({ 'recording.available': 1 });
callSchema.index({ 'aiAnalysis.riskLevel': 1 });

module.exports = mongoose.model('Call', callSchema);
