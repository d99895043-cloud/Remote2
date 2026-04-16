/**
 * ROUTE API: Générateur d'Applications Mobiles (Auto-Builder)
 * 
 * Permet aux parents de générer des applications de surveillance personnalisées
 * pour Android et iOS avec camouflage avancé.
 */

const express = require('express');
const router = express.Router();
const autoBuilder = require('../services/auto-builder');
const auth = require('../middleware/auth');
const Child = require('../models/Child');

/**
 * @route   POST /api/builder/android
 * @desc    Générer une application Android APK personnalisée
 * @access  Privé (Parents)
 */
router.post('/android', auth, async (req, res) => {
    try {
        const { childId, appName, packageName, iconSet, stealthLevel, secretCode } = req.body;

        if (!childId) {
            return res.status(400).json({ success: false, message: 'ID de l\'enfant requis' });
        }

        // Vérifier que l'enfant appartient au parent connecté
        const child = await Child.findOne({ _id: childId, parent: req.user.userId });
        if (!child) {
            return res.status(404).json({ success: false, message: 'Enfant non trouvé ou accès non autorisé' });
        }

        // Options par défaut pour le camouflage
        const options = {
            appName: appName || 'System Update',
            packageName: packageName || undefined,
            iconSet: iconSet || 'calculator',
            stealthLevel: stealthLevel || 'MAX',
            secretCode: secretCode || '#99#'
        };

        console.log(`[API] Demande de build Android pour ${child.name}`);

        // Lancer la génération
        const buildResult = await autoBuilder.generateAndroidApp(childId, options);

        res.json({
            success: true,
            message: 'Application Android générée avec succès',
            data: buildResult
        });

    } catch (error) {
        console.error('[API ERROR] Build Android:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération de l\'application',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/builder/ios
 * @desc    Générer une application iOS IPA personnalisée
 * @access  Privé (Parents)
 */
router.post('/ios', auth, async (req, res) => {
    try {
        const { childId, appName, bundleId, iconSet, stealthLevel } = req.body;

        if (!childId) {
            return res.status(400).json({ success: false, message: 'ID de l\'enfant requis' });
        }

        // Vérifier que l'enfant appartient au parent connecté
        const child = await Child.findOne({ _id: childId, parent: req.user.userId });
        if (!child) {
            return res.status(404).json({ success: false, message: 'Enfant non trouvé ou accès non autorisé' });
        }

        const options = {
            appName: appName || 'Utility Tool',
            bundleId: bundleId || undefined,
            iconSet: iconSet || 'calculator',
            stealthLevel: stealthLevel || 'MAX'
        };

        console.log(`[API] Demande de build iOS pour ${child.name}`);

        // Lancer la génération
        const buildResult = await autoBuilder.generateiOSApp(childId, options);

        res.json({
            success: true,
            message: 'Application iOS générée avec succès',
            data: buildResult
        });

    } catch (error) {
        console.error('[API ERROR] Build iOS:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération de l\'application',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/builder/templates
 * @desc    Obtenir les modèles de camouflage disponibles
 * @access  Privé (Parents)
 */
router.get('/templates', auth, (req, res) => {
    const templates = {
        android: {
            icons: [
                { id: 'calculator', name: 'Calculatrice', emoji: '🧮' },
                { id: 'weather', name: 'Météo', emoji: '⛅' },
                { id: 'notes', name: 'Notes', emoji: '📝' },
                { id: 'flashlight', name: 'Lampe Torche', emoji: '🔦' },
                { id: 'settings', name: 'Paramètres', emoji: '⚙️' },
                { id: 'clock', name: 'Horloge', emoji: '⏰' },
                { id: 'calendar', name: 'Calendrier', emoji: '📅' },
                { id: 'music', name: 'Musique', emoji: '🎵' }
            ],
            defaultNames: [
                'System Update',
                'Google Services',
                'Security Patch',
                'WiFi Assistant',
                'Battery Optimizer',
                'Cloud Backup'
            ]
        },
        ios: {
            icons: [
                { id: 'calculator', name: 'Calculatrice', emoji: '🧮' },
                { id: 'weather', name: 'Météo', emoji: '⛅' },
                { id: 'notes', name: 'Notes', emoji: '📝' },
                { id: 'stocks', name: 'Bourse', emoji: '📈' },
                { id: 'news', name: 'Actualités', emoji: '📰' },
                { id: 'tips', name: 'Astuces', emoji: '💡' },
                { id: 'wallet', name: 'Portefeuille', emoji: '👛' }
            ],
            defaultNames: [
                'Utility Tool',
                'System Resources',
                'Device Health',
                'iCloud Sync',
                'Screen Time',
                'Focus Mode'
            ]
        }
    };

    res.json({
        success: true,
        data: templates
    });
});

/**
 * @route   GET /api/builder/status/:buildId
 * @desc    Vérifier le statut d'une construction en cours
 * @access  Privé (Parents)
 */
router.get('/status/:buildId', auth, (req, res) => {
    const { buildId } = req.params;
    
    // Dans une implémentation réelle, vérifierait la file d'attente de build
    res.json({
        success: true,
        data: {
            buildId,
            status: 'completed',
            progress: 100,
            message: 'Construction terminée'
        }
    });
});

module.exports = router;
