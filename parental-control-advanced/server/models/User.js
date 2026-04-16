const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const config = require('../config');

const userSchema = new mongoose.Schema({
  // Informations personnelles
  email: {
    type: String,
    required: [true, 'L\'email est requis'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Email invalide'],
  },
  password: {
    type: String,
    required: [true, 'Le mot de passe est requis'],
    minlength: [8, 'Le mot de passe doit contenir au moins 8 caractères'],
    select: false,
  },
  firstName: {
    type: String,
    required: [true, 'Le prénom est requis'],
    trim: true,
  },
  lastName: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  
  // Rôle et permissions
  role: {
    type: String,
    enum: ['parent', 'admin'],
    default: 'parent',
  },
  permissions: [{
    type: String,
    enum: ['view_all', 'control_devices', 'manage_children', 'view_reports', 'receive_alerts', 'remote_actions'],
    default: ['view_all', 'control_devices', 'manage_children', 'view_reports', 'receive_alerts', 'remote_actions'],
  }],
  
  // Enfants associés
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child',
  }],
  
  // Authentification 2FA
  twoFAEnabled: {
    type: Boolean,
    default: false,
  },
  twoFASecret: {
    type: String,
    select: false,
  },
  twoFABackupCodes: [{
    type: String,
    select: false,
  }],
  
  // Préférences
  preferences: {
    language: {
      type: String,
      default: 'fr',
    },
    timezone: {
      type: String,
      default: 'Europe/Paris',
    },
    notifications: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
      push: { type: Boolean, default: true },
      alertLevels: {
        critical: { type: Boolean, default: true },
        high: { type: Boolean, default: true },
        medium: { type: Boolean, default: true },
        low: { type: Boolean, default: false },
      },
    },
    dashboardSettings: {
      defaultView: {
        type: String,
        enum: ['overview', 'map', 'alerts', 'devices'],
        default: 'overview',
      },
      refreshInterval: {
        type: Number,
        default: 5000, // 5 secondes
      },
    },
  },
  
  // Statut du compte
  isActive: {
    type: Boolean,
    default: true,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  verificationToken: {
    type: String,
    select: false,
  },
  passwordResetToken: {
    type: String,
    select: false,
  },
  passwordResetExpires: {
    type: Date,
    select: false,
  },
  
  // Sessions actives
  activeSessions: [{
    token: String,
    deviceId: String,
    ipAddress: String,
    userAgent: String,
    createdAt: { type: Date, default: Date.now },
    lastActive: { type: Date, default: Date.now },
  }],
  
  // Logs d'activité
  lastLogin: Date,
  loginCount: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

// Index pour les recherches
userSchema.index({ email: 1 });
userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ children: 1 });

// Hash du mot de passe avant sauvegarde
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(config.bcrypt.rounds);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Méthode pour comparer les mots de passe
userSchema.methods.comparePassword = async function(candidatePassword) {
  const user = await this.constructor.findById(this._id).select('+password');
  return await bcrypt.compare(candidatePassword, user.password);
};

// Méthode pour générer un token JWT
userSchema.methods.generateAuthToken = function() {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { 
      userId: this._id, 
      email: this.email, 
      role: this.role 
    },
    config.jwt.secret,
    { expiresIn: config.jwt.expire }
  );
};

// Méthode pour générer un token de rafraîchissement
userSchema.methods.generateRefreshToken = function() {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { userId: this._id },
    config.jwt.secret,
    { expiresIn: config.jwt.refreshExpire }
  );
};

// Nettoyer les sessions expirées
userSchema.statics.cleanExpiredSessions = async function() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  await this.updateMany(
    { 'activeSessions.lastActive': { $lt: thirtyDaysAgo } },
    { $pull: { activeSessions: { lastActive: { $lt: thirtyDaysAgo } } } }
  );
};

module.exports = mongoose.model('User', userSchema);
