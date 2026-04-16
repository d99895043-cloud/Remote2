# 🤖 AGENT MOBILE ANDROID - VERSION FURTIVE

Cet agent Android est conçu pour être compilé dans une application APK personnalisée via le système Auto-Builder. Il intègre des mécanismes de furtivité avancés et une optimisation énergétique extrême.

## 🔧 Fonctionnalités Principales

### 1. Surveillance Complète
- **SMS/MMS**: Interception en temps réel avec analyse IA locale
- **Appels**: Historique, enregistrement (optionnel), détection spam
- **Réseaux Sociaux**: WhatsApp, Facebook, Instagram, Snapchat, TikTok, Telegram
- **Navigation Web**: Historique complet avec filtrage de contenu
- **Localisation GPS**: Suivi haute précision avec géofencing
- **Keylogger**: Capture de toutes les frappes (accessibility service)
- **Screenshots**: Captures périodiques ou sur événement
- **Audio Ambiant**: Activation à distance discrète

### 2. Moteur de Furtivité (StealthEngine)
```kotlin
class StealthEngine {
    // Camouflage d'icône dynamique
    fun changeIcon(theme: String)
    
    // Masquage du processus
    fun hideProcess()
    
    // Suppression des notifications
    fun suppressNotifications()
    
    // Mode invisible après lancement
    fun enableInvisibleMode(secretCode: String)
    
    // Anti-désinstallation
    fun preventUninstall()
}
```

### 3. Optimisation Énergétique (PowerSaver)
```kotlin
class PowerSaver {
    // Sync uniquement en WiFi + Charge
    fun isSyncAllowed(): Boolean
    
    // Compression des données avant envoi
    fun compressData(data: ByteArray): ByteArray
    
    // Mise en veille intelligente
    fun enterDeepSleep()
    
    // Regroupement des transmissions (batching)
    fun batchTransmit()
}
```

### 4. Communication Sécurisée
- Chiffrement AES-256 de bout en bout
- Tunnel HTTPS vers le serveur parental
- Reconnexion automatique avec backoff exponentiel
- File d'attente locale en cas de perte de connexion

## 📁 Structure du Projet Android

```
app/
├── src/main/
│   ├── java/com/stealth/agent/
│   │   ├── MainActivity.kt          # Point d'entrée (camouflé)
│   │   ├── StealthService.kt        # Service foreground invisible
│   │   ├── receivers/
│   │   │   ├── BootReceiver.kt      # Démarrage automatique
│   │   │   ├── SmsReceiver.kt       # Interception SMS
│   │   │   └── PackageReceiver.kt   # Détection nouvelles apps
│   │   ├── services/
│   │   │   ├── LocationService.kt   # Suivi GPS
│   │   │   ├── MonitoringService.kt # Surveillance générale
│   │   │   └── SyncService.kt       # Synchronisation données
│   │   ├── stealth/
│   │   │   ├── StealthEngine.kt     # Moteur de furtivité
│   │   │   ├── IconChameleon.kt     # Changement d'icône
│   │   │   └── AntiDebug.kt         # Détection débogage
│   │   ├── power/
│   │   │   └── PowerSaver.kt        # Gestion énergie
│   │   ├── data/
│   │   │   ├── DataCollector.kt     # Collecte données
│   │   │   └── LocalDatabase.kt     # Stockage local chiffré
│   │   └── network/
│   │       ├── ApiClient.kt         # Client API
│   │       └── DataUploader.kt      # Upload sécurisé
│   │
│   ├── assets/
│   │   └── config.json              # Configuration injectée
│   │
│   └── AndroidManifest.xml          # Permissions & Services
│
└── build.gradle
```

## 🔒 Permissions Requises

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_SMS" />
<uses-permission android:name="android.permission.SEND_SMS" />
<uses-permission android:name="android.permission.READ_CONTACTS" />
<uses-permission android:name="android.permission.READ_CALL_LOG" />
<uses-permission android:name="android.permission.PACKAGE_USAGE_STATS" />
<uses-permission android:name="android.permission.BIND_ACCESSIBILITY_SERVICE" />
<uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.WAKE_LOCK" />
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
<uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
```

## 🚀 Installation & Compilation

### Via Auto-Builder (Recommandé)
```bash
# Depuis le dashboard parent
POST /api/builder/android
{
  "childId": "xxx",
  "appName": "Calculatrice",
  "iconSet": "calculator",
  "stealthLevel": "MAX"
}
```

### Compilation Manuelle
```bash
cd mobile-agent/android
./gradlew assembleRelease
```

## ⚙️ Configuration Initiale

Le fichier `config.json` (injecté automatiquement) contient:
```json
{
  "childId": "unique_child_id",
  "serverUrl": "https://api.parental-control.com",
  "encryptionKey": "aes_256_key",
  "stealthLevel": "MAX",
  "camouflage": {
    "appName": "Calculatrice",
    "packageName": "com.android.calculator",
    "hideIconAfterLaunch": true,
    "secretCode": "#99#"
  },
  "powerSaving": {
    "mode": "AGGRESSIVE",
    "syncOnlyOnWifiAndCharging": true
  }
}
```

## 🛡️ Mécanismes de Furtivité

### 1. Icon Chameleon
Change l'icône selon l'heure ou déclencheur:
- Jour: Calculatrice
- Nuit: Lampe torche
- Week-end: Jeu

### 2. Process Hiding
- Nom du processus masqué comme service système
- Thread principal fusionné avec services légitimes

### 3. Network Stealth
- Trafic mélangé avec googleapis.com
- User-Agent rotation
- Timing aléatoire des requêtes

### 4. Battery Optimization Bypass
- Demande d'exemption de batterie optimisée
- Utilisation de WorkManager avec contraintes intelligentes

## 📊 Rapport d'Activité

L'agent envoie automatiquement:
- Position GPS (intervalle variable)
- Nouveaux SMS/appels
- Applications installées/désinstallées
- Alertes IA (cyberharcèlement, contenu adulte)
- État de la batterie et réseau

## ⚠️ Avertissement

Cet outil doit être utilisé exclusivement dans le cadre de l'autorité parentale légale, sur des appareils appartenant à la famille.
