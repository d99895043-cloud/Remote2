const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { Geofence, Device } = require('../models');

// Créer une géofence
router.post('/', auth, async (req, res) => {
  try {
    const { 
      name, 
      deviceId, 
      type = 'circle', 
      center, 
      radius, 
      polygon,
      alertOnEntry,
      alertOnExit,
      schedule,
      color
    } = req.body;

    // Vérifier que l'appareil appartient à l'utilisateur
    const device = await Device.findOne({ 
      _id: deviceId, 
      owner: req.user._id 
    });
    
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    const geofence = new Geofence({
      name,
      device: device._id,
      user: req.user._id,
      type,
      center: type === 'circle' ? center : undefined,
      radius: type === 'circle' ? (radius || 100) : undefined,
      polygon: type === 'polygon' ? polygon : undefined,
      alertOnEntry: alertOnEntry || false,
      alertOnExit: alertOnExit !== undefined ? alertOnExit : true,
      schedule,
      color
    });

    await geofence.save();
    
    res.status(201).json({ 
      message: 'Géofence créée avec succès', 
      geofence 
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Récupérer toutes les géofences d'un utilisateur
router.get('/', auth, async (req, res) => {
  try {
    const { deviceId, isActive } = req.query;
    
    const query = { user: req.user._id };
    
    if (deviceId) query.device = deviceId;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    const geofences = await Geofence.find(query)
      .sort({ createdAt: -1 })
      .populate('device', 'name platform');
    
    res.json({ geofences });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Récupérer une géofence spécifique
router.get('/:id', auth, async (req, res) => {
  try {
    const geofence = await Geofence.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    }).populate('device', 'name platform');
    
    if (!geofence) {
      return res.status(404).json({ error: 'Géofence non trouvée' });
    }
    
    res.json({ geofence });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Mettre à jour une géofence
router.put('/:id', auth, async (req, res) => {
  try {
    const geofence = await Geofence.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!geofence) {
      return res.status(404).json({ error: 'Géofence non trouvée' });
    }

    const updates = req.body;
    // Empêcher la modification de certains champs
    delete updates.user;
    delete updates.device;
    delete updates.createdAt;

    Object.assign(geofence, updates);
    await geofence.save();
    
    res.json({ 
      message: 'Géofence mise à jour', 
      geofence 
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Activer/désactiver une géofence
router.patch('/:id/toggle', auth, async (req, res) => {
  try {
    const geofence = await Geofence.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!geofence) {
      return res.status(404).json({ error: 'Géofence non trouvée' });
    }

    geofence.isActive = !geofence.isActive;
    await geofence.save();
    
    res.json({ 
      message: `Géofence ${geofence.isActive ? 'activée' : 'désactivée'}`, 
      geofence 
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Supprimer une géofence
router.delete('/:id', auth, async (req, res) => {
  try {
    const geofence = await Geofence.findOneAndDelete({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!geofence) {
      return res.status(404).json({ error: 'Géofence non trouvée' });
    }
    
    res.json({ message: 'Géofence supprimée' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Vérifier si une position est dans une géofence
router.post('/:id/check', auth, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    
    const geofence = await Geofence.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!geofence) {
      return res.status(404).json({ error: 'Géofence non trouvée' });
    }

    const isInside = geofence.containsPoint(latitude, longitude);
    
    res.json({ 
      geofenceId: geofence._id,
      name: geofence.name,
      isInside,
      position: { latitude, longitude }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Statistiques des géofences
router.get('/stats/summary', auth, async (req, res) => {
  try {
    const totalGeofences = await Geofence.countDocuments({ user: req.user._id });
    const activeGeofences = await Geofence.countDocuments({ 
      user: req.user._id, 
      isActive: true 
    });
    const circleGeofences = await Geofence.countDocuments({ 
      user: req.user._id, 
      type: 'circle' 
    });
    const polygonGeofences = await Geofence.countDocuments({ 
      user: req.user._id, 
      type: 'polygon' 
    });
    
    res.json({
      summary: {
        total: totalGeofences,
        active: activeGeofences,
        inactive: totalGeofences - activeGeofences,
        byType: {
          circle: circleGeofences,
          polygon: polygonGeofences
        }
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

module.exports = router;
