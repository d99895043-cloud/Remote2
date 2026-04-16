const { Alert, Geofence, AIAnalysis, Device } = require('../models');

class AlertService {
  constructor(io) {
    this.io = io;
    this.alertThresholds = {
      screenTime: { warning: 80, critical: 95 },
      battery: { critical: 15 },
      speed: { warning: 50, critical: 80 },
      nightActivity: { start: 23, end: 6 }
    };
  }

  async createAlert(data) {
    try {
      const alert = new Alert(data);
      await alert.save();

      // Notification temps réel aux parents
      if (this.io) {
        this.io.to(`user:${data.user.toString()}`).emit('alert:new', {
          alertId: alert._id,
          type: alert.type,
          severity: alert.severity,
          title: alert.title,
          description: alert.description,
          timestamp: alert.timestamp
        });
      }

      return alert;
    } catch (error) {
      console.error('Erreur création alerte:', error);
      throw error;
    }
  }

  async checkScreenTime(deviceId, currentMinutes, dailyLimit) {
    try {
      const device = await Device.findOne({ deviceId });
      if (!device) return;

      const percentage = (currentMinutes / dailyLimit) * 100;
      
      if (percentage >= this.alertThresholds.screenTime.critical) {
        await this.createAlert({
          device: device._id,
          user: device.owner,
          type: 'excessive_screen_time',
          severity: 'high',
          title: 'Temps d\'écran critique',
          description: `L'enfant a atteint ${Math.round(percentage)}% de sa limite quotidienne (${currentMinutes}/${dailyLimit} min)`,
          data: {
            screenTime: {
              currentMinutes,
              dailyLimit,
              percentage
            }
          },
          aiConfidence: 1.0
        });
      } else if (percentage >= this.alertThresholds.screenTime.warning) {
        await this.createAlert({
          device: device._id,
          user: device.owner,
          type: 'excessive_screen_time',
          severity: 'medium',
          title: 'Temps d\'écran élevé',
          description: `Attention: ${Math.round(percentage)}% de la limite quotidienne atteinte`,
          data: { screenTime: { currentMinutes, dailyLimit, percentage } },
          aiConfidence: 1.0
        });
      }
    } catch (error) {
      console.error('Erreur check screen time:', error);
    }
  }

  async checkGeofence(deviceId, latitude, longitude) {
    try {
      const device = await Device.findOne({ deviceId });
      if (!device) return;

      const geofences = await Geofence.find({ 
        device: device._id, 
        isActive: true 
      });

      for (const geofence of geofences) {
        const isInside = geofence.containsPoint(latitude, longitude);
        
        // Vérifier si on vient de sortir de la zone
        if (!isInside && geofence.alertOnExit) {
          await this.createAlert({
            device: device._id,
            user: device.owner,
            type: 'geofence_breach',
            severity: 'high',
            title: `Sortie de zone: ${geofence.name}`,
            description: `L'appareil a quitté la zone sécurisée "${geofence.name}"`,
            data: {
              location: {
                latitude,
                longitude,
                radius: geofence.radius,
                zoneName: geofence.name
              }
            },
            aiConfidence: 1.0
          });
        }
        
        // Vérifier si on vient d'entrer dans la zone
        if (isInside && geofence.alertOnEntry) {
          await this.createAlert({
            device: device._id,
            user: device.owner,
            type: 'restricted_zone_entry',
            severity: 'medium',
            title: `Entrée dans zone: ${geofence.name}`,
            description: `L'appareil est entré dans la zone "${geofence.name}"`,
            data: {
              location: { latitude, longitude, zoneName: geofence.name }
            },
            aiConfidence: 1.0
          });
        }
      }
    } catch (error) {
      console.error('Erreur check geofence:', error);
    }
  }

  async checkNightActivity(deviceId, timestamp) {
    try {
      const device = await Device.findOne({ deviceId });
      if (!device) return;

      const hour = new Date(timestamp).getHours();
      const { start, end } = this.alertThresholds.nightActivity;
      
      const isNightTime = hour >= start || hour < end;
      
      if (isNightTime) {
        await this.createAlert({
          device: device._id,
          user: device.owner,
          type: 'night_activity',
          severity: 'medium',
          title: 'Activité nocturne détectée',
          description: `L'appareil est utilisé en dehors des heures normales (${hour}h)`,
          data: { hour, isNightTime },
          aiConfidence: 0.9
        });
      }
    } catch (error) {
      console.error('Erreur check night activity:', error);
    }
  }

  async detectCyberbullying(deviceId, textContent) {
    try {
      const device = await Device.findOne({ deviceId });
      if (!device) return;

      // Mots-clés indicateurs de cyberharcèlement
      const bullyingKeywords = [
        /menace/i, /frappe/i, /bats-toi/i, /rendez-vous.*bagarre/i,
        /tu.*mort/i, /je.*tuer/i, /suicide/i, /déprime/i,
        /personne.*aime/i, /nul/i, /moche/i, /inutile/i
      ];

      const detectedKeywords = bullyingKeywords.filter(regex => regex.test(textContent));
      
      if (detectedKeywords.length > 0) {
        await this.createAlert({
          device: device._id,
          user: device.owner,
          type: 'cyberbullying_detected',
          severity: 'critical',
          title: '⚠️ Cyberharcèlement détecté',
          description: 'Des mots-clés inquiétants ont été identifiés dans les messages',
          data: {
            content: {
              text: textContent.substring(0, 200) + '...',
              confidence: Math.min(1, detectedKeywords.length / 3)
            }
          },
          aiConfidence: Math.min(1, detectedKeywords.length / 5)
        });
      }
    } catch (error) {
      console.error('Erreur detect cyberbullying:', error);
    }
  }

  async detectInappropriateContent(deviceId, url, contentType) {
    try {
      const device = await Device.findOne({ deviceId });
      if (!device) return;

      const inappropriatePatterns = [
        /porn/i, /xxx/i, /sex/i, /adult/i,
        /casino/i, /bet/i, /gambling/i,
        /violence/i, /gore/i, /weapon/i,
        /drug/i, /meth/i, /cocaine/i
      ];

      const isBlocked = inappropriatePatterns.some(pattern => pattern.test(url));
      
      if (isBlocked) {
        await this.createAlert({
          device: device._id,
          user: device.owner,
          type: 'inappropriate_content',
          severity: 'high',
          title: 'Contenu inapproprié tenté',
          description: 'Tentative d\'accès à un site bloqué par les filtres parentaux',
          data: {
            content: { url, type: contentType }
          },
          aiConfidence: 0.95
        });
      }
    } catch (error) {
      console.error('Erreur detect inappropriate content:', error);
    }
  }

  async checkSpeed(deviceId, speedKmh) {
    try {
      const device = await Device.findOne({ deviceId });
      if (!device) return;

      if (speedKmh >= this.alertThresholds.speed.critical) {
        await this.createAlert({
          device: device._id,
          user: device.owner,
          type: 'speed_limit_exceeded',
          severity: 'critical',
          title: '🚨 Vitesse excessive!',
          description: `Vitesse critique détectée: ${speedKmh} km/h`,
          data: {
            speed: {
              kmh: speedKmh,
              limit: this.alertThresholds.speed.critical
            }
          },
          aiConfidence: 1.0
        });
      } else if (speedKmh >= this.alertThresholds.speed.warning) {
        await this.createAlert({
          device: device._id,
          user: device.owner,
          type: 'speed_limit_exceeded',
          severity: 'warning',
          title: 'Vitesse élevée',
          description: `Vitesse: ${speedKmh} km/h (limite: ${this.alertThresholds.speed.warning} km/h)`,
          data: { speed: { kmh: speedKmh, limit: this.alertThresholds.speed.warning } },
          aiConfidence: 1.0
        });
      }
    } catch (error) {
      console.error('Erreur check speed:', error);
    }
  }

  async analyzeBehavior(deviceId, activityData) {
    try {
      const device = await Device.findOne({ deviceId });
      if (!device) return;

      // Analyse comportementale simplifiée
      const anomalies = [];
      
      // Détection de changements brusques de comportement
      if (activityData.appSwitchingFrequency > 50) {
        anomalies.push({
          type: 'rapid_app_switching',
          description: 'Changement très fréquent d\'applications',
          severity: 'warning'
        });
      }

      if (activityData.typingSpeedChange > 30) {
        anomalies.push({
          type: 'typing_pattern_change',
          description: 'Changement significatif du style de frappe',
          severity: 'info'
        });
      }

      if (anomalies.length > 0) {
        await this.createAlert({
          device: device._id,
          user: device.owner,
          type: 'location_anomaly',
          severity: 'low',
          title: 'Anomalie comportementale détectée',
          description: `${anomalies.length} comportement(s) inhabituel(s) identifié(s)`,
          data: { anomalies },
          aiConfidence: 0.7
        });
      }
    } catch (error) {
      console.error('Erreur analyze behavior:', error);
    }
  }

  async getUnreadAlerts(userId) {
    try {
      const alerts = await Alert.find({ 
        user: userId, 
        isRead: false 
      }).sort({ timestamp: -1 }).limit(50);
      
      return alerts;
    } catch (error) {
      console.error('Erreur get unread alerts:', error);
      return [];
    }
  }

  async markAlertAsRead(alertId, userId) {
    try {
      const alert = await Alert.findOne({ _id: alertId, user: userId });
      if (alert) {
        await alert.markAsRead();
        return alert;
      }
      return null;
    } catch (error) {
      console.error('Erreur mark as read:', error);
      return null;
    }
  }

  async resolveAlert(alertId, userId) {
    try {
      const alert = await Alert.findOne({ _id: alertId, user: userId });
      if (alert) {
        await alert.resolve(userId);
        return alert;
      }
      return null;
    } catch (error) {
      console.error('Erreur resolve alert:', error);
      return null;
    }
  }
}

module.exports = AlertService;
