const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { Policy, Device } = require('../models');

// Créer une politique de contrôle parental
router.post('/', auth, async (req, res) => {
  try {
    const { name, deviceIds, ...policyData } = req.body;

    // Vérifier que les appareils appartiennent à l'utilisateur
    const devices = await Device.find({ 
      _id: { $in: deviceIds },
      owner: req.user._id 
    });
    
    if (devices.length !== deviceIds.length) {
      return res.status(404).json({ error: 'Un ou plusieurs appareils non trouvés' });
    }

    const policy = new Policy({
      name,
      user: req.user._id,
      devices: devices.map(d => d._id),
      ...policyData
    });

    await policy.save();
    
    res.status(201).json({ 
      message: 'Politique créée avec succès', 
      policy 
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Récupérer toutes les politiques
router.get('/', auth, async (req, res) => {
  try {
    const { isActive, deviceId } = req.query;
    
    const query = { user: req.user._id };
    
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    let policies = await Policy.find(query)
      .sort({ createdAt: -1 })
      .populate('devices', 'name platform');
    
    // Filtrer par appareil si demandé
    if (deviceId) {
      policies = policies.filter(p => 
        p.devices.some(d => d._id.toString() === deviceId)
      );
    }
    
    res.json({ policies });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Récupérer une politique spécifique
router.get('/:id', auth, async (req, res) => {
  try {
    const policy = await Policy.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    }).populate('devices', 'name platform');
    
    if (!policy) {
      return res.status(404).json({ error: 'Politique non trouvée' });
    }
    
    res.json({ policy });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Mettre à jour une politique
router.put('/:id', auth, async (req, res) => {
  try {
    const policy = await Policy.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!policy) {
      return res.status(404).json({ error: 'Politique non trouvée' });
    }

    const updates = req.body;
    // Empêcher la modification de certains champs
    delete updates.user;
    delete updates.createdAt;

    // Si des appareils sont mis à jour, vérifier qu'ils appartiennent à l'utilisateur
    if (updates.devices) {
      const devices = await Device.find({ 
        _id: { $in: updates.devices },
        owner: req.user._id 
      });
      
      if (devices.length !== updates.devices.length) {
        return res.status(404).json({ error: 'Un ou plusieurs appareils non trouvés' });
      }
      
      policy.devices = devices.map(d => d._id);
      delete updates.devices;
    }

    Object.assign(policy, updates);
    await policy.save();
    
    res.json({ 
      message: 'Politique mise à jour', 
      policy 
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Activer/désactiver une politique
router.patch('/:id/toggle', auth, async (req, res) => {
  try {
    const policy = await Policy.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!policy) {
      return res.status(404).json({ error: 'Politique non trouvée' });
    }

    policy.isActive = !policy.isActive;
    await policy.save();
    
    res.json({ 
      message: `Politique ${policy.isActive ? 'activée' : 'désactivée'}`, 
      policy 
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Appliquer une politique à des appareils
router.post('/:id/apply', auth, async (req, res) => {
  try {
    const { deviceIds } = req.body;
    
    const policy = await Policy.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!policy) {
      return res.status(404).json({ error: 'Politique non trouvée' });
    }

    const devices = await Device.find({ 
      _id: { $in: deviceIds },
      owner: req.user._id 
    });
    
    if (devices.length !== deviceIds.length) {
      return res.status(404).json({ error: 'Un ou plusieurs appareils non trouvés' });
    }

    policy.devices = [...new Set([...policy.devices.map(d => d.toString()), ...deviceIds])];
    await policy.save();
    
    res.json({ 
      message: 'Politique appliquée aux appareils', 
      policy 
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Supprimer une politique
router.delete('/:id', auth, async (req, res) => {
  try {
    const policy = await Policy.findOneAndDelete({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!policy) {
      return res.status(404).json({ error: 'Politique non trouvée' });
    }
    
    res.json({ message: 'Politique supprimée' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Obtenir la politique active pour un appareil
router.get('/device/:deviceId/active', auth, async (req, res) => {
  try {
    const policy = await Policy.findOne({
      user: req.user._id,
      devices: req.params.deviceId,
      isActive: true
    })
      .sort({ updatedAt: -1 })
      .populate('devices', 'name platform');
    
    if (!policy) {
      return res.json({ policy: null, message: 'Aucune politique active pour cet appareil' });
    }
    
    res.json({ policy });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Modèles prédéfinis de politiques
router.get('/templates/presets', auth, async (req, res) => {
  const presets = [
    {
      id: 'strict',
      name: 'Contrôle Strict',
      description: 'Limites maximales pour les jeunes enfants',
      screenTime: { dailyLimit: 120, bedtime: { startTime: '20:00', endTime: '08:00' } },
      contentFilter: { enabled: true, categories: { adult: true, gambling: true, violence: true, socialMedia: true } },
      appRestrictions: { mode: 'allowlist', maxAgeRating: '9+' }
    },
    {
      id: 'balanced',
      name: 'Équilibré',
      description: 'Bon équilibre entre liberté et sécurité',
      screenTime: { dailyLimit: 240, bedtime: { startTime: '22:00', endTime: '07:00' } },
      contentFilter: { enabled: true, categories: { adult: true, gambling: true, violence: true } },
      appRestrictions: { mode: 'blocklist', maxAgeRating: '12+' }
    },
    {
      id: 'teen',
      name: 'Adolescent',
      description: 'Plus de liberté avec surveillance',
      screenTime: { dailyLimit: 360, bedtime: { startTime: '23:00', endTime: '07:00' } },
      contentFilter: { enabled: true, categories: { adult: true, gambling: true } },
      appRestrictions: { mode: 'rating', maxAgeRating: '16+' }
    },
    {
      id: 'study',
      name: 'Mode Étude',
      description: 'Concentration maximale pendant les devoirs',
      screenTime: { dailyLimit: 60 },
      studyMode: { enabled: true, blockNotifications: true },
      appRestrictions: { mode: 'allowlist', allowedApps: ['calculator', 'dictionary', 'notes'] }
    }
  ];
  
  res.json({ presets });
});

module.exports = router;
