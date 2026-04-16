const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  syncScreenTime,
  getScreenTime,
  setScreenTimeLimits,
  getWeeklyReport,
  getMonthlyTrends,
} = require('../controllers/screenTimeController');

// Routes publiques (pour les appareils)
router.post('/sync', syncScreenTime);

// Routes protégées (pour les parents)
router.use(auth.protect);

router.get('/:deviceId', getScreenTime);
router.get('/:deviceId/weekly', getWeeklyReport);
router.get('/:deviceId/trends', getMonthlyTrends);
router.put('/:deviceId/limits', setScreenTimeLimits);

module.exports = router;
