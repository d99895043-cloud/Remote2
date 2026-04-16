/**
 * Serveur Principal - Plateforme de Surveillance Parentale Avancée v5.0
 * La solution la plus complète du marché pour Android et iOS
 */

require('dotenv').config();

const express = require('express');
const http = require('http');
const https = require('https');
const fs = require('fs');
const socketIO = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const Redis = require('ioredis');

const config = require('./config');

// Import des routes
const authRoutes = require('./routes/auth');
const deviceRoutes = require('./routes/devices');
const smsRoutes = require('./routes/sms');
const socialMediaRoutes = require('./routes/social-media');
const callRoutes = require('./routes/calls');
const locationRoutes = require('./routes/locations');
const keyloggerRoutes = require('./routes/keylogger');
const alertRoutes = require('./routes/alerts');
const remoteActionRoutes = require('./routes/remote-actions');
const screenshotRoutes = require('./routes/screenshots');
const audioRoutes = require('./routes/audio');
const appRoutes = require('./routes/apps');
const browserRoutes = require('./routes/browser');
const screentimeRoutes = require('./routes/screentime');
const userRoutes = require('./routes/users');
const builderRoutes = require('./routes/builder'); // NOUVEAU: Générateur d'apps auto

// Initialisation Express
const app = express();

// Création du serveur HTTP/HTTPS
let server;
if (config.server.httpsEnabled && config.server.sslKeyPath && config.server.sslCertPath) {
  const options = {
    key: fs.readFileSync(config.server.sslKeyPath),
    cert: fs.readFileSync(config.server.sslCertPath),
  };
  server = https.createServer(options, app);
} else {
  server = http.createServer(app);
}

// Configuration Socket.IO
const io = socketIO(server, {
  cors: config.websocket.cors,
  pingTimeout: config.websocket.pingTimeout,
  pingInterval: config.websocket.pingInterval,
  transports: config.websocket.transports,
  maxHttpBufferSize: 1e8, // 100MB
});

// Connexion Redis
const redis = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
  db: config.redis.db,
  keyPrefix: config.redis.keyPrefix,
  retryStrategy: (times) => Math.min(times * 50, 2000),
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));
app.use(cors(config.cors));
app.use(compression());
app.use(morgan(config.logging.format));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: { error: config.rateLimit.message },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Connexion MongoDB
mongoose.connect(config.mongodb.uri, config.mongodb.options)
  .then(() => console.log('✅ MongoDB connecté'))
  .catch(err => console.error('❌ Erreur MongoDB:', err));

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/sms', smsRoutes);
app.use('/api/social-media', socialMediaRoutes);
app.use('/api/calls', callRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/keylogger', keyloggerRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/remote-actions', remoteActionRoutes);
app.use('/api/screenshots', screenshotRoutes);
app.use('/api/audio', audioRoutes);
app.use('/api/apps', appRoutes);
app.use('/api/browser', browserRoutes);
app.use('/api/screentime', screentimeRoutes);
app.use('/api/users', userRoutes);
app.use('/api/builder', builderRoutes);

// Route de santé
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    connections: io.engine.clientsCount,
  });
});

// Gestion WebSocket temps réel
io.on('connection', (socket) => {
  console.log(`🔌 Client connecté: ${socket.id}`);

  // Rejoindre une room (parent ou device)
  socket.on('join', ({ type, id }) => {
    const roomName = `${type}:${id}`;
    socket.join(roomName);
    console.log(`Client ${socket.id} a rejoint ${roomName}`);
  });

  // Données temps réel des appareils
  socket.on('device-data', async (data) => {
    const { deviceId, childId, type, payload } = data;
    
    // Notifier les parents en temps réel
    io.to(`parent:${childId}`).emit('realtime-update', {
      type,
      deviceId,
      childId,
      timestamp: new Date(),
      data: payload,
    });

    // Stocker dans Redis pour accès rapide
    try {
      await redis.setex(
        `device:${deviceId}:last-seen`,
        300,
        JSON.stringify({ timestamp: Date.now(), status: 'online' })
      );
    } catch (err) {
      console.error('Erreur Redis:', err);
    }
  });

  // Commandes à distance
  socket.on('remote-command', async ({ deviceId, command, params }) => {
    io.to(`device:${deviceId}`).emit('execute-command', {
      command,
      params,
      timestamp: Date.now(),
    });
  });

  // Déconnexion
  socket.on('disconnect', () => {
    console.log(`🔌 Client déconnecté: ${socket.id}`);
  });
});

// Gestion des erreurs
app.use((err, req, res, next) => {
  console.error('Erreur serveur:', err);
  res.status(err.status || 500).json({
    success: false,
    error: {
      message: err.message || 'Erreur interne du serveur',
      code: err.code || 'INTERNAL_ERROR',
    },
  });
});

// Démarrage du serveur
const PORT = config.server.port;
server.listen(PORT, config.server.host, () => {
  console.log('🚀 ============================================');
  console.log('🛡️  PLATEFORME DE SURVEILLANCE PARENTALE v5.0');
  console.log('📱 Android & iOS - Temps Réel');
  console.log('============================================');
  console.log(`✅ Serveur démarré sur le port ${PORT}`);
  console.log(`🌍 Environnement: ${config.server.nodeEnv}`);
  console.log(`🔗 WebSocket: activé`);
  console.log(`📊 Redis: ${config.redis.host}:${config.redis.port}`);
  console.log('============================================');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('📴 Arrêt en cours...');
  server.close(() => {
    mongoose.connection.close();
    redis.quit();
    process.exit(0);
  });
});

module.exports = { app, server, io, redis };
