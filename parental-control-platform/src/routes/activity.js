const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');
const { auth } = require('../middleware/auth');

router.use(auth);

router.post('/log', activityController.logActivity);
router.post('/batch', activityController.logBatchActivities);
router.get('/recent', activityController.getRecentActivities);

module.exports = router;
