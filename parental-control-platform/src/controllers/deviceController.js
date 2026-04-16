const { Device, Activity, ScreenTime } = require('../models');

exports.registerDevice = async (req, res) => {
  try {
    const { name, platform, deviceId, osVersion, appVersion } = req.body;
    
    let device = await Device.findOne({ deviceId });
    
    if (device) {
      device.isOnline = true;
      device.lastSeen = new Date();
      device.osVersion = osVersion || device.osVersion;
      device.appVersion = appVersion || device.appVersion;
      await device.save();
      
      return res.json({ message: 'Appareil mis à jour', device });
    }

    device = new Device({
      name,
      platform,
      deviceId,
      osVersion,
      appVersion,
      owner: req.user._id
    });

    await device.save();
    
    req.user.devices.push(device._id);
    await req.user.save();

    res.status(201).json({ message: 'Appareil enregistré avec succès', device });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement: ' + error.message });
  }
};

exports.getDevices = async (req, res) => {
  try {
    const devices = await Device.find({ owner: req.user._id }).sort({ lastSeen: -1 });
    res.json({ devices });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
};

exports.updateLocation = async (req, res) => {
  try {
    const { deviceId, latitude, longitude, accuracy } = req.body;
    
    const device = await Device.findOne({ deviceId, owner: req.user._id });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    device.location = {
      latitude,
      longitude,
      accuracy,
      timestamp: new Date()
    };
    device.isOnline = true;
    device.lastSeen = new Date();
    
    await device.save();

    await Activity.create({
      device: device._id,
      user: req.user._id,
      type: 'location_update',
      data: { latitude, longitude, accuracy }
    });

    res.json({ message: 'Localisation mise à jour', location: device.location });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
};

exports.blockDevice = async (req, res) => {
  try {
    const { deviceId } = req.params;
    
    const device = await Device.findOne({ deviceId, owner: req.user._id });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    device.isBlocked = !device.isBlocked;
    await device.save();

    await Activity.create({
      device: device._id,
      user: req.user._id,
      type: 'block_event',
      data: { isBlocked: device.isBlocked }
    });

    res.json({ 
      message: device.isBlocked ? 'Appareil bloqué' : 'Appareil débloqué',
      isBlocked: device.isBlocked 
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
};

exports.getActivity = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { limit = 50, type } = req.query;
    
    const device = await Device.findOne({ deviceId, owner: req.user._id });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    const query = { device: device._id };
    if (type) {
      query.type = type;
    }

    const activities = await Activity.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    res.json({ activities });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
};

exports.getScreenTime = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { days = 7 } = req.query;
    
    const device = await Device.findOne({ deviceId, owner: req.user._id });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const screenTimes = await ScreenTime.find({
      device: device._id,
      date: { $gte: startDate }
    }).sort({ date: 1 });

    res.json({ screenTimes });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
};
