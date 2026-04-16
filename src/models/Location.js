/**
 * Modèle Localisation - Suivi GPS en temps réel
 */
const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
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
  coordinates: {
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180
    },
    accuracy: Number, // mètres
    altitude: Number,
    altitudeAccuracy: Number,
    heading: Number,
    speed: Number
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    postalCode: String,
    formatted: String,
    placeName: String,
    placeType: String // home, school, park, restaurant, etc.
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now
  },
  batteryLevel: Number,
  networkType: {
    type: String,
    enum: ['gps', 'wifi', 'cellular', 'unknown']
  },
  isMoving: {
    type: Boolean,
    default: false
  },
  geofenceEvents: [{
    geofenceId: String,
    geofenceName: String,
    eventType: {
      type: String,
      enum: ['enter', 'exit']
    },
    timestamp: Date
  }],
  analysis: {
    frequentLocations: [String],
    routineDetected: { type: Boolean, default: false },
    unusualLocation: { type: Boolean, default: false },
    riskLevel: {
      type: String,
      enum: ['safe', 'suspicious', 'dangerous'],
      default: 'safe'
    },
    nearbyPlaces: [{
      name: String,
      type: String,
      distance: Number
    }]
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

// Index géospatial pour les requêtes de proximité
locationSchema.index({ 'coordinates.latitude': 1, 'coordinates.longitude': 1 });
locationSchema.index({ 'coordinates': '2dsphere' });
locationSchema.index({ device: 1, timestamp: -1 });
locationSchema.index({ child: 1, timestamp: -1 });

// Méthode pour calculer la distance entre deux points
locationSchema.statics.calculateDistance = function(lat1, lon1, lat2, lon2) {
  const R = 6371; // Rayon de la terre en km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

module.exports = mongoose.model('Location', locationSchema);
