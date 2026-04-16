# 🛡️ Plateforme de Surveillance Parentale Avancée v4.0

## La solution de surveillance Android/iOS la plus complète du marché

Cette plateforme offre un **accès total** aux appareils Android et iOS de vos enfants, avec une surveillance en temps réel de toutes les activités.

---

## ⚠️ Avertissement Légal

> **Important**: Cette plateforme doit être utilisée uniquement dans le cadre légal de l'autorité parentale. L'installation du logiciel de surveillance sur un appareil nécessite:
> - Que vous soyez le parent/tuteur légal de l'enfant
> - Que l'appareil appartienne à la famille
> - Le respect des lois locales sur la vie privée
> - Dans certains pays, l'information de l'enfant selon son âge

---

## 🚀 Fonctionnalités Principales

### 📱 Surveillance Complète des Communications

#### SMS/MMS
- ✅ Lecture de TOUS les SMS envoyés et reçus en temps réel
- ✅ Analyse automatique du contenu (cyberharcèlement, dépression, dangers)
- ✅ Détection de spam et hameçonnage
- ✅ Historique complet avec contacts

#### Réseaux Sociaux (WhatsApp, Facebook, Instagram, Snapchat, TikTok, Telegram, Discord, etc.)
- ✅ Interception de TOUS les messages (texte, images, vidéos, audio)
- ✅ Surveillance des conversations de groupe
- ✅ Détection de contenu inapproprié (sexualité, violence, drogues)
- ✅ Alerte en cas de comportement prédateur
- ✅ Capture des messages supprimés

#### Appels Téléphoniques
- ✅ Historique complet des appels (entrants, sortants, manqués)
- ✅ Enregistrement des conversations (selon plateforme)
- ✅ Transcription automatique des appels
- ✅ Analyse des émotions et détection de détresse
- ✅ Identification des contacts inconnus

### ⌨️ Keylogger Avancé
- ✅ Capture de TOUTES les frappes clavier
- ✅ Enregistrement dans toutes les applications
- ✅ Détection automatique des mots de passe (masqués pour sécurité)
- ✅ Analyse des recherches suspectes
- ✅ Suivi des saisies dans les navigateurs

### 🌐 Historique Web Complet
- ✅ Navigation internet entièrement tracée
- ✅ Blocage de sites inappropriés
- ✅ Analyse des recherches Google/Bing
- ✅ Détection de contenu adulte, violent, illégal
- ✅ Captures d'écran des pages visitées

### 📸 Captures d'Écran en Temps Réel
- ✅ Prise de screenshots à intervalle régulier
- ✅ Capture lors du changement d'application
- ✅ Déclenchement par mots-clés
- ✅ Analyse d'image IA (contenu adulte, violence)
- ✅ Extraction de texte (OCR)

### 🎙️ Audio Ambiant
- ✅ Enregistrement audio à distance
- ✅ Activation discrète du microphone
- ✅ Transcription automatique des conversations
- ✅ Détection de voix multiples
- ✅ Analyse des émotions et du stress

### 📍 Localisation GPS Précise
- ✅ Suivi en temps réel avec haute précision
- ✅ Historique des déplacements
- ✅ Géofencing avancé (zones circulaires et polygonales)
- ✅ Alertes de sortie/entrée de zone
- ✅ Détection des lieux fréquentés
- ✅ Vitesse et itinéraire en direct

### 📱 Gestion des Applications
- ✅ Liste complète des applications installées
- ✅ Détection des applications dangereuses
- ✅ Blocage d'applications à distance
- ✅ Limitation du temps d'utilisation par app
- ✅ Installation/désinstallation à distance

### 🎮 Contrôle Total de l'Appareil

#### Actions à Distance
- ✅ Verrouiller/déverrouiller l'appareil
- ✅ Bloquer l'accès (mode urgence)
- ✅ Faire sonner l'appareil (même en silencieux)
- ✅ Prendre des screenshots
- ✅ Enregistrer l'audio ambiant
- ✅ Localiser instantanément
- ✅ Effacer les données à distance
- ✅ Redémarrer l'appareil
- ✅ Activer/désactiver WiFi, Bluetooth, Données mobiles
- ✅ Mode furtif (invisible pour l'enfant)

---

## 🔥 Intelligence Artificielle Intégrée

### Détection Automatique des Dangers
- **Cyberharcèlement**: Analyse sémantique avancée
- **Dépression**: Détection des signes avant-coureurs
- **Prédateurs sexuels**: Identification des comportements grooming
- **Automutilation**: Alerte en cas de pensées suicidaires
- **Drogues/Alcool**: Détection des discussions liées
- **Violence**: Identification des menaces et bagarres

### Système d'Alerte Intelligent
- Niveaux de gravité: Faible, Moyen, Élevé, Critique
- Notifications push, email, SMS
- Preuves jointes (captures, enregistrements)
- Score de confiance IA

---

## 🏗️ Architecture Technique

### Backend
- **Node.js** + Express.js
- **MongoDB** pour la base de données
- **Socket.IO** pour le temps réel
- **Redis** pour le cache
- **JWT** pour l'authentification

### Frontend (Dashboard Parent)
- Interface web responsive
- Cartes interactives (Leaflet/Google Maps)
- Graphiques et statistiques
- Flux d'activité en direct

### Agents Mobiles

#### Android
- Service en arrière-plan persistant
- Accessibilité pour keylogger
- Admin Device pour contrôle total
- Compatibilité Android 7.0+

#### iOS
- Utilisation des API MDM (Mobile Device Management)
- Nécessite un compte Apple Developer Enterprise
- Fonctionnalités limitées par Apple (contournements possibles)

---

## 📦 Installation

### Prérequis
- Node.js >= 18.0.0
- MongoDB >= 5.0
- Redis (optionnel mais recommandé)

### 1. Installer les dépendances
```bash
npm install
```

### 2. Configurer l'environnement
```bash
cp .env.example .env
# Éditer .env avec vos paramètres
```

### 3. Démarrer le serveur
```bash
npm start
```

### 4. Construire les agents mobiles

#### Android
```bash
cd mobile-agent/android
./gradlew assembleDebug
# APK généré dans app/build/outputs/apk/debug/
```

#### iOS
```bash
cd mobile-agent/ios
xcodebuild -scheme SurveillanceAgent
```

---

## 📊 API Endpoints

### Authentification
- `POST /api/auth/register` - Créer un compte parent
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil utilisateur

### Appareils
- `POST /api/devices/register` - Enregistrer un appareil
- `GET /api/devices` - Liste des appareils
- `PUT /api/devices/:id/monitoring` - Configurer la surveillance
- `POST /api/devices/:id/location` - Envoyer localisation
- `POST /api/devices/:id/apps` - Mettre à jour les apps

### SMS
- `POST /api/sms/receive` - Recevoir un SMS
- `GET /api/sms` - Historique SMS
- `GET /api/sms/stats/overview` - Statistiques

### Réseaux Sociaux
- `POST /api/social-media/receive` - Recevoir un message
- `GET /api/social-media` - Historique

### Appels
- `POST /api/calls/receive` - Enregistrer un appel
- `GET /api/calls` - Historique des appels

### Localisation
- `POST /api/locations/update` - Mettre à jour position
- `GET /api/locations/history` - Historique GPS

### Keylogger
- `POST /api/keylogger/batch` - Envoyer frappes clavier
- `GET /api/keylogger` - Historique

### Screenshots
- `POST /api/screenshots/upload` - Envoyer capture
- `GET /api/screenshots` - Galerie

### Audio
- `POST /api/audio/upload` - Envoyer enregistrement
- `GET /api/audio` - Liste des enregistrements

### Alertes
- `GET /api/alerts` - Liste des alertes
- `PUT /api/alerts/:id/view` - Marquer comme vue
- `PUT /api/alerts/:id/resolve` - Résoudre

### Actions à Distance
- `POST /api/remote-actions` - Envoyer commande
- `GET /api/remote-actions/status` - Statut

---

## 🔒 Sécurité

- Chiffrement AES-256 des données sensibles
- Communication HTTPS/TLS obligatoire
- Tokens JWT avec expiration
- Hachage bcrypt des mots de passe
- Protection contre les attaques (rate limiting, CORS, Helmet)
- Logs d'audit complets

---

## 📈 Plans et Tarifs

| Fonctionnalité | Gratuit | Premium | Famille | Entreprise |
|---------------|---------|---------|---------|------------|
| Appareils max | 1 | 3 | 10 | Illimité |
| SMS | ✓ | ✓ | ✓ | ✓ |
| Appels | ✗ | ✓ | ✓ | ✓ |
| Réseaux sociaux | ✗ | ✓ | ✓ | ✓ |
| Keylogger | ✗ | ✓ | ✓ | ✓ |
| Screenshots | 10/jour | Illimité | Illimité | Illimité |
| Audio ambiant | ✗ | ✗ | ✓ | ✓ |
| Géofencing | 3 zones | 10 zones | Illimité | Illimité |
| Support | Email | Email | Prioritaire | 24/7 |

---

## 📞 Support

- Documentation: `/docs`
- Email: support@parentalsurveillance.com
- Discord: https://discord.gg/parentalsurveillance

---

## ⚖️ Licence

Copyright © 2024 - Tous droits réservés
Usage commercial interdit sans licence

---

## 🙏 Remerciements

Cette plateforme utilise:
- Socket.IO pour le temps réel
- MongoDB pour le stockage
- Natural/Sentiment pour l'analyse de texte
- Geolib pour les calculs géographiques

---

**Développé avec ❤️ pour la sécurité des enfants**
