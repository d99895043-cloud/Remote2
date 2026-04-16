const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  syncBrowserHistory,
  getBrowserHistory,
  getTopSites,
  getSearchQueries,
  getRiskyBrowsing,
  blockDomain,
} = require('../controllers/browserController');

// Routes publiques (pour les appareils)
router.post('/sync', syncBrowserHistory);

// Routes protégées (pour les parents)
router.use(auth.protect);

router.get('/:deviceId', getBrowserHistory);
router.get('/:deviceId/top-sites', getTopSites);
router.get('/:deviceId/searches', getSearchQueries);
router.get('/:deviceId/risky', getRiskyBrowsing);
router.post('/block-domain', blockDomain);

module.exports = router;
