const mongoose = require('mongoose');

const geofenceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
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
  type: {
    type: String,
    enum: ['circle', 'polygon'],
    default: 'circle'
  },
  center: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    }
  },
  radius: {
    type: Number,
    min: 10,
    max: 50000,
    default: 100
  },
  polygon: [{
    latitude: Number,
    longitude: Number
  }],
  alertOnEntry: {
    type: Boolean,
    default: false
  },
  alertOnExit: {
    type: Boolean,
    default: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  schedule: {
    enabled: {
      type: Boolean,
      default: false
    },
    daysOfWeek: [{
      type: Number,
      min: 0,
      max: 6
    }],
    startTime: String,
    endTime: String
  },
  notifications: {
    push: {
      type: Boolean,
      default: true
    },
    sms: {
      type: Boolean,
      default: false
    },
    email: {
      type: Boolean,
      default: true
    }
  },
  color: {
    type: String,
    default: '#4A90D9'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index géospatial pour requêtes efficaces
geofenceSchema.index({ 'center.latitude': 1, 'center.longitude': 1 });
geofenceSchema.index({ user: 1, isActive: 1 });
geofenceSchema.index({ device: 1, isActive: 1 });

// Méthode pour vérifier si une position est dans la zone
geofenceSchema.methods.containsPoint = function(latitude, longitude) {
  if (this.type === 'circle') {
    const R = 6371e3; // Rayon terrestre en mètres
    const φ1 = this.center.latitude * Math.PI / 180;
    const φ2 = latitude * Math.PI / 180;
    const Δφ = (latitude - this.center.latitude) * Math.PI / 180;
    const Δλ = (longitude - this.center.longitude) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance <= this.radius;
  } else if (this.type === 'polygon' && this.polygon.length >= 3) {
    // Algorithme de point dans polygone (ray casting)
    let inside = false;
    const x = longitude;
    const y = latitude;
    
    for (let i = 0, j = this.polygon.length - 1; i < this.polygon.length; j = i++) {
      const xi = this.polygon[i].longitude;
      const yi = this.polygon[i].latitude;
      const xj = this.polygon[j].longitude;
      const yj = this.polygon[j].latitude;
      
      const intersect = ((yi > y) !== (yj > y)) &&
                        (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    
    return inside;
  }
  
  return false;
};

// Hook pré-save pour mettre à jour updatedAt
geofenceSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Geofence', geofenceSchema);
