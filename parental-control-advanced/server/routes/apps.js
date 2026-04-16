const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  syncInstalledApps,
  getInstalledApps,
  blockApp,
  setAppTimeLimit,
  getAppStats,
  analyzeAppRisk,
} = require('../controllers/appsController');

// Routes publiques (pour les appareils)
router.post('/sync', syncInstalledApps);

// Routes protégées (pour les parents)
router.use(auth.protect);

router.get('/:deviceId', getInstalledApps);
router.get('/:deviceId/stats', getAppStats);
router.put('/:appId/block', blockApp);
router.put('/:appId/time-limit', setAppTimeLimit);
router.post('/:appId/analyze', analyzeAppRisk);

module.exports = router;
