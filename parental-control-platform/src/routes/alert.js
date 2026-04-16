const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { Alert } = require('../models');

// Récupérer toutes les alertes (avec pagination)
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, severity, type, isRead } = req.query;
    
    const query = { user: req.user._id };
    
    if (severity) query.severity = severity;
    if (type) query.type = type;
    if (isRead !== undefined) query.isRead = isRead === 'true';
    
    const alerts = await Alert.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .populate('device', 'name platform');
    
    const total = await Alert.countDocuments(query);
    
    res.json({ 
      alerts, 
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Récupérer les alertes non lues
router.get('/unread', auth, async (req, res) => {
  try {
    const alerts = await Alert.find({ 
      user: req.user._id, 
      isRead: false 
    })
      .sort({ timestamp: -1 })
      .limit(50)
      .populate('device', 'name platform');
    
    const criticalCount = alerts.filter(a => a.severity === 'critical').length;
    const highCount = alerts.filter(a => a.severity === 'high').length;
    
    res.json({ 
      alerts,
      summary: {
        total: alerts.length,
        critical: criticalCount,
        high: highCount,
        medium: alerts.filter(a => a.severity === 'medium').length,
        low: alerts.filter(a => a.severity === 'low').length
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Marquer une alerte comme lue
router.put('/:id/read', auth, async (req, res) => {
  try {
    const alert = await Alert.findOne({ _id: req.params.id, user: req.user._id });
    
    if (!alert) {
      return res.status(404).json({ error: 'Alerte non trouvée' });
    }
    
    await alert.markAsRead();
    res.json({ message: 'Alerte marquée comme lue', alert });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Marquer toutes les alertes comme lues
router.put('/read-all', auth, async (req, res) => {
  try {
    await Alert.updateMany(
      { user: req.user._id, isRead: false },
      { isRead: true }
    );
    
    res.json({ message: 'Toutes les alertes marquées comme lues' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Résoudre une alerte
router.put('/:id/resolve', auth, async (req, res) => {
  try {
    const alert = await Alert.findOne({ _id: req.params.id, user: req.user._id });
    
    if (!alert) {
      return res.status(404).json({ error: 'Alerte non trouvée' });
    }
    
    await alert.resolve(req.user._id);
    res.json({ message: 'Alerte résolue', alert });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Supprimer une alerte
router.delete('/:id', auth, async (req, res) => {
  try {
    const alert = await Alert.findOneAndDelete({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!alert) {
      return res.status(404).json({ error: 'Alerte non trouvée' });
    }
    
    res.json({ message: 'Alerte supprimée' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

// Statistiques des alertes
router.get('/stats/summary', auth, async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    const alerts = await Alert.aggregate([
      {
        $match: {
          user: req.user._id,
          timestamp: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          critical: {
            $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] }
          },
          high: {
            $sum: { $cond: [{ $eq: ['$severity', 'high'] }, 1, 0] }
          }
        }
      }
    ]);
    
    const totalAlerts = await Alert.countDocuments({
      user: req.user._id,
      timestamp: { $gte: startDate }
    });
    
    res.json({
      period: `${days} jours`,
      totalAlerts,
      byType: alerts
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
});

module.exports = router;
