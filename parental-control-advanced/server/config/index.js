/**
 * Configuration principale de l'application
 */
require('dotenv').config();

module.exports = {
  // Serveur
  server: {
    port: process.env.PORT || 3000,
    host: process.env.HOST || '0.0.0.0',
    nodeEnv: process.env.NODE_ENV || 'development',
    httpsEnabled: process.env.HTTPS_ENABLED === 'true',
    sslKeyPath: process.env.SSL_KEY_PATH,
    sslCertPath: process.env.SSL_CERT_PATH,
  },

  // MongoDB
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/parental-control-advanced',
    poolSize: parseInt(process.env.MONGODB_POOL_SIZE) || 50,
    serverSelectionTimeoutMS: parseInt(process.env.MONGODB_SERVER_SELECTION_TIMEOUT) || 5000,
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: parseInt(process.env.MONGODB_POOL_SIZE) || 50,
      serverSelectionTimeoutMS: parseInt(process.env.MONGODB_SERVER_SELECTION_TIMEOUT) || 5000,
      socketTimeoutMS: 45000,
    },
  },

  // Redis
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB) || 0,
    keyPrefix: 'parental-control:',
  },

  // JWT & Authentification
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
    expire: process.env.JWT_EXPIRE || '7d',
    refreshExpire: process.env.JWT_REFRESH_EXPIRE || '30d',
  },

  // bcrypt
  bcrypt: {
    rounds: parseInt(process.env.BCRYPT_ROUNDS) || 12,
  },

  // Chiffrement AES-256
  encryption: {
    key: process.env.ENCRYPTION_KEY,
    iv: process.env.ENCRYPTION_IV,
    algorithm: 'aes-256-cbc',
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: 'Trop de requêtes, veuillez réessayer plus tard.',
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: process.env.CORS_CREDENTIALS === 'true',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Device-ID'],
  },

  // Logs
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    filePath: process.env.LOG_FILE_PATH || './logs/',
    format: 'combined',
    maxFiles: '14d',
    maxSize: '20m',
  },

  // Firebase (Android Push Notifications)
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },

  // APN (iOS Push Notifications)
  apn: {
    teamId: process.env.APN_TEAM_ID,
    keyId: process.env.APN_KEY_ID,
    bundleId: process.env.APN_BUNDLE_ID || 'com.parentalcontrol.agent',
    privateKeyPath: process.env.APN_PRIVATE_KEY_PATH,
    production: process.env.NODE_ENV === 'production',
  },

  // Twilio (SMS Alertes)
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    phoneNumber: process.env.TWILIO_PHONE_NUMBER,
  },

  // Email (SMTP)
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.EMAIL_FROM || 'noreply@parentalcontrol.com',
  },

  // Stockage des fichiers
  storage: {
    type: process.env.STORAGE_TYPE || 'local',
    path: process.env.STORAGE_PATH || './storage/',
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 52428800, // 50MB
    s3: {
      bucket: process.env.AWS_S3_BUCKET,
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1',
    },
  },

  // Intelligence Artificielle
  ai: {
    modelPath: process.env.AI_MODEL_PATH || './models/ai/',
    confidenceThreshold: parseFloat(process.env.AI_CONFIDENCE_THRESHOLD) || 0.75,
    language: process.env.AI_LANGUAGE || 'fr',
    enabledCategories: [
      'cyberbullying',
      'depression',
      'self-harm',
      'grooming',
      'adult-content',
      'violence',
      'drugs',
      'suicide',
    ],
  },

  // Géolocalisation
  geolocation: {
    mapboxToken: process.env.MAPBOX_TOKEN,
    googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY,
    updateInterval: 30000, // 30 secondes
    accuracyThreshold: 50, // mètres
  },

  // Webhooks
  webhook: {
    secret: process.env.WEBHOOK_SECRET,
    url: process.env.WEBHOOK_URL,
    timeout: 5000,
    retries: 3,
  },

  // Session & 2FA
  session: {
    secret: process.env.SESSION_SECRET || 'default-session-secret',
  },
  twoFA: {
    enabled: process.env.TWO_FA_ENABLED === 'true',
    issuer: process.env.TWO_FA_ISSUER || 'ParentalControlAdvanced',
  },

  // Monitoring & Performance
  metrics: {
    enabled: process.env.ENABLE_METRICS === 'true',
    port: parseInt(process.env.METRICS_PORT) || 9090,
  },
  healthCheck: {
    interval: parseInt(process.env.HEALTH_CHECK_INTERVAL) || 30000,
  },

  // Nettoyage automatique
  autoCleanup: {
    enabled: process.env.AUTO_CLEANUP_ENABLED === 'true',
    interval: parseInt(process.env.AUTO_CLEANUP_INTERVAL) || 86400000, // 24h
    dataRetentionDays: parseInt(process.env.DATA_RETENTION_DAYS) || 90,
  },

  // WebSocket (Socket.IO)
  websocket: {
    pingTimeout: 60000,
    pingInterval: 25000,
    transports: ['websocket', 'polling'],
    cors: {
      origin: process.env.CORS_ORIGIN || '*',
      methods: ['GET', 'POST'],
    },
  },

  // Files d'attente (Bull)
  queue: {
    sms: { name: 'sms-queue', concurrency: 10 },
    socialMedia: { name: 'social-media-queue', concurrency: 20 },
    location: { name: 'location-queue', concurrency: 50 },
    aiAnalysis: { name: 'ai-analysis-queue', concurrency: 5 },
    notifications: { name: 'notifications-queue', concurrency: 10 },
    fileProcessing: { name: 'file-processing-queue', concurrency: 3 },
  },

  // Capacités de surveillance
  surveillance: {
    maxDevicesPerChild: 5,
    maxChildrenPerParent: 10,
    realtimeUpdateInterval: 1000, // 1 seconde
    batchSizes: {
      sms: 50,
      calls: 50,
      keylogger: 100,
      locations: 100,
    },
    supportedPlatforms: ['android', 'ios'],
    minAppVersion: {
      android: '1.0.0',
      ios: '1.0.0',
    },
  },
};
