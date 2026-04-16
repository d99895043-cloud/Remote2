const mongoose = require('mongoose');

const aiAnalysisSchema = new mongoose.Schema({
  device: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  analysisType: {
    type: String,
    enum: [
      'behavior_pattern',
      'risk_assessment',
      'content_classification',
      'contact_analysis',
      'usage_anomaly',
      'location_pattern',
      'social_interaction',
      'emotional_state',
      'addiction_score',
      'sleep_pattern'
    ],
    required: true
  },
  riskScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  riskLevel: {
    type: String,
    enum: ['safe', 'low', 'moderate', 'high', 'critical'],
    default: 'safe'
  },
  findings: [{
    category: String,
    description: String,
    severity: {
      type: String,
      enum: ['info', 'warning', 'danger']
    },
    evidence: {
      type: mongoose.Schema.Types.Mixed
    },
    recommendation: String
  }],
  behaviorMetrics: {
    screenTimeAddiction: {
      score: Number,
      trend: String,
      avgDailyMinutes: Number,
      peakHours: [Number],
      nightUsage: Number
    },
    socialInteractions: {
      uniqueContacts: Number,
      suspiciousContacts: Number,
      bullyingIndicators: Number,
      isolationScore: Number
    },
    contentExposure: {
      inappropriateCount: Number,
      violentContent: Number,
      adultContent: Number,
      gamblingContent: Number,
      radicalizationRisk: Number
    },
    locationBehavior: {
      routineScore: Number,
      unusualLocations: Number,
      nightMovements: Number,
      speedViolations: Number
    },
    emotionalIndicators: {
      stressLevel: Number,
      anxietyScore: Number,
      depressionIndicators: Number,
      typingPatternChanges: Boolean,
      appSwitchingFrequency: Number
    }
  },
  patterns: {
    dailyRoutine: {
      wakeUpTime: String,
      bedTime: String,
      schoolHours: [String],
      freeTimeHours: [String]
    },
    weeklyActivity: {
      mostUsedApps: [{
        name: String,
        percentage: Number,
        category: String
      }],
      mostVisitedPlaces: [{
        name: String,
        latitude: Number,
        longitude: Number,
        visitCount: Number
      }],
      activeHours: [Number]
    },
    anomalies: [{
      type: String,
      description: String,
      detectedAt: Date,
      deviationScore: Number
    }]
  },
  recommendations: [{
    type: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high']
    },
    action: String,
    explanation: String
  }],
  modelVersion: {
    type: String,
    default: 'v2.0'
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 0
  },
  dataPointsAnalyzed: {
    type: Number,
    default: 0
  },
  timeRange: {
    start: Date,
    end: Date
  },
  nextAnalysisDue: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index pour requêtes optimisées
aiAnalysisSchema.index({ user: 1, createdAt: -1 });
aiAnalysisSchema.index({ device: 1, analysisType: 1, createdAt: -1 });
aiAnalysisSchema.index({ riskLevel: 1, createdAt: -1 });

// Méthodes utilitaires
aiAnalysisSchema.methods.updateRiskLevel = function() {
  const score = this.riskScore;
  if (score < 20) this.riskLevel = 'safe';
  else if (score < 40) this.riskLevel = 'low';
  else if (score < 60) this.riskLevel = 'moderate';
  else if (score < 80) this.riskLevel = 'high';
  else this.riskLevel = 'critical';
  
  return this.save();
};

aiAnalysisSchema.methods.addFinding = function(category, description, severity, evidence, recommendation) {
  this.findings.push({
    category,
    description,
    severity,
    evidence,
    recommendation
  });
  
  // Recalculer le risk score
  const severityWeights = { info: 5, warning: 15, danger: 30 };
  const additionalScore = this.findings
    .filter(f => f.severity === severity)
    .length * severityWeights[severity];
  
  this.riskScore = Math.min(100, this.riskScore + additionalScore);
  return this.updateRiskLevel();
};

module.exports = mongoose.model('AIAnalysis', aiAnalysisSchema);
