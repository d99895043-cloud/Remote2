/**
 * Route Localisation - Suivi GPS en temps réel
 */
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Location = require('../models/Location');
const Device = require('../models/Device');

// Middleware d'authentification
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token manquant' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token invalide' });
  }
};

// Mettre à jour la localisation
router.post('/update', authMiddleware, async (req, res) => {
  try {
    const { deviceId, latitude, longitude, accuracy, altitude, heading, speed, address, batteryLevel, networkType, isMoving } = req.body;

    const device = await Device.findOne({ deviceId });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    const location = new Location({
      device: device._id,
      child: device.child,
      coordinates: {
        latitude,
        longitude,
        accuracy,
        altitude,
        heading,
        speed
      },
      address,
      batteryLevel,
      networkType,
      isMoving: isMoving || false,
      timestamp: new Date()
    });

    await location.save();

    // Émettre via WebSocket pour le temps réel
    if (global.io) {
      global.io.to(`parent:${req.userId}`).emit('location-update', {
        deviceId,
        location,
        timestamp: new Date()
      });
    }

    res.json({ message: 'Localisation enregistrée', location });
  } catch (error) {
    console.error('Erreur mise à jour localisation:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer l'historique de localisation
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const { childId, deviceId, startDate, endDate, limit = 1000 } = req.query;

    const query = { child: childId };
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const locations = await Location.find(query)
      .populate('device', 'name platform')
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    res.json({ locations, count: locations.length });
  } catch (error) {
    console.error('Erreur récupération historique:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer la position actuelle
router.get('/current/:deviceId', authMiddleware, async (req, res) => {
  try {
    const location = await Location.findOne({ 
      device: { $in: await Device.find({ deviceId: req.params.deviceId }).distinct('_id') }
    }).sort({ timestamp: -1 });

    if (!location) {
      return res.status(404).json({ error: 'Aucune localisation trouvée' });
    }

    res.json({ location });
  } catch (error) {
    console.error('Erreur récupération position actuelle:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
