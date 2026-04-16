const mongoose = require('mongoose');

const browserHistorySchema = new mongoose.Schema({
  deviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true,
    index: true,
  },
  
  // Informations de navigation
  url: {
    type: String,
    required: true,
    index: true,
  },
  title: String,
  
  // Métadonnées
  browser: {
    type: String,
    enum: ['chrome', 'safari', 'firefox', 'edge', 'opera', 'brave', 'duckduckgo', 'other'],
    default: 'other',
  },
  isIncognito: {
    type: Boolean,
    default: false,
  },
  tabId: String,
  
  // Contenu de la page
  pageTitle: String,
  metaDescription: String,
  keywords: [String],
  
  // Analyse du contenu
  contentAnalysis: {
    categories: [{
      type: String,
      enum: ['adult', 'violence', 'gambling', 'drugs', 'weapons', 'hate_speech', 'self_harm', 'social_media', 'shopping', 'news', 'education', 'entertainment', 'gaming', 'other'],
    }],
    isSafe: { type: Boolean, default: true },
    riskScore: { type: Number, min: 0, max: 100, default: 0 },
    flaggedTerms: [String],
    analyzedAt: Date,
  },
  
  // Engagement
  visitDuration: {
    type: Number, // secondes
    default: 0,
  },
  scrollDepth: {
    type: Number, // pourcentage
    default: 0,
  },
  interactions: {
    clicks: { type: Number, default: 0 },
    formSubmissions: { type: Number, default: 0 },
    downloads: { type: Number, default: 0 },
  },
  
  // Dates
  visitedAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
  
  // Recherche
  searchQuery: String,
  searchEngine: {
    type: String,
    enum: ['google', 'bing', 'yahoo', 'duckduckgo', 'ecosia', 'qwant', 'other'],
  },
  
  // Référent
  referrer: String,
  
  // Données techniques
  statusCode: Number,
  loadTimeMs: Number,
  pageSize: Number, // bytes
  ipAddress: String,
  userAgent: String,
}, {
  timestamps: true,
});

// Index composites
browserHistorySchema.index({ deviceId: 1, visitedAt: -1 });
browserHistorySchema.index({ deviceId: 1, 'contentAnalysis.categories': 1 });
browserHistorySchema.index({ searchQuery: 1 });
browserHistorySchema.index({ url: 1 });

// Méthode pour analyser le contenu de l'URL
browserHistorySchema.methods.analyzeContent = function() {
  const categories = [];
  const flaggedTerms = [];
  let riskScore = 0;
  
  const urlLower = this.url.toLowerCase();
  const titleLower = (this.title || '').toLowerCase();
  const descriptionLower = (this.metaDescription || '').toLowerCase();
  const fullText = `${urlLower} ${titleLower} ${descriptionLower}`;
  
  // Catégories adultes
  const adultTerms = ['porn', 'xxx', 'sex', 'nude', 'escort', 'hookup', 'onlyfans'];
  if (adultTerms.some(term => fullText.includes(term))) {
    categories.push('adult');
    flaggedTerms.push(...adultTerms.filter(term => fullText.includes(term)));
    riskScore += 40;
  }
  
  // Violence
  const violenceTerms = ['gore', 'blood', 'kill', 'murder', 'torture', 'violent'];
  if (violenceTerms.some(term => fullText.includes(term))) {
    categories.push('violence');
    flaggedTerms.push(...violenceTerms.filter(term => fullText.includes(term)));
    riskScore += 35;
  }
  
  // Jeux d'argent
  const gamblingTerms = ['casino', 'bet', 'poker', 'slot', 'jackpot', 'wager'];
  if (gamblingTerms.some(term => fullText.includes(term))) {
    categories.push('gambling');
    flaggedTerms.push(...gamblingTerms.filter(term => fullText.includes(term)));
    riskScore += 30;
  }
  
  // Drogues
  const drugTerms = ['weed', 'marijuana', 'cocaine', 'heroin', 'meth', 'drug', 'cannabis'];
  if (drugTerms.some(term => fullText.includes(term))) {
    categories.push('drugs');
    flaggedTerms.push(...drugTerms.filter(term => fullText.includes(term)));
    riskScore += 35;
  }
  
  // Armes
  const weaponTerms = ['gun', 'rifle', 'shotgun', 'ammunition', 'firearm', 'weapon'];
  if (weaponTerms.some(term => fullText.includes(term))) {
    categories.push('weapons');
    flaggedTerms.push(...weaponTerms.filter(term => fullText.includes(term)));
    riskScore += 30;
  }
  
  // Discours de haine
  const hateTerms = ['nazi', 'racist', 'supremacist', 'hate group'];
  if (hateTerms.some(term => fullText.includes(term))) {
    categories.push('hate_speech');
    flaggedTerms.push(...hateTerms.filter(term => fullText.includes(term)));
    riskScore += 45;
  }
  
  // Automutilation
  const selfHarmTerms = ['suicide', 'self-harm', 'cutting', 'anorexia', 'bulimia'];
  if (selfHarmTerms.some(term => fullText.includes(term))) {
    categories.push('self_harm');
    flaggedTerms.push(...selfHarmTerms.filter(term => fullText.includes(term)));
    riskScore += 50;
  }
  
  // Réseaux sociaux
  const socialDomains = ['facebook.com', 'instagram.com', 'tiktok.com', 'twitter.com', 'snapchat.com'];
  if (socialDomains.some(domain => this.url.includes(domain))) {
    categories.push('social_media');
  }
  
  this.contentAnalysis.categories = [...new Set(categories)];
  this.contentAnalysis.flaggedTerms = [...new Set(flaggedTerms)];
  this.contentAnalysis.riskScore = Math.min(riskScore, 100);
  this.contentAnalysis.isSafe = riskScore < 25;
  this.contentAnalysis.analyzedAt = new Date();
  
  return this.contentAnalysis;
};

// Statiques pour les recherches fréquentes
browserHistorySchema.statics.getTopVisitedSites = async function(deviceId, limit = 10) {
  return await this.aggregate([
    { $match: { deviceId: mongoose.Types.ObjectId(deviceId) } },
    {
      $group: {
        _id: '$url',
        count: { $sum: 1 },
        totalTime: { $sum: '$visitDuration' },
        lastVisit: { $max: '$visitedAt' },
        title: { $first: '$title' },
      },
    },
    { $sort: { count: -1 } },
    { $limit: limit },
  ]);
};

browserHistorySchema.statics.getSearchQueries = async function(deviceId, limit = 20) {
  return await this.aggregate([
    { 
      $match: { 
        deviceId: mongoose.Types.ObjectId(deviceId),
        searchQuery: { $exists: true, $ne: null },
      },
    },
    {
      $group: {
        _id: '$searchQuery',
        count: { $sum: 1 },
        lastSearched: { $max: '$visitedAt' },
      },
    },
    { $sort: { count: -1 } },
    { $limit: limit },
  ]);
};

browserHistorySchema.statics.getRiskyBrowsing = async function(deviceId, hours = 24) {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000);
  return await this.find({
    deviceId: mongoose.Types.ObjectId(deviceId),
    visitedAt: { $gte: since },
    'contentAnalysis.isSafe': false,
  })
  .sort({ 'contentAnalysis.riskScore': -1 })
  .limit(50);
};

module.exports = mongoose.model('BrowserHistory', browserHistorySchema);
