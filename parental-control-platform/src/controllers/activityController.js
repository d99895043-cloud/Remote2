const { Activity, Device } = require('../models');

exports.logActivity = async (req, res) => {
  try {
    const { deviceId, type, data } = req.body;
    
    const device = await Device.findOne({ deviceId, owner: req.user._id });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    const activity = new Activity({
      device: device._id,
      user: req.user._id,
      type,
      data
    });

    await activity.save();

    res.status(201).json({ message: 'Activité enregistrée', activity });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
};

exports.logBatchActivities = async (req, res) => {
  try {
    const { deviceId, activities } = req.body;
    
    const device = await Device.findOne({ deviceId, owner: req.user._id });
    if (!device) {
      return res.status(404).json({ error: 'Appareil non trouvé' });
    }

    const activityDocs = activities.map(act => ({
      device: device._id,
      user: req.user._id,
      type: act.type,
      data: act.data,
      timestamp: act.timestamp || new Date()
    }));

    await Activity.insertMany(activityDocs);

    res.json({ message: `${activities.length} activités enregistrées` });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
};

exports.getRecentActivities = async (req, res) => {
  try {
    const devices = await Device.find({ owner: req.user._id });
    const deviceIds = devices.map(d => d._id);

    const activities = await Activity.find({ device: { $in: deviceIds } })
      .sort({ timestamp: -1 })
      .limit(100)
      .populate('device', 'name platform');

    res.json({ activities });
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
};
