const { Device, Activity, Alert } = require('../models');

class SocketService {
  constructor(io) {
    this.io = io;
    this.connectedDevices = new Map();
    this.deviceLocations = new Map(); // Pour suivre les positions précédentes
    this.setupSocketHandlers();
  }

  setupSocketHandlers() {
    this.io.on('connection', (socket) => {
      console.log('Client connecté:', socket.id);

      socket.on('device:register', async (data) => {
        try {
          const { deviceId, token } = data;
          
          const device = await Device.findOne({ deviceId });
          if (device) {
            device.isOnline = true;
            device.lastSeen = new Date();
            await device.save();
            
            this.connectedDevices.set(deviceId, socket.id);
            socket.join(`device:${deviceId}`);
            socket.join(`user:${device.owner}`);
            
            socket.emit('device:registered', { success: true, deviceId });
            
            this.io.to(`user:${device.owner}`).emit('device:online', {
              deviceId,
              name: device.name,
              platform: device.platform
            });
            
            console.log(`Appareil ${deviceId} en ligne`);
          }
        } catch (error) {
          console.error('Erreur registration device:', error);
          socket.emit('device:registered', { success: false, error: error.message });
        }
      });

      socket.on('device:location', async (data) => {
        try {
          const { deviceId, latitude, longitude, accuracy, speed, heading } = data;
          
          const device = await Device.findOne({ deviceId });
          if (device) {
            device.location = { latitude, longitude, accuracy, timestamp: new Date() };
            device.isOnline = true;
            device.lastSeen = new Date();
            await device.save();
            
            // Vérifier le géofencing et les alertes
            const alertService = this.io.sockets.server.app?.get('alertService');
            if (alertService) {
              await alertService.checkGeofence(deviceId, latitude, longitude);
              if (speed) {
                await alertService.checkSpeed(deviceId, speed);
              }
            }
            
            this.io.to(`user:${device.owner}`).emit('location:update', {
              deviceId,
              location: device.location,
              speed,
              heading
            });
            
            await Activity.create({
              device: device._id,
              user: device.owner,
              type: 'location_update',
              data: { latitude, longitude, accuracy, speed, heading }
            });
          }
        } catch (error) {
          console.error('Erreur location update:', error);
        }
      });

      socket.on('device:activity', async (data) => {
        try {
          const { deviceId, type, appData } = data;
          
          const device = await Device.findOne({ deviceId });
          if (device) {
            device.isOnline = true;
            device.lastSeen = new Date();
            await device.save();
            
            // Détection de contenu inapproprié
            const alertService = this.io.sockets.server.app?.get('alertService');
            if (alertService && type === 'website_visit' && appData.url) {
              await alertService.detectInappropriateContent(deviceId, appData.url, 'web');
            }
            
            // Détection de cyberharcèlement
            if (alertService && type === 'message_sent' && appData.text) {
              await alertService.detectCyberbullying(deviceId, appData.text);
            }
            
            this.io.to(`user:${device.owner}`).emit('activity:new', {
              deviceId,
              type,
              data: appData,
              timestamp: new Date()
            });
            
            await Activity.create({
              device: device._id,
              user: device.owner,
              type,
              data: appData
            });
          }
        } catch (error) {
          console.error('Erreur activity log:', error);
        }
      });

      socket.on('device:screentime', async (data) => {
        try {
          const { deviceId, totalMinutes, apps, dailyLimit } = data;
          
          const device = await Device.findOne({ deviceId });
          if (device) {
            device.screenTimeToday = totalMinutes;
            device.isOnline = true;
            device.lastSeen = new Date();
            await device.save();
            
            // Vérifier les alertes de temps d'écran
            const alertService = this.io.sockets.server.app?.get('alertService');
            if (alertService && dailyLimit) {
              await alertService.checkScreenTime(deviceId, totalMinutes, dailyLimit);
            }
            
            this.io.to(`user:${device.owner}`).emit('screentime:update', {
              deviceId,
              totalMinutes,
              apps,
              timestamp: new Date()
            });
          }
        } catch (error) {
          console.error('Erreur screentime update:', error);
        }
      });

      socket.on('device:status', async (data) => {
        try {
          const { deviceId, batteryLevel, isCharging, networkType, signalStrength } = data;
          
          const device = await Device.findOne({ deviceId });
          if (device) {
            device.batteryLevel = batteryLevel;
            device.isCharging = isCharging;
            device.isOnline = true;
            device.lastSeen = new Date();
            await device.save();
            
            this.io.to(`user:${device.owner}`).emit('device:status', {
              deviceId,
              batteryLevel,
              isCharging,
              networkType,
              signalStrength
            });
          }
        } catch (error) {
          console.error('Erreur status update:', error);
        }
      });

      socket.on('device:panic', async (data) => {
        try {
          const { deviceId, reason } = data;
          
          const device = await Device.findOne({ deviceId });
          if (device) {
            const alertService = this.io.sockets.server.app?.get('alertService');
            if (alertService) {
              await alertService.createAlert({
                device: device._id,
                user: device.owner,
                type: 'panic_button',
                severity: 'critical',
                title: '🚨 BOUTON PANIQUE ACTIVÉ',
                description: reason || 'L\'enfant a activé le bouton d\'urgence',
                data: { location: device.location },
                aiConfidence: 1.0
              });
            }
            
            this.io.to(`user:${device.owner}`).emit('panic:activated', {
              deviceId,
              reason,
              location: device.location,
              timestamp: new Date()
            });
          }
        } catch (error) {
          console.error('Erreur panic button:', error);
        }
      });

      socket.on('parent:block_device', async (data) => {
        try {
          const { deviceId, block } = data;
          
          const device = await Device.findOne({ deviceId });
          if (device) {
            device.isBlocked = block;
            await device.save();
            
            socket.to(`device:${deviceId}`).emit('device:blocked', {
              isBlocked: block,
              timestamp: new Date()
            });
            
            await Activity.create({
              device: device._id,
              user: device.owner,
              type: 'block_event',
              data: { isBlocked: block }
            });
            
            socket.emit('device:blocked', { success: true, deviceId, isBlocked: block });
          }
        } catch (error) {
          console.error('Erreur block device:', error);
          socket.emit('device:blocked', { success: false, error: error.message });
        }
      });

      socket.on('disconnect', async () => {
        console.log('Client déconnecté:', socket.id);
        
        for (const [deviceId, socketId] of this.connectedDevices.entries()) {
          if (socketId === socket.id) {
            const device = await Device.findOne({ deviceId });
            if (device) {
              device.isOnline = false;
              device.lastSeen = new Date();
              await device.save();
              
              this.io.to(`user:${device.owner}`).emit('device:offline', { deviceId });
            }
            this.connectedDevices.delete(deviceId);
            break;
          }
        }
      });
    });
  }

  getConnectedDevices() {
    return Array.from(this.connectedDevices.keys());
  }
}

module.exports = SocketService;
