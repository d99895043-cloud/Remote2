const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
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
  
  // Coordonnées GPS
  coordinates: {
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180,
    },
  },
  
  // Précision
  accuracy: {
    type: Number, // mètres
    min: 0,
  },
  altitude: Number,
  altitudeAccuracy: Number,
  heading: Number, // direction en degrés
  speed: Number, // m/s
  
  // Méthode de localisation
  provider: {
    type: String,
    enum: ['gps', 'network', 'wifi', 'cellular', 'bluetooth', 'ip'],
  },
  
  // Informations réseau
  networkInfo: {
    wifiSSID: String,
    wifiBSSID: String,
    cellularTowerId: String,
    cellularLac: String,
    ip: String,
  },
  
  // Adresse (géocodage)
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    postalCode: String,
    formatted: String,
    placeName: String,
    placeType: String,
  },
  
  // Géofencing
  geofenceInfo: {
    insideGeofences: [{
      geofenceId: String,
      name: String,
      type: String,
    }],
    exitedGeofences: [{
      geofenceId: String,
      name: String,
      type: String,
      exitedAt: Date,
    }],
    enteredGeofences: [{
      geofenceId: String,
      name: String,
      type: String,
      enteredAt: Date,
    }],
  },
  
  // Contexte
  activity: {
    type: {
      type: String,
      enum: ['still', 'walking', 'running', 'cycling', 'in_vehicle', 'on_foot', 'unknown'],
    },
    confidence: Number,
  },
  
  // Batterie au moment de la localisation
  battery: {
    level: Number,
    isCharging: Boolean,
  },
  
  // Statut
  isMocked: {
    type: Boolean,
    default: false,
  },
  mockDetectionReason: String,
}, {
  timestamps: true,
});

// Index géospatial
locationSchema.index({ coordinates: '2dsphere' });
locationSchema.index({ child: 1, timestamp: -1 });
locationSchema.index({ device: 1, timestamp: -1 });
locationSchema.index({ timestamp: -1 });
locationSchema.index({ 'geofenceInfo.insideGeofences': 1 });

// Méthode pour calculer la distance entre deux points
locationSchema.statics.calculateDistance = function(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Rayon de la Terre en mètres
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance en mètres
};

module.exports = mongoose.model('Location', locationSchema);
