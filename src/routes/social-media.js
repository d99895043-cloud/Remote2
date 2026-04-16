/**
 * Route Réseaux Sociaux - Surveillance complète WhatsApp, Facebook, Instagram, etc.
 */
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const SocialMedia = require('../models/SocialMedia');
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

// Recevoir un message de réseau social en temps réel
router.post('/receive', authMiddleware, async (req, res) => {
  try {
    const {
      deviceId,
      platform,
      messageType,
      direction,
      conversationId,
      participant,
      content,
      timestamp,
      read,
      deleted,
      edited,
      originalContent
    } = req.body;

    const device = await Device.findOne({ deviceId });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    // Analyse avancée du contenu
    const Sentiment = require('sentiment');
    const sentiment = new Sentiment();
    
    let analysis = {
      sentimentScore: 0,
      riskLevel: 'safe',
      keywords: [],
      cyberbullyingScore: 0,
      depressionIndicators: [],
      sexualContent: false,
      violenceContent: false,
      drugRelated: false,
      selfHarm: false,
      grooming: false,
      predatorialBehavior: false,
      inappropriateForAge: false
    };

    if (content.text) {
      const sentimentResult = sentiment.analyze(content.text);
      analysis.sentimentScore = sentimentResult.score;

      // Détection de mots-clés dangereux
      const sexualKeywords = ['sexe', 'nud', 'porn', 'sexy', 'cul', 'bite', 'chatte'];
      const violenceKeywords = ['tuer', 'frapper', 'battre', 'arme', 'sang', 'mort'];
      const drugKeywords = ['drogue', 'cocaïne', 'héroïne', 'pilule', ' MDMA', 'cannabis'];
      const selfHarmKeywords = ['suicide', 'couper', 'brûler', 'mourir', 'en finir'];
      const groomingKeywords = ['secret', 'rencontre', 'cadeau', 'photo', 'âge', 'mensonge'];

      analysis.keywords = [
        ...sexualKeywords.filter(k => content.text.toLowerCase().includes(k)),
        ...violenceKeywords.filter(k => content.text.toLowerCase().includes(k)),
        ...drugKeywords.filter(k => content.text.toLowerCase().includes(k)),
        ...selfHarmKeywords.filter(k => content.text.toLowerCase().includes(k)),
        ...groomingKeywords.filter(k => content.text.toLowerCase().includes(k))
      ];

      analysis.sexualContent = sexualKeywords.some(k => content.text.toLowerCase().includes(k));
      analysis.violenceContent = violenceKeywords.some(k => content.text.toLowerCase().includes(k));
      analysis.drugRelated = drugKeywords.some(k => content.text.toLowerCase().includes(k));
      analysis.selfHarm = selfHarmKeywords.some(k => content.text.toLowerCase().includes(k));
      analysis.grooming = groomingKeywords.some(k => content.text.toLowerCase().includes(k));

      // Calcul du score de cyberharcèlement
      const bullyingWords = ['idiot', 'nul', 'moche', 'détestable', 'laideron', 'gross'];
      analysis.cyberbullyingScore = bullyingWords.filter(w => 
        content.text.toLowerCase().includes(w)
      ).length / bullyingWords.length;

      // Détection signes de dépression
      const depressionWords = ['triste', 'déprimé', 'seul', 'inutile', 'désespéré', 'fatigué', 'pleure'];
      analysis.depressionIndicators = depressionWords.filter(w => 
        content.text.toLowerCase().includes(w)
      );

      // Détermination du niveau de risque
      const riskFactors = [
        analysis.sexualContent,
        analysis.violenceContent,
        analysis.drugRelated,
        analysis.selfHarm,
        analysis.grooming,
        analysis.cyberbullyingScore > 0.5,
        analysis.depressionIndicators.length > 2
      ].filter(Boolean).length;

      if (riskFactors >= 3 || analysis.selfHarm || analysis.grooming) {
        analysis.riskLevel = 'dangerous';
      } else if (riskFactors >= 1) {
        analysis.riskLevel = 'suspicious';
      }
    }

    // Créer l'entrée
    const message = new SocialMedia({
      device: device._id,
      child: device.child,
      platform,
      messageType,
      direction,
      conversationId,
      participant,
      content,
      timestamp: new Date(timestamp),
      read,
      deleted,
      edited,
      originalContent,
      analysis,
      flagged: analysis.riskLevel !== 'safe'
    });

    await message.save();

    // Créer une alerte si nécessaire
    if (message.flagged && analysis.riskLevel !== 'safe') {
      let alertType = 'inappropriate_content';
      let severity = 'medium';

      if (analysis.selfHarm) {
        alertType = 'self_harm';
        severity = 'critical';
      } else if (analysis.grooming || analysis.predatorialBehavior) {
        alertType = 'predator_detected';
        severity = 'critical';
      } else if (analysis.cyberbullyingScore > 0.5) {
        alertType = 'cyberbullying';
        severity = 'high';
      } else if (analysis.depressionIndicators.length > 2) {
        alertType = 'depression';
        severity = 'high';
      } else if (analysis.riskLevel === 'dangerous') {
        severity = 'high';
      }

      const alert = new Alert({
        device: device._id,
        child: device.child,
        parent: req.userId,
        type: alertType,
        severity,
        title: `Contenu ${alertType.replace('_', ' ')} détecté sur ${platform}`,
        message: `Un message ${direction === 'received' ? 'reçu' : 'envoyé'} par ${participant.name || 'un contact'} contient du contenu préoccupant`,
        description: content.text?.substring(0, 200),
        source: 'social_media',
        evidence: {
          content: content.text,
          mediaUrl: content.mediaUrl,
          messageId: message._id.toString(),
          conversationId
        },
        analysis: {
          confidenceScore: Math.abs(analysis.sentimentScore) / 5,
          keywords: analysis.keywords,
          sentimentScore: analysis.sentimentScore,
          riskFactors: Object.keys(analysis).filter(k => 
            ['sexualContent', 'violenceContent', 'drugRelated', 'selfHarm', 'grooming'].includes(k) && analysis[k]
          )
        }
      });
      await alert.save();

      // Émettre via WebSocket
      if (global.io) {
        global.io.to(`parent:${req.userId}`).emit('alert', {
          type: 'social_media',
          alert: alert,
          timestamp: new Date()
        });
      }
    }

    res.json({ message: 'Message enregistré', message, flagged: message.flagged });
  } catch (error) {
    console.error('Erreur réception message social:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer tous les messages sociaux
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { childId, platform, conversationId, limit = 100, skip = 0, flaggedOnly } = req.query;

    const query = { child: childId };
    
    if (platform) query.platform = platform;
    if (conversationId) query.conversationId = conversationId;
    if (flaggedOnly === 'true') query.flagged = true;

    const messages = await SocialMedia.find(query)
      .populate('device', 'name platform')
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await SocialMedia.countDocuments(query);

    res.json({ messages, total, limit: parseInt(limit), skip: parseInt(skip) });
  } catch (error) {
    console.error('Erreur récupération messages sociaux:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer les conversations par plateforme
router.get('/conversations/:platform', authMiddleware, async (req, res) => {
  try {
    const { childId } = req.query;
    const query = { 
      platform: req.params.platform,
      child: childId 
    };

    const conversations = await SocialMedia.aggregate([
      { $match: query },
      { 
        $group: {
          _id: '$conversationId',
          participant: { $first: '$participant' },
          lastMessage: { $first: '$content' },
          lastTimestamp: { $max: '$timestamp' },
          messageCount: { $sum: 1 },
          unreadCount: { 
            $sum: { $cond: [{ $eq: ['$read', false] }, 1, 0] }
          },
          flagged: { $max: '$flagged' }
        }
      },
      { $sort: { lastTimestamp: -1 } }
    ]);

    res.json({ conversations, count: conversations.length });
  } catch (error) {
    console.error('Erreur récupération conversations:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Statistiques réseaux sociaux
router.get('/stats/overview', authMiddleware, async (req, res) => {
  try {
    const { childId } = req.query;
    const query = { child: childId };

    const total = await SocialMedia.countDocuments(query);
    const flagged = await SocialMedia.countDocuments({ ...query, flagged: true });
    const dangerous = await SocialMedia.countDocuments({ ...query, 'analysis.riskLevel': 'dangerous' });

    const byPlatform = await SocialMedia.aggregate([
      { $match: query },
      { $group: { _id: '$platform', count: { $sum: 1 } } }
    ]);

    const byType = await SocialMedia.aggregate([
      { $match: query },
      { $group: { _id: '$messageType', count: { $sum: 1 } } }
    ]);

    const topContacts = await SocialMedia.aggregate([
      { $match: query },
      { $group: { 
          _id: '$participant.name', 
          count: { $sum: 1 },
          flagged: { $sum: { $cond: ['$flagged', 1, 0] } }
        } 
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    const riskAnalysis = await SocialMedia.aggregate([
      { $match: query },
      { 
        $group: {
          _id: null,
          sexualContent: { $sum: { $cond: ['$analysis.sexualContent', 1, 0] } },
          violenceContent: { $sum: { $cond: ['$analysis.violenceContent', 1, 0] } },
          drugRelated: { $sum: { $cond: ['$analysis.drugRelated', 1, 0] } },
          selfHarm: { $sum: { $cond: ['$analysis.selfHarm', 1, 0] } },
          grooming: { $sum: { $cond: ['$analysis.grooming', 1, 0] } }
        }
      }
    ]);

    res.json({
      statistics: {
        total,
        flagged,
        dangerous,
        byPlatform: byPlatform.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {}),
        byType: byType.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {}),
        topContacts,
        riskAnalysis: riskAnalysis[0] || {}
      }
    });
  } catch (error) {
    console.error('Erreur statistiques réseaux sociaux:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
