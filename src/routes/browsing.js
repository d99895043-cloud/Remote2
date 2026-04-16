const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ error: 'Token manquant' });
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) { res.status(401).json({ error: 'Token invalide' }); }
};

router.post('/receive', authMiddleware, async (req, res) => res.json({ message: 'Données reçues', data: req.body }));
router.get('/', authMiddleware, async (req, res) => res.json({ data: [] }));
module.exports = router;
