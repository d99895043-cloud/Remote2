const express = require('express');
const router = express.Router();
const deviceController = require('../controllers/deviceController');
const { auth } = require('../middleware/auth');

router.use(auth);

router.post('/register', deviceController.registerDevice);
router.get('/', deviceController.getDevices);
router.post('/:deviceId/location', deviceController.updateLocation);
router.post('/:deviceId/block', deviceController.blockDevice);
router.get('/:deviceId/activity', deviceController.getActivity);
router.get('/:deviceId/screentime', deviceController.getScreenTime);

module.exports = router;
