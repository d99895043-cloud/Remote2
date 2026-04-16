const Device = require('../models/Device');
const InstalledApp = require('../models/InstalledApp');
const BrowserHistory = require('../models/BrowserHistory');
const Contact = require('../models/Contact');
const ScreenTime = require('../models/ScreenTime');
const Alert = require('../models/Alert');

// @desc    Recevoir la liste des applications installées
// @route   POST /api/apps/sync
// @access  Private (Device)
exports.syncInstalledApps = async (req, res) => {
  try {
    const { deviceId, apps } = req.body;
    
    if (!deviceId || !apps || !Array.isArray(apps)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Device ID et liste des applications requis' 
      });
    }
    
    const device = await Device.findById(deviceId);
    if (!device) {
      return res.status(404).json({ 
        success: false, 
        message: 'Appareil non trouvé' 
      });
    }
    
    const updatedApps = [];
    const newApps = [];
    const removedApps = [];
    
    // Mettre à jour ou créer les applications
    for (const appData of apps) {
      const app = await InstalledApp.findOneAndUpdate(
        { deviceId, packageName: appData.packageName },
        {
          ...appData,
          updatedAt: new Date(),
          uninstalledAt: null,
        },
        { upsert: true, new: true }
      );
      
      // Calculer le score de risque
      app.calculateRiskScore();
      await app.save();
      
      if (app.isNew) {
        newApps.push(app);
        
        // Créer une alerte si l'app est risquée
        if (app.riskAnalysis.isRisky) {
          await Alert.create({
            child: device.child,
            device: deviceId,
            type: 'risky_app_installed',
            severity: 'high',
            title: `Application risquée installée: ${app.appName}`,
            message: `L'application "${app.appName}" présente des risques: ${app.riskAnalysis.riskFactors.join(', ')}`,
            metadata: {
              packageName: app.packageName,
              riskScore: app.riskAnalysis.riskScore,
              riskFactors: app.riskAnalysis.riskFactors,
            },
          });
        }
      } else {
        updatedApps.push(app);
      }
    }
    
    // Marquer les applications désinstallées
    const packageNames = apps.map(a => a.packageName);
    await InstalledApp.updateMany(
      { 
        deviceId, 
        packageName: { $nin: packageNames },
        uninstalledAt: null,
      },
      { $set: { uninstalledAt: new Date() } }
    );
    
    res.json({
      success: true,
      message: 'Applications synchronisées avec succès',
      data: {
        total: apps.length,
        updated: updatedApps.length,
        new: newApps.length,
      },
    });
  } catch (error) {
    console.error('Erreur syncInstalledApps:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Obtenir les applications installées
// @route   GET /api/apps/:deviceId
// @access  Private
exports.getInstalledApps = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { 
      category, 
      isRisky, 
      isBlocked, 
      sortBy = 'appName', 
      order = 'asc',
      page = 1,
      limit = 50,
    } = req.query;
    
    const query = { deviceId, uninstalledAt: null };
    
    if (category) query.category = category;
    if (isRisky !== undefined) query['riskAnalysis.isRisky'] = isRisky === 'true';
    if (isBlocked !== undefined) query['parentalControl.isBlocked'] = isBlocked === 'true';
    
    const sortOptions = {};
    sortOptions[sortBy] = order === 'desc' ? -1 : 1;
    
    const apps = await InstalledApp.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const count = await InstalledApp.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        apps,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit),
        },
      },
    });
  } catch (error) {
    console.error('Erreur getInstalledApps:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Bloquer/débloquer une application
// @route   PUT /api/apps/:appId/block
// @access  Private
exports.blockApp = async (req, res) => {
  try {
    const { appId } = req.params;
    const { block, reason } = req.body;
    
    const app = await InstalledApp.findById(appId);
    if (!app) {
      return res.status(404).json({ 
        success: false, 
        message: 'Application non trouvée' 
      });
    }
    
    app.parentalControl.isBlocked = block !== false;
    app.parentalControl.blockedAt = block !== false ? new Date() : null;
    app.parentalControl.blockReason = reason || null;
    
    await app.save();
    
    // Envoyer la commande à l'appareil via WebSocket
    req.io.to(app.deviceId.toString()).emit('remote_action', {
      type: 'block_app',
      packageName: app.packageName,
      blocked: app.parentalControl.isBlocked,
    });
    
    res.json({
      success: true,
      message: `Application ${app.parentalControl.isBlocked ? 'bloquée' : 'débloquée'}`,
      data: app,
    });
  } catch (error) {
    console.error('Erreur blockApp:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Définir une limite de temps pour une application
// @route   PUT /api/apps/:appId/time-limit
// @access  Private
exports.setAppTimeLimit = async (req, res) => {
  try {
    const { appId } = req.params;
    const { minutes, timeWindows } = req.body;
    
    const app = await InstalledApp.findById(appId);
    if (!app) {
      return res.status(404).json({ 
        success: false, 
        message: 'Application non trouvée' 
      });
    }
    
    app.parentalControl.timeLimitMinutes = minutes || null;
    app.parentalControl.allowedTimeWindows = timeWindows || [];
    
    await app.save();
    
    res.json({
      success: true,
      message: 'Limite de temps définie avec succès',
      data: app.parentalControl,
    });
  } catch (error) {
    console.error('Erreur setAppTimeLimit:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Obtenir les statistiques d'utilisation des applications
// @route   GET /api/apps/:deviceId/stats
// @access  Private
exports.getAppStats = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { days = 7 } = req.query;
    
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    const stats = await InstalledApp.aggregate([
      { 
        $match: { 
          deviceId: require('mongoose').Types.ObjectId(deviceId),
          uninstalledAt: null,
        },
      },
      {
        $project: {
          packageName: 1,
          appName: 1,
          category: 1,
          totalTimeMs: '$usageStats.totalTimeMs',
          lastUsed: '$usageStats.lastUsed',
          launchCount: '$usageStats.launchCount',
          riskScore: '$riskAnalysis.riskScore',
          isBlocked: '$parentalControl.isBlocked',
        },
      },
      { $sort: { totalTimeMs: -1 } },
      { $limit: 20 },
    ]);
    
    // Calculer les totaux par catégorie
    const categoryStats = await InstalledApp.aggregate([
      { 
        $match: { 
          deviceId: require('mongoose').Types.ObjectId(deviceId),
          uninstalledAt: null,
        },
      },
      {
        $group: {
          _id: '$category',
          totalApps: { $sum: 1 },
          totalTimeMs: { $sum: '$usageStats.totalTimeMs' },
          avgRiskScore: { $avg: '$riskAnalysis.riskScore' },
        },
      },
      { $sort: { totalTimeMs: -1 } },
    ]);
    
    res.json({
      success: true,
      data: {
        topApps: stats,
        byCategory: categoryStats,
        period: `${days} jours`,
      },
    });
  } catch (error) {
    console.error('Erreur getAppStats:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Analyser les risques d'une application
// @route   POST /api/apps/:appId/analyze
// @access  Private
exports.analyzeAppRisk = async (req, res) => {
  try {
    const { appId } = req.params;
    
    const app = await InstalledApp.findById(appId);
    if (!app) {
      return res.status(404).json({ 
        success: false, 
        message: 'Application non trouvée' 
      });
    }
    
    const riskAnalysis = app.calculateRiskScore();
    await app.save();
    
    res.json({
      success: true,
      message: 'Analyse de risque effectuée',
      data: riskAnalysis,
    });
  } catch (error) {
    console.error('Erreur analyzeAppRisk:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};
