const Device = require('../models/Device');
const ScreenTime = require('../models/ScreenTime');
const Alert = require('../models/Alert');

// @desc    Synchroniser les données de temps d'écran
// @route   POST /api/screentime/sync
// @access  Private (Device)
exports.syncScreenTime = async (req, res) => {
  try {
    const { deviceId, data } = req.body;
    
    if (!deviceId || !data) {
      return res.status(400).json({ 
        success: false, 
        message: 'Device ID et données requis' 
      });
    }
    
    const device = await Device.findById(deviceId);
    if (!device) {
      return res.status(404).json({ 
        success: false, 
        message: 'Appareil non trouvé' 
      });
    }
    
    // Obtenir ou créer le rapport du jour
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let screenTimeRecord = await ScreenTime.findOne({
      deviceId,
      date: { $gte: today },
    });
    
    if (!screenTimeRecord) {
      screenTimeRecord = new ScreenTime({ deviceId, date: today });
    }
    
    // Mettre à jour avec les nouvelles données
    if (data.sessions) {
      for (const session of data.sessions) {
        screenTimeRecord.addSession(
          new Date(session.startTime),
          new Date(session.endTime),
          session.appsUsed,
          session.unlocks
        );
      }
    }
    
    if (data.appUsage) {
      for (const usage of data.appUsage) {
        screenTimeRecord.addAppUsage(
          usage.packageName,
          usage.appName,
          usage.category,
          usage.timeMs,
          usage.isForeground
        );
      }
    }
    
    if (data.totalScreenTime !== undefined) {
      screenTimeRecord.totalScreenTime = data.totalScreenTime;
    }
    
    if (data.unlocks !== undefined) {
      screenTimeRecord.unlocks = data.unlocks;
    }
    
    if (data.pickUps !== undefined) {
      screenTimeRecord.pickUps = data.pickUps;
    }
    
    // Vérifier les dépassements
    const overages = screenTimeRecord.checkOverages();
    
    // Créer des alertes si nécessaire
    const alerts = [];
    
    if (overages.totalOverageMinutes > 0) {
      alerts.push({
        child: device.child,
        device: deviceId,
        type: 'screentime_limit_exceeded',
        severity: 'high',
        title: 'Limite de temps d\'écran dépassée',
        message: `${overages.totalOverageMinutes} minutes de dépassement aujourd'hui`,
        metadata: { overageMinutes: overages.totalOverageMinutes },
      });
    }
    
    if (overages.bedtimeViolations > 0) {
      alerts.push({
        child: device.child,
        device: deviceId,
        type: 'bedtime_violation',
        severity: 'medium',
        title: 'Utilisation pendant l\'heure du coucher',
        message: `${overages.bedtimeViolations} violation(s) détectée(s)`,
        metadata: { violations: overages.bedtimeViolations },
      });
    }
    
    // Vérifier les dépassements par application
    for (const appOverage of overages.appOverages) {
      alerts.push({
        child: device.child,
        device: deviceId,
        type: 'app_limit_exceeded',
        severity: 'medium',
        title: `Limite d'application dépassée`,
        message: `${appOverage.overageMinutes} minutes de dépassement pour ${appOverage.packageName}`,
        metadata: appOverage,
      });
    }
    
    if (alerts.length > 0) {
      await Alert.insertMany(alerts);
    }
    
    await screenTimeRecord.save();
    
    res.json({
      success: true,
      message: 'Temps d\'écran synchronisé avec succès',
      data: {
        totalScreenTime: screenTimeRecord.totalScreenTime,
        overages,
        alertsGenerated: alerts.length,
      },
    });
  } catch (error) {
    console.error('Erreur syncScreenTime:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Obtenir le temps d'écran
// @route   GET /api/screentime/:deviceId
// @access  Private
exports.getScreenTime = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { days = 7, startDate, endDate } = req.query;
    
    let query = { deviceId };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    } else {
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      query.date = { $gte: since };
    }
    
    const records = await ScreenTime.find(query).sort({ date: -1 }).limit(days);
    
    // Calculer les totaux
    const totals = records.reduce((acc, record) => ({
      totalTime: acc.totalTime + record.totalScreenTime,
      totalUnlocks: acc.totalUnlocks + record.unlocks,
      totalNotifications: acc.totalNotifications + record.notificationsReceived,
      avgDaily: 0,
    }), { totalTime: 0, totalUnlocks: 0, totalNotifications: 0, avgDaily: 0 });
    
    totals.avgDaily = records.length > 0 ? totals.totalTime / records.length : 0;
    
    res.json({
      success: true,
      data: {
        records,
        totals,
        period: `${days} jours`,
      },
    });
  } catch (error) {
    console.error('Erreur getScreenTime:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Définir les limites de temps d'écran
// @route   PUT /api/screentime/:deviceId/limits
// @access  Private
exports.setScreenTimeLimits = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { 
      dailyLimitMinutes, 
      appLimits, 
      bedtimeStart, 
      bedtimeEnd 
    } = req.body;
    
    const device = await Device.findById(deviceId);
    if (!device) {
      return res.status(404).json({ 
        success: false, 
        message: 'Appareil non trouvé' 
      });
    }
    
    // Obtenir ou créer le rapport du jour
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let screenTimeRecord = await ScreenTime.findOne({
      deviceId,
      date: { $gte: today },
    });
    
    if (!screenTimeRecord) {
      screenTimeRecord = new ScreenTime({ deviceId, date: today });
    }
    
    // Mettre à jour les limites
    screenTimeRecord.limits = {
      dailyLimitMinutes: dailyLimitMinutes || null,
      appLimits: appLimits || [],
      bedtimeStart: bedtimeStart || null,
      bedtimeEnd: bedtimeEnd || null,
    };
    
    await screenTimeRecord.save();
    
    // Envoyer la mise à jour à l'appareil via WebSocket
    req.io.to(deviceId.toString()).emit('remote_action', {
      type: 'update_screentime_limits',
      limits: screenTimeRecord.limits,
    });
    
    res.json({
      success: true,
      message: 'Limites de temps d\'écran définies avec succès',
      data: screenTimeRecord.limits,
    });
  } catch (error) {
    console.error('Erreur setScreenTimeLimits:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Obtenir le rapport hebdomadaire
// @route   GET /api/screentime/:deviceId/weekly
// @access  Private
exports.getWeeklyReport = async (req, res) => {
  try {
    const { deviceId } = req.params;
    
    // Obtenir le début de la semaine (lundi)
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const monday = new Date(now.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    
    const report = await ScreenTime.getWeeklyReport(deviceId, monday);
    
    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error('Erreur getWeeklyReport:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// @desc    Obtenir les tendances mensuelles
// @route   GET /api/screentime/:deviceId/trends
// @access  Private
exports.getMonthlyTrends = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { months = 3 } = req.query;
    
    const trends = await ScreenTime.getMonthlyTrends(deviceId, parseInt(months));
    
    res.json({
      success: true,
      data: trends,
    });
  } catch (error) {
    console.error('Erreur getMonthlyTrends:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};
