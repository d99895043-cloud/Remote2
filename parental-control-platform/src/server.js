require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/database');
const SocketService = require('./services/socketService');
const AlertService = require('./services/alertService');

const authRoutes = require('./routes/auth');
const deviceRoutes = require('./routes/device');
const activityRoutes = require('./routes/activity');
const alertRoutes = require('./routes/alert');
const geofenceRoutes = require('./routes/geofence');
const policyRoutes = require('./routes/policy');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  maxHttpBufferSize: 1e8
});

connectDB();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200
});
app.use('/api/', limiter);

app.use('/api/auth', authRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/geofences', geofenceRoutes);
app.use('/api/policies', policyRoutes);

app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date(),
    version: '3.0.0-advanced',
    features: ['realtime_monitoring', 'ai_analysis', 'geofencing', 'cyberbullying_detection', 'behavior_analysis']
  });
});

// Initialisation des services
const socketService = new SocketService(io);
const alertService = new AlertService(io);

// Rendre le service d'alerte accessible globalement
app.set('alertService', alertService);

server.listen(process.env.PORT || 3000, () => {
  console.log(`🚀 Serveur de surveillance parentale avancé démarré sur le port ${process.env.PORT || 3000}`);
  console.log(`📡 WebSocket prêt pour les connexions temps réel`);
  console.log(`🤖 IA et détection d'anomalies activées`);
  console.log(`🌍 Géofencing et suivi GPS en temps réel`);
});

module.exports = { app, io, server, alertService };
