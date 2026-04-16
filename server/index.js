/**
 * Serveur Principal - Plateforme de Surveillance Parentale Avancée
 */
require('dotenv').config();
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const { Server } = require('socket.io');
const winston = require('winston');
const path = require('path');

// Import des routes
const authRoutes = require('../src/routes/auth');
const userRoutes = require('../src/routes/users');
const childRoutes = require('../src/routes/children');
const deviceRoutes = require('../src/routes/devices');
const smsRoutes = require('../src/routes/sms');
const callRoutes = require('../src/routes/calls');
const socialMediaRoutes = require('../src/routes/social-media');
const locationRoutes = require('../src/routes/locations');
const keyloggerRoutes = require('../src/routes/keylogger');
const screenshotRoutes = require('../src/routes/screenshots');
const browsingRoutes = require('../src/routes/browsing');
const audioRoutes = require('../src/routes/audio');
const alertRoutes = require('../src/routes/alerts');
const remoteActionRoutes = require('../src/routes/remote-actions');

// Configuration du logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

const app = express();
const server = http.createServer(app);

// Configuration Socket.IO pour le temps réel
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST']
  },
  pingTimeout: 60000,
  pingInterval: 25000
});

// Middleware de sécurité
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Connexion MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => logger.info('Connecté à MongoDB'))
.catch(err => logger.error('Erreur de connexion MongoDB:', err));

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/children', childRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/sms', smsRoutes);
app.use('/api/calls', callRoutes);
app.use('/api/social-media', socialMediaRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/keylogger', keyloggerRoutes);
app.use('/api/screenshots', screenshotRoutes);
app.use('/api/browsing', browsingRoutes);
app.use('/api/audio', audioRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/remote-actions', remoteActionRoutes);

// Route de santé
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    version: '4.0.0',
    features: [
      'SMS Monitoring',
      'Call Recording',
      'Social Media Surveillance',
      'Real-time GPS Tracking',
      'Keylogger',
      'Screenshots',
      'Browsing History',
      'Ambient Audio',
      'Remote Control',
      'AI Threat Detection'
    ]
  });
});

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Gestion des erreurs globales
app.use((err, req, res, next) => {
  logger.error('Erreur serveur:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal server error',
      status: err.status || 500
    }
  });
});

// Gestion des connexions Socket.IO
io.on('connection', (socket) => {
  logger.info(`Client connecté: ${socket.id}`);

  // Rejoindre une room parent
  socket.on('join-parent', (parentId) => {
    socket.join(`parent:${parentId}`);
    logger.info(`Parent ${parentId} connecté au socket`);
  });

  // Rejoindre une room appareil
  socket.on('join-device', (deviceId) => {
    socket.join(`device:${deviceId}`);
    logger.info(`Appareil ${deviceId} connecté au socket`);
  });

  // Données en temps réel depuis l'appareil
  socket.on('device-data', (data) => {
    const { deviceId, type, payload } = data;
    
    // Transmettre aux parents concernés
    io.to(`parent:${payload.parentId}`).emit('realtime-update', {
      deviceId,
      type,
      data: payload,
      timestamp: new Date()
    });

    logger.debug(`Données reçues de ${deviceId}: ${type}`);
  });

  // Commande à distance
  socket.on('remote-command', async (data) => {
    const { deviceId, command, params } = data;
    
    // Émettre la commande à l'appareil
    io.to(`device:${deviceId}`).emit('execute-command', {
      command,
      params,
      timestamp: new Date()
    });

    logger.info(`Commande ${command} envoyée à ${deviceId}`);
  });

  // Déconnexion
  socket.on('disconnect', () => {
    logger.info(`Client déconnecté: ${socket.id}`);
  });
});

// Démarrage du serveur
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  logger.info(`Serveur démarré sur le port ${PORT}`);
  logger.info(`Mode: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = { app, io, logger };
