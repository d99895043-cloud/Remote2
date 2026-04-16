/**
 * Modèle Actions à Distance - Contrôle total de l'appareil
 */
const mongoose = require('mongoose');

const remoteActionSchema = new mongoose.Schema({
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
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  actionType: {
    type: String,
    enum: [
      'lock_device',
      'unlock_device',
      'block_app',
      'unblock_app',
      'wipe_data',
      'locate_now',
      'take_screenshot',
      'record_audio',
      'start_screen_recording',
      'send_message',
      'ring_device',
      'silent_mode',
      'airplane_mode',
      'disable_wifi',
      'disable_bluetooth',
      'disable_cellular',
      'factory_reset',
      'kill_app',
      'clear_data',
      'reboot_device',
      'update_settings',
      'install_app',
      'uninstall_app',
      'enable_stealth_mode',
      'disable_stealth_mode',
      'emergency_mode'
    ],
    required: true
  },
  parameters: {
    appPackage: String,
    message: String,
    duration: Number,
    url: String,
    settings: Object,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'critical'],
    default: 'normal'
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'executing', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  scheduledFor: Date,
  sentAt: Date,
  executedAt: Date,
  result: {
    success: Boolean,
    message: String,
    data: Object,
    error: String
  },
  retryCount: {
    type: Number,
    default: 0
  },
  maxRetries: {
    type: Number,
    default: 3
  },
  expiresAt: Date,
  acknowledged: {
    type: Boolean,
    default: false
  },
  acknowledgedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index pour requêtes rapides
remoteActionSchema.index({ device: 1, status: 1, createdAt: -1 });
remoteActionSchema.index({ child: 1, createdAt: -1 });
remoteActionSchema.index({ parent: 1, createdAt: -1 });
remoteActionSchema.index({ status: 1, scheduledFor: 1 });

// Méthode pour envoyer l'action
remoteActionSchema.methods.send = function() {
  this.status = 'sent';
  this.sentAt = new Date();
  return this.save();
};

// Méthode pour marquer comme exécutée
remoteActionSchema.methods.complete = function(result) {
  this.status = 'completed';
  this.executedAt = new Date();
  this.result = result;
  return this.save();
};

// Méthode pour échec
remoteActionSchema.methods.fail = function(error) {
  this.retryCount += 1;
  if (this.retryCount >= this.maxRetries) {
    this.status = 'failed';
  } else {
    this.status = 'pending';
  }
  this.result = { success: false, error };
  return this.save();
};

module.exports = mongoose.model('RemoteAction', remoteActionSchema);
