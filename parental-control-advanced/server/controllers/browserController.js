const Device = require('../models/Device');
const BrowserHistory = require('../models/BrowserHistory');
const Alert = require('../models/Alert');

// @desc    Synchroniser l'historique de navigation
// @route   POST /api/browser/sync
// @access  Private (Device)
exports.syncBrowserHistory = async (req, res) => {
  try {
    const { deviceId, history } = req.body;
    
    if (!deviceId || !history || !Array.isArray(history)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Device ID et historique requis' 
      });
    }
    
    const device = await Device.findById(deviceId);
    if (!device) {
      return res.status(404).json({ 
        success: false, 
        message: 'Appareil non trouvé' 
      });
    }
    
    const savedEntries = [];
    const alerts = [];
    
    for (const entry of history) {
      const browserEntry = new BrowserHistory({
        deviceId,
        ...entry,
      });
      
      // Analyser le contenu
      browserEntry.analyzeContent();
      
      // Vérifier si le contenu est dangereux
      if (!browserEntry.contentAnalysis.isSafe) {
        alerts.push({
          child: device.child,
          device: deviceId,
          type: 'risky_browsing',
          severity: browserEntry.contentAnalysis.riskScore >= 40 ? 'high' : 'medium',
          title: `Navigation risquée détectée`,
          message: `${browserEntry.title || browserEntry.url} - Catégories: ${browserEntry.contentAnalysis.categories.join(', ')}`,
          metadata: {
            url: browserEntry.url,
            categories: browserEntry.contentAnalysis.categories,
            riskScore: browserEntry.contentAnalysis.riskScore,
            flaggedTerms: browserEntry.contentAnalysis.flaggedTerms,
          },
        });
      }
      
      await browserEntry.save();
      savedEntries.push(browserEntry);
    }
    
    // Créer les alertes
    if (alerts.length > 0) {
      await Alert.insertMany(alerts);
    }
    
    res.json({
      success: true,
      message: 'Historique synchronisé avec succès',
      data: {
        total: savedEntries.length,
        alerts: alerts.length,
      },
    });
  } catch (error) {
    console.error('Erreur syncBrowserHistory:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Obtenir l'historique de navigation
// @route   GET /api/browser/:deviceId
// @access  Private
exports.getBrowserHistory = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { 
      page = 1, 
      limit = 50,
      category,
      isSafe,
      startDate,
      endDate,
    } = req.query;
    
    const query = { deviceId };
    
    if (category) query['contentAnalysis.categories'] = category;
    if (isSafe !== undefined) query['contentAnalysis.isSafe'] = isSafe === 'true';
    if (startDate || endDate) {
      query.visitedAt = {};
      if (startDate) query.visitedAt.$gte = new Date(startDate);
      if (endDate) query.visitedAt.$lte = new Date(endDate);
    }
    
    const history = await BrowserHistory.find(query)
      .sort({ visitedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const count = await BrowserHistory.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        history,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit),
        },
      },
    });
  } catch (error) {
    console.error('Erreur getBrowserHistory:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Obtenir les sites les plus visités
// @route   GET /api/browser/:deviceId/top-sites
// @access  Private
exports.getTopSites = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { limit = 20 } = req.query;
    
    const topSites = await BrowserHistory.getTopVisitedSites(deviceId, parseInt(limit));
    
    res.json({
      success: true,
      data: topSites,
    });
  } catch (error) {
    console.error('Erreur getTopSites:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Obtenir les recherches effectuées
// @route   GET /api/browser/:deviceId/searches
// @access  Private
exports.getSearchQueries = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { limit = 20 } = req.query;
    
    const searches = await BrowserHistory.getSearchQueries(deviceId, parseInt(limit));
    
    res.json({
      success: true,
      data: searches,
    });
  } catch (error) {
    console.error('Erreur getSearchQueries:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Obtenir la navigation risquée
// @route   GET /api/browser/:deviceId/risky
// @access  Private
exports.getRiskyBrowsing = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { hours = 24 } = req.query;
    
    const risky = await BrowserHistory.getRiskyBrowsing(deviceId, parseInt(hours));
    
    res.json({
      success: true,
      data: risky,
    });
  } catch (error) {
    console.error('Erreur getRiskyBrowsing:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Bloquer un site web
// @route   POST /api/browser/block-domain
// @access  Private
exports.blockDomain = async (req, res) => {
  try {
    const { domain, reason, devices } = req.body;
    
    if (!domain || !devices) {
      return res.status(400).json({ 
        success: false, 
        message: 'Domaine et appareils requis' 
      });
    }
    
    // Envoyer la commande aux appareils via WebSocket
    devices.forEach(deviceId => {
      req.io.to(deviceId).emit('remote_action', {
        type: 'block_domain',
        domain,
        reason,
      });
    });
    
    res.json({
      success: true,
      message: `Domaine ${domain} bloqué sur ${devices.length} appareil(s)`,
    });
  } catch (error) {
    console.error('Erreur blockDomain:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};
