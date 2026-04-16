const mongoose = require('mongoose');

const screenTimeSchema = new mongoose.Schema({
  deviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true,
    index: true,
  },
  
  // Date de la session
  date: {
    type: Date,
    default: Date.now,
    index: true,
  },
  
  // Applications utilisées
  appUsage: [{
    packageName: String,
    appName: String,
    category: {
      type: String,
      enum: ['social', 'messaging', 'game', 'productivity', 'entertainment', 'education', 'shopping', 'other'],
    },
    totalTimeMs: { type: Number, default: 0 },
    launchCount: { type: Number, default: 0 },
    notificationsReceived: { type: Number, default: 0 },
    unlocks: { type: Number, default: 0 }, // Nombre de fois que l'app a été ouverte
    foregroundTime: { type: Number, default: 0 }, // ms
    backgroundTime: { type: Number, default: 0 }, // ms
  }],
  
  // Statistiques globales
  totalScreenTime: {
    type: Number, // ms
    default: 0,
  },
  unlocks: {
    type: Number,
    default: 0,
  },
  notificationsReceived: {
    type: Number,
    default: 0,
  },
  pickUps: {
    type: Number,
    default: 0, // Nombre de fois où l'appareil a été pris en main
  },
  
  // Répartition par heure
  hourlyUsage: [{
    hour: { type: Number, min: 0, max: 23 },
    screenTimeMs: { type: Number, default: 0 },
    unlocks: { type: Number, default: 0 },
    mostUsedApp: String,
  }],
  
  // Sessions d'écran
  sessions: [{
    startTime: Date,
    endTime: Date,
    durationMs: Number,
    appsUsed: [String],
    unlocksDuringSession: Number,
  }],
  
  // Comparaison avec les limites
  limits: {
    dailyLimitMinutes: Number,
    appLimits: [{
      packageName: String,
      limitMinutes: Number,
    }],
    bedtimeStart: String, // Format "HH:mm"
    bedtimeEnd: String,
  },
  
  // Dépassements
  overages: {
    totalOverageMinutes: { type: Number, default: 0 },
    appOverages: [{
      packageName: String,
      overageMinutes: Number,
    }],
    bedtimeViolations: { type: Number, default: 0 },
  },
  
  // Tendances
  trends: {
    averageDailyScreenTime: Number, // ms (sur 7 jours)
    weekOverWeekChange: Number, // pourcentage
    mostUsedCategory: String,
    peakUsageHour: Number,
  },
}, {
  timestamps: true,
});

// Index composites
screenTimeSchema.index({ deviceId: 1, date: -1 });
screenTimeSchema.index({ deviceId: 1, 'appUsage.packageName': 1 });

// Méthode pour ajouter une session
screenTimeSchema.methods.addSession = function(startTime, endTime, appsUsed, unlocks) {
  const durationMs = endTime - startTime;
  
  this.sessions.push({
    startTime,
    endTime,
    durationMs,
    appsUsed,
    unlocksDuringSession: unlocks || 0,
  });
  
  this.totalScreenTime += durationMs;
  this.unlocks += unlocks || 0;
  
  // Mettre à jour l'usage par heure
  const startHour = new Date(startTime).getHours();
  const hourEntry = this.hourlyUsage.find(h => h.hour === startHour);
  
  if (hourEntry) {
    hourEntry.screenTimeMs += durationMs;
    hourEntry.unlocks += unlocks || 0;
  } else {
    this.hourlyUsage.push({
      hour: startHour,
      screenTimeMs: durationMs,
      unlocks: unlocks || 0,
      mostUsedApp: appsUsed[0] || null,
    });
  }
  
  return this;
};

// Méthode pour ajouter l'usage d'une application
screenTimeSchema.methods.addAppUsage = function(packageName, appName, category, timeMs, isForeground = true) {
  let appEntry = this.appUsage.find(a => a.packageName === packageName);
  
  if (!appEntry) {
    appEntry = {
      packageName,
      appName,
      category: category || 'other',
      totalTimeMs: 0,
      launchCount: 0,
      notificationsReceived: 0,
      unlocks: 0,
      foregroundTime: 0,
      backgroundTime: 0,
    };
    this.appUsage.push(appEntry);
  }
  
  appEntry.totalTimeMs += timeMs;
  appEntry.launchCount += 1;
  
  if (isForeground) {
    appEntry.foregroundTime += timeMs;
  } else {
    appEntry.backgroundTime += timeMs;
  }
  
  return this;
};

// Méthode pour vérifier les dépassements
screenTimeSchema.methods.checkOverages = function() {
  const overages = {
    totalOverageMinutes: 0,
    appOverages: [],
    bedtimeViolations: 0,
  };
  
  // Vérifier la limite quotidienne totale
  if (this.limits.dailyLimitMinutes) {
    const totalMinutes = Math.floor(this.totalScreenTime / 60000);
    if (totalMinutes > this.limits.dailyLimitMinutes) {
      overages.totalOverageMinutes = totalMinutes - this.limits.dailyLimitMinutes;
    }
  }
  
  // Vérifier les limites par application
  if (this.limits.appLimits && this.limits.appLimits.length > 0) {
    for (const limit of this.limits.appLimits) {
      const appEntry = this.appUsage.find(a => a.packageName === limit.packageName);
      if (appEntry) {
        const appMinutes = Math.floor(appEntry.totalTimeMs / 60000);
        if (appMinutes > limit.limitMinutes) {
          overages.appOverages.push({
            packageName: limit.packageName,
            overageMinutes: appMinutes - limit.limitMinutes,
          });
        }
      }
    }
  }
  
  // Vérifier les violations du coucher
  if (this.limits.bedtimeStart && this.limits.bedtimeEnd) {
    const bedtimeStartHour = parseInt(this.limits.bedtimeStart.split(':')[0]);
    const bedtimeEndHour = parseInt(this.limits.bedtimeEnd.split(':')[0]);
    
    const nightSessions = this.sessions.filter(s => {
      const hour = new Date(s.startTime).getHours();
      return hour >= bedtimeStartHour || hour < bedtimeEndHour;
    });
    
    overages.bedtimeViolations = nightSessions.length;
  }
  
  this.overages = overages;
  return overages;
};

// Statiques pour les analyses
screenTimeSchema.statics.getWeeklyReport = async function(deviceId, startDate) {
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 7);
  
  const reports = await this.aggregate([
    {
      $match: {
        deviceId: mongoose.Types.ObjectId(deviceId),
        date: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: null,
        totalScreenTime: { $sum: '$totalScreenTime' },
        totalUnlocks: { $sum: '$unlocks' },
        totalNotifications: { $sum: '$notificationsReceived' },
        totalPickUps: { $sum: '$pickUps' },
        days: { $sum: 1 },
        appUsage: { $push: '$appUsage' },
      },
    },
    {
      $project: {
        averageDailyScreenTime: { $divide: ['$totalScreenTime', '$days'] },
        totalScreenTime: 1,
        totalUnlocks: 1,
        totalNotifications: 1,
        totalPickUps: 1,
        days: 1,
        topApps: {
          $slice: [
            {
              $sortArray: {
                input: { $flatten: '$appUsage' },
                sortBy: { totalTimeMs: -1 },
              },
            },
            10,
          ],
        },
      },
    },
  ]);
  
  return reports[0] || null;
};

screenTimeSchema.statics.getMonthlyTrends = async function(deviceId, months = 3) {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months);
  
  return await this.aggregate([
    {
      $match: {
        deviceId: mongoose.Types.ObjectId(deviceId),
        date: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          day: { $dayOfMonth: '$date' },
        },
        screenTime: { $sum: '$totalScreenTime' },
        unlocks: { $sum: '$unlocks' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
  ]);
};

module.exports = mongoose.model('ScreenTime', screenTimeSchema);
