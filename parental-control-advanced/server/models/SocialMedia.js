const mongoose = require('mongoose');

const socialMediaSchema = new mongoose.Schema({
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
  
  // Plateforme
  platform: {
    type: String,
    enum: ['whatsapp', 'facebook', 'instagram', 'snapchat', 'tiktok', 'telegram', 'discord', 'twitter', 'messenger', 'viber', 'wechat', 'line', 'signal', 'threema', 'kik', 'skype'],
    required: true,
    index: true,
  },
  
  // Type de contenu
  contentType: {
    type: String,
    enum: ['message', 'post', 'comment', 'story', 'status', 'call', 'voice_message', 'video_call'],
    required: true,
  },
  
  // Direction
  direction: {
    type: String,
    enum: ['incoming', 'outgoing', 'group', 'broadcast'],
    required: true,
  },
  
  // Conversation
  conversationId: {
    type: String,
    index: true,
  },
  conversationName: String,
  conversationType: {
    type: String,
    enum: ['private', 'group', 'channel', 'public'],
  },
  
  // Participants
  participants: [{
    userId: String,
    username: String,
    displayName: String,
    phoneNumber: String,
    profilePicture: String,
    isContact: Boolean,
  }],
  
  // Contenu du message
  content: {
    text: String,
    hasAttachments: { type: Boolean, default: false },
    attachments: [{
      type: {
        type: String,
        enum: ['image', 'video', 'audio', 'document', 'gif', 'sticker', 'location', 'contact', 'link'],
      },
      url: String,
      thumbnailUrl: String,
      filename: String,
      mimeType: String,
      size: Number,
      duration: Number,
      width: Number,
      height: Number,
      caption: String,
    }],
  },
  
  // Métadonnées
  messageId: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    required: true,
    index: true,
  },
  isEdited: { type: Boolean, default: false },
  editedAt: Date,
  isDeleted: { type: Boolean, default: false },
  deletedAt: Date,
  isRead: { type: Boolean, default: false },
  readAt: Date,
  isStarred: { type: Boolean, default: false },
  isReplied: { type: Boolean, default: false },
  repliedTo: String, // ID du message original
  
  // Localisation
  location: {
    latitude: Number,
    longitude: Number,
    address: String,
    name: String,
  },
  
  // Analyse IA avancée
  aiAnalysis: {
    analyzed: { type: Boolean, default: false },
    analyzedAt: Date,
    
    // Catégories détectées
    categories: [{
      name: {
        type: String,
        enum: ['cyberbullying', 'depression', 'self-harm', 'suicide', 'grooming', 'adult-content', 'violence', 'drugs', 'weapons', 'hate-speech', 'harassment', 'threats', 'scam', 'spam'],
      },
      confidence: Number,
      keywords: [String],
      snippets: [String],
    }],
    
    // Sentiment
    sentiment: {
      score: Number,
      label: { type: String, enum: ['positive', 'neutral', 'negative', 'angry', 'sad', 'fearful'] },
      emotions: {
        joy: Number,
        sadness: Number,
        anger: Number,
        fear: Number,
        disgust: Number,
        surprise: Number,
      },
    },
    
    // Risque
    riskLevel: {
      type: String,
      enum: ['none', 'low', 'medium', 'high', 'critical'],
      default: 'none',
    },
    overallScore: Number,
    
    // Drapeaux
    flags: {
      isSuspicious: { type: Boolean, default: false },
      requiresImmediateAttention: { type: Boolean, default: false },
      potentialPredator: { type: Boolean, default: false },
      potentialSelfHarm: { type: Boolean, default: false },
      potentialBullying: { type: Boolean, default: false },
      adultContent: { type: Boolean, default: false },
      containsPersonalInfo: { type: Boolean, default: false },
      containsLinks: { type: Boolean, default: false },
      suspiciousLinks: [String],
    },
    
    // Actions recommandées
    recommendedActions: [String],
    parentNotificationSent: { type: Boolean, default: false },
  },
  
  // Contact inconnu alert
  isFromUnknownContact: { type: Boolean, default: false },
  unknownContactAlerted: { type: Boolean, default: false },
}, {
  timestamps: true,
});

// Index composites
socialMediaSchema.index({ child: 1, platform: 1, timestamp: -1 });
socialMediaSchema.index({ platform: 1, conversationId: 1, timestamp: -1 });
socialMediaSchema.index({ 'aiAnalysis.riskLevel': 1, timestamp: -1 });
socialMediaSchema.index({ 'aiAnalysis.flags.isSuspicious': 1 });
socialMediaSchema.index({ 'content.text': 'text' });

module.exports = mongoose.model('SocialMedia', socialMediaSchema);
