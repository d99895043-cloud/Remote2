/**
 * Route SMS - Surveillance complète des messages texte en temps réel
 */
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const SMS = require('../models/SMS');
const Device = require('../models/Device');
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

// Recevoir un nouveau SMS en temps réel
router.post('/receive', authMiddleware, async (req, res) => {
  try {
    const { deviceId, type, phoneNumber, contactName, body, threadId, date, read, simSlot } = req.body;

    const device = await Device.findOne({ deviceId });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    // Analyse du contenu du SMS
    const Sentiment = require('sentiment');
    const sentiment = new Sentiment();
    const analysis = sentiment.analyze(body);

    // Mots-clés de détection de risques
    const riskKeywords = [
      'suicide', 'tuer', 'mourir', 'drogue', 'alcool', 'sexe', 
      'rendez-vous', 'secret', 'menace', 'harcèlement', 'battement',
      'dépression', 'triste', 'pleurer', 'seul', 'désespéré'
    ];

    const foundKeywords = riskKeywords.filter(keyword => 
      body.toLowerCase().includes(keyword)
    );

    // Calcul du niveau de risque
    let riskLevel = 'safe';
    let cyberbullyingScore = 0;
    let depressionIndicators = [];

    if (foundKeywords.length > 0) {
      if (analysis.score < -2) {
        riskLevel = 'dangerous';
      } else if (analysis.score < 0 || foundKeywords.length > 0) {
        riskLevel = 'suspicious';
      }

      // Détection cyberharcèlement
      const bullyingWords = ['idiot', 'nul', 'moche', 'détestable', 'personne'];
      cyberbullyingScore = bullyingWords.filter(w => body.toLowerCase().includes(w)).length / bullyingWords.length;

      // Détection signes de dépression
      const depressionWords = ['triste', 'déprimé', 'seul', 'inutile', 'désespéré', 'fatigué'];
      depressionIndicators = depressionWords.filter(w => body.toLowerCase().includes(w));
    }

    // Créer l'entrée SMS
    const sms = new SMS({
      device: device._id,
      child: device.child,
      type,
      phoneNumber,
      contactName,
      body,
      threadId,
      date: new Date(date),
      read,
      simSlot,
      analysis: {
        sentimentScore: analysis.score,
        riskLevel,
        keywords: foundKeywords,
        cyberbullyingScore,
        depressionIndicators,
        isSpam: body.toLowerCase().includes('gagner') || body.toLowerCase().includes('gratuit'),
        containsPersonalInfo: /\d{10}|@|\b[A-Z][a-z]+\s[A-Z][a-z]+\b/.test(body)
      },
      flagged: riskLevel !== 'safe' || cyberbullyingScore > 0.5
    });

    await sms.save();

    // Créer une alerte si nécessaire
    if (sms.flagged && riskLevel !== 'safe') {
      const alert = new Alert({
        device: device._id,
        child: device.child,
        parent: req.userId,
        type: riskLevel === 'dangerous' ? 'cyberbullying' : 'inappropriate_content',
        severity: riskLevel === 'dangerous' ? 'high' : 'medium',
        title: `SMS ${riskLevel === 'dangerous' ? 'dangereux' : 'suspect'} détecté`,
        message: `Un SMS provenant de ${contactName || phoneNumber} contient du contenu préoccupant`,
        description: body.substring(0, 200),
        source: 'sms',
        evidence: {
          content: body,
          messageId: sms._id.toString()
        },
        analysis: {
          confidenceScore: Math.abs(analysis.score) / 5,
          keywords: foundKeywords,
          sentimentScore: analysis.score
        }
      });
      await alert.save();

      // Émettre via WebSocket (sera géré par le serveur principal)
      if (global.io) {
        global.io.to(`parent:${req.userId}`).emit('alert', {
          type: 'sms',
          alert: alert,
          timestamp: new Date()
        });
      }
    }

    res.json({ message: 'SMS enregistré', sms, flagged: sms.flagged });
  } catch (error) {
    console.error('Erreur réception SMS:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer tous les SMS d'un enfant
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { childId, deviceId, limit = 100, skip = 0, flaggedOnly } = req.query;

    const query = { child: childId };
    
    if (deviceId) {
      const device = await Device.findOne({ deviceId });
      if (device) query.device = device._id;
    }

    if (flaggedOnly === 'true') {
      query.flagged = true;
    }

    const smsList = await SMS.find(query)
      .populate('device', 'name platform')
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await SMS.countDocuments(query);

    res.json({ sms: smsList, total, limit: parseInt(limit), skip: parseInt(skip) });
  } catch (error) {
    console.error('Erreur récupération SMS:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer les SMS par numéro de téléphone
router.get('/phone/:phoneNumber', authMiddleware, async (req, res) => {
  try {
    const { childId } = req.query;
    const query = { 
      phoneNumber: req.params.phoneNumber,
      child: childId 
    };

    const smsList = await SMS.find(query)
      .sort({ date: -1 })
      .limit(100);

    res.json({ sms: smsList, count: smsList.length });
  } catch (error) {
    console.error('Erreur récupération SMS par numéro:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Marquer un SMS comme vu
router.put('/:smsId/view', authMiddleware, async (req, res) => {
  try {
    const sms = await SMS.findById(req.params.smsId);
    if (!sms) {
      return res.status(404).json({ error: 'SMS non trouvé' });
    }

    sms.parentNotified = true;
    await sms.save();

    res.json({ message: 'SMS marqué comme vu' });
  } catch (error) {
    console.error('Erreur marquage SMS:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Statistiques SMS
router.get('/stats/overview', authMiddleware, async (req, res) => {
  try {
    const { childId } = req.query;
    const query = { child: childId };

    const total = await SMS.countDocuments(query);
    const flagged = await SMS.countDocuments({ ...query, flagged: true });
    const dangerous = await SMS.countDocuments({ ...query, 'analysis.riskLevel': 'dangerous' });
    
    const byType = await SMS.aggregate([
      { $match: query },
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    const topContacts = await SMS.aggregate([
      { $match: query },
      { $group: { _id: '$phoneNumber', name: { $first: '$contactName' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      statistics: {
        total,
        flagged,
        dangerous,
        byType: byType.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {}),
        topContacts
      }
    });
  } catch (error) {
    console.error('Erreur statistiques SMS:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
