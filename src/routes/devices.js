/**
 * Route des appareils - Gestion complète des devices Android/iOS
 */
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Device = require('../models/Device');
const Child = require('../models/Child');
const Alert = require('../models/Alert');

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

// Enregistrer un nouvel appareil
router.post('/register', [
  authMiddleware,
  body('deviceId').notEmpty(),
  body('platform').isIn(['android', 'ios']),
  body('childId').optional().isMongoId()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { deviceId, platform, name, model, manufacturer, osVersion, appVersion, childId } = req.body;

    // Vérifier si l'appareil existe déjà
    let device = await Device.findOne({ deviceId });
    
    if (device) {
      // Mise à jour de l'appareil existant
      device.lastSeen = new Date();
      device.status = 'active';
      device.osVersion = osVersion || device.osVersion;
      device.appVersion = appVersion || device.appVersion;
      await device.save();
      
      return res.json({ 
        message: 'Appareil mis à jour', 
        device,
        monitoring: device.monitoring 
      });
    }

    // Trouver ou créer l'enfant
    let child;
    if (childId) {
      child = await Child.findById(childId);
    }
    
    if (!child) {
      // Créer un enfant par défaut si non spécifié
      child = await Child.findOne({ parent: req.userId });
    }

    if (!child) {
      return res.status(400).json({ error: 'Aucun enfant trouvé. Créez d\'abord un profil enfant.' });
    }

    // Créer le nouvel appareil
    device = new Device({
      name: name || `${platform} ${model || 'Device'}`,
      child: child._id,
      platform,
      deviceId,
      model,
      manufacturer,
      osVersion,
      appVersion,
      status: 'active',
      lastSeen: new Date()
    });

    await device.save();

    // Ajouter l'appareil à la liste des appareils de l'enfant
    child.devices.push(device._id);
    await child.save();

    res.status(201).json({ 
      message: 'Appareil enregistré avec succès', 
      device,
      monitoring: device.monitoring 
    });
  } catch (error) {
    console.error('Erreur enregistrement appareil:', error);
    res.status(500).json({ error: 'Erreur serveur lors de l\'enregistrement' });
  }
});

// Récupérer tous les appareils d'un parent
router.get('/', authMiddleware, async (req, res) => {
  try {
    const children = await Child.find({ parent: req.userId });
    const childIds = children.map(c => c._id);

    const devices = await Device.find({ child: { $in: childIds } })
      .populate('child', 'firstName lastName avatar')
      .sort({ lastSeen: -1 });

    res.json({ devices });
  } catch (error) {
    console.error('Erreur récupération appareils:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer un appareil spécifique
router.get('/:deviceId', authMiddleware, async (req, res) => {
  try {
    const device = await Device.findOne({ deviceId: req.params.deviceId })
      .populate('child', 'firstName lastName avatar birthDate');

    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    // Vérifier que l'appareil appartient au parent
    const child = await Child.findOne({ 
      _id: device.child, 
      parent: req.userId 
    });

    if (!child) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    res.json({ device });
  } catch (error) {
    console.error('Erreur récupération appareil:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Mettre à jour les permissions
router.put('/:deviceId/permissions', authMiddleware, async (req, res) => {
  try {
    const { permissions } = req.body;
    
    const device = await Device.findOne({ deviceId: req.params.deviceId });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    device.permissions = { ...device.permissions, ...permissions };
    await device.save();

    res.json({ message: 'Permissions mises à jour', permissions: device.permissions });
  } catch (error) {
    console.error('Erreur mise à jour permissions:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Mettre à jour la configuration de surveillance
router.put('/:deviceId/monitoring', authMiddleware, async (req, res) => {
  try {
    const { monitoring } = req.body;
    
    const device = await Device.findOne({ deviceId: req.params.deviceId });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    device.monitoring = { ...device.monitoring, ...monitoring };
    await device.save();

    res.json({ message: 'Configuration de surveillance mise à jour', monitoring: device.monitoring });
  } catch (error) {
    console.error('Erreur mise à jour monitoring:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Mettre à jour la localisation
router.post('/:deviceId/location', authMiddleware, async (req, res) => {
  try {
    const { latitude, longitude, accuracy, altitude, heading, speed, address, batteryLevel, networkType } = req.body;
    
    const device = await Device.findOne({ deviceId: req.params.deviceId });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    // Sauvegarder la position actuelle dans l'appareil
    device.lastLocation = {
      latitude,
      longitude,
      timestamp: new Date()
    };
    device.batteryLevel = batteryLevel;
    device.networkInfo = { ...device.networkInfo, type: networkType };
    await device.save();

    // Créer une entrée dans l'historique de localisation
    const Location = require('../models/Location');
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
      timestamp: new Date()
    });

    await location.save();

    // Vérifier les géofences
    const geolib = require('geolib');
    for (const geofence of device.geofences || []) {
      if (geofence.type === 'circle' && geofence.center) {
        const distance = geolib.getDistance(
          { latitude, longitude },
          { latitude: geofence.center.latitude, longitude: geofence.center.longitude }
        );

        const wasInside = device.lastGeofenceStatus?.[geofence.name] === true;
        const isInside = distance <= geofence.radius;

        if (wasInside !== isInside) {
          // Créer une alerte de géofence
          const alert = new Alert({
            device: device._id,
            child: device.child,
            parent: req.userId,
            type: 'geofence_breach',
            severity: 'medium',
            title: isInside ? `Entrée dans ${geofence.name}` : `Sortie de ${geofence.name}`,
            message: `Votre enfant est ${isInside ? 'entré' : 'sorti'} de la zone ${geofence.name}`,
            source: 'location',
            evidence: {
              location: { latitude, longitude, address }
            }
          });
          await alert.save();
        }

        device.lastGeofenceStatus = { ...device.lastGeofenceStatus, [geofence.name]: isInside };
      }
    }
    await device.save();

    res.json({ message: 'Localisation enregistrée', location });
  } catch (error) {
    console.error('Erreur enregistrement localisation:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Mettre à jour la liste des applications installées
router.post('/:deviceId/apps', authMiddleware, async (req, res) => {
  try {
    const { apps } = req.body;
    
    const device = await Device.findOne({ deviceId: req.params.deviceId });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    device.installedApps = apps.map(app => ({
      packageName: app.packageName,
      appName: app.appName,
      version: app.version,
      installDate: new Date(app.installDate),
      category: app.category,
      isSystemApp: app.isSystemApp || false,
      riskLevel: app.riskLevel || 'safe'
    }));

    await device.save();

    // Vérifier les applications à risque
    const riskyApps = device.installedApps.filter(app => 
      app.riskLevel === 'dangerous' || app.riskLevel === 'suspicious'
    );

    if (riskyApps.length > 0) {
      const Alert = require('../models/Alert');
      for (const app of riskyApps) {
        const alert = new Alert({
          device: device._id,
          child: device.child,
          parent: req.userId,
          type: 'suspicious_app',
          severity: app.riskLevel === 'dangerous' ? 'high' : 'medium',
          title: `Application suspecte détectée`,
          message: `L'application ${app.appName} a été identifiée comme potentiellement dangereuse`,
          source: 'app',
          evidence: {
            metadata: app
          }
        });
        await alert.save();
      }
    }

    res.json({ message: 'Applications mises à jour', count: device.installedApps.length });
  } catch (error) {
    console.error('Erreur mise à jour applications:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Ajouter une géofence
router.post('/:deviceId/geofences', authMiddleware, async (req, res) => {
  try {
    const { name, type, center, radius, polygon, alertOnEnter, alertOnExit } = req.body;
    
    const device = await Device.findOne({ deviceId: req.params.deviceId });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    const geofence = {
      name,
      type,
      center,
      radius,
      polygon,
      alertOnEnter: alertOnEnter !== false,
      alertOnExit: alertOnExit !== false
    };

    device.geofences.push(geofence);
    await device.save();

    res.status(201).json({ message: 'Géofence ajoutée', geofence });
  } catch (error) {
    console.error('Erreur ajout géofence:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Bloquer/débloquer un appareil
router.put('/:deviceId/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['active', 'blocked'].includes(status)) {
      return res.status(400).json({ error: 'Statut invalide' });
    }

    const device = await Device.findOne({ deviceId: req.params.deviceId });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    device.status = status;
    await device.save();

    // Créer une action à distance pour appliquer le blocage
    const RemoteAction = require('../models/RemoteAction');
    const action = new RemoteAction({
      device: device._id,
      child: device.child,
      parent: req.userId,
      actionType: status === 'blocked' ? 'lock_device' : 'unlock_device',
      priority: 'high'
    });
    await action.save();

    res.json({ message: `Appareil ${status === 'blocked' ? 'bloqué' : 'débloqué'}`, device });
  } catch (error) {
    console.error('Erreur changement statut:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
