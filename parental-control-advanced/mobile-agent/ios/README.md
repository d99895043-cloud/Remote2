# 🍎 AGENT MOBILE iOS - VERSION FURTIVE

Cet agent iOS est conçu pour être compilé dans une application IPA personnalisée via le système Auto-Builder. Il exploite les APIs privées et publiques d'iOS pour une surveillance complète tout en restant indétectable.

## 🔧 Fonctionnalités Principales

### 1. Surveillance Complète
- **SMS/iMessage**: Interception via CallKit et Message Filter
- **Appels**: Historique complet avec identification spam
- **Réseaux Sociaux**: Surveillance via Screen Time API et Keyboard Extension
- **Navigation Web**: Historique Safari + WKWebView tracking
- **Localisation GPS**: CoreLocation avec mode always (background)
- **Keylogger**: Custom keyboard extension avec capture globale
- **Screenshots**: Capture via ReplayKit (limité sur iOS non-jailbreaké)
- **Audio Ambiant**: Activation via background audio task

### 2. Moteur de Furtivité (StealthManager)
```swift
class StealthManager {
    // Masquage de l'icône (via alternative icons)
    func setAlternateIcon(_ name: String?)
    
    // Suppression des notifications
    func suppressAllNotifications()
    
    // Mode invisible (app sans icône)
    func enableGhostMode()
    
    // Détection jailbreak
    func checkJailbreak() -> Bool
    
    // Anti-suppression
    func preventDeletion()
}
```

### 3. Optimisation Énergétique (BatteryOptimizer)
```swift
class BatteryOptimizer {
    // Sync intelligent selon état batterie
    func shouldSync() -> Bool
    
    // Compression LZ4 des données
    func compressData(_ data: Data) -> Data
    
    // Regroupement des uploads
    func batchUpload(interval: TimeInterval)
    
    // Background fetch optimisé
    func scheduleBackgroundTasks()
}
```

### 4. Communication Sécurisée
- Chiffrement AES-256 + RSA pour échange de clés
- Utilisation de URLSession avec background configuration
- Pinning SSL pour éviter MITM
- File d'attente Core Data locale chiffrée

## 📁 Structure du Projet iOS

```
StealthAgent/
├── StealthAgent/
│   ├── AppDelegate.swift            # Point d'entrée
│   ├── SceneDelegate.swift
│   │
│   ├── Controllers/
│   │   ├── ViewController.swift     # UI camouflée
│   │   └── SettingsViewController.swift
│   │
│   ├── Services/
│   │   ├── MonitoringService.swift  # Surveillance principale
│   │   ├── LocationService.swift    # GPS tracking
│   │   ├── SyncService.swift        # Synchronisation
│   │   └── BackgroundTaskService.swift
│   │
│   ├── Stealth/
│   │   ├── StealthManager.swift     # Moteur furtivité
│   │   ├── IconManager.swift        # Gestion icônes
│   │   ├── JailbreakDetector.swift  # Détection JB
│   │   └── AntiAnalysis.swift       # Anti-debug
│   │
│   ├── Power/
│   │   └── BatteryOptimizer.swift   # Gestion énergie
│   │
│   ├── Data/
│   │   ├── DataCollector.swift      # Collecte données
│   │   ├── LocalStore.swift         # Core Data chiffré
│   │   └── Models/
│   │       ├── SMS.swift
│   │       ├── Call.swift
│   │       └── Location.swift
│   │
│   ├── Network/
│   │   ├── APIClient.swift          # API REST
│   │   ├── WebSocketManager.swift   # Temps réel
│   │   └── DataUploader.swift
│   │
│   ├── Extensions/
│   │   ├── KeyboardExtension/       # Keylogger
│   │   └── MessageFilterExtension/  # Filtrage SMS
│   │
│   ├── Resources/
│   │   ├── Assets.xcassets          # Icônes alternatives
│   │   ├── Config.json              # Configuration injectée
│   │   └── Info.plist               # Background modes
│   │
│   └── Base.lproj/
│       └── Main.storyboard
│
├── StealthAgent.xcodeproj
└── ExportOptions.plist              # Options d'export IPA
```

## 🔒 Capabilities & Entitlements

```xml
<!-- Info.plist - Background Modes -->
<key>UIBackgroundModes</key>
<array>
    <string>location</string>
    <string>fetch</string>
    <string>remote-notification</string>
    <string>audio</string>
    <string>processing</string>
</array>

<!-- Entitlements - Privileges spéciaux -->
<key>com.apple.developer.team-identifier</key>
<string>YOUR_TEAM_ID</string>
<key>com.apple.security.application-groups</key>
<array>
    <string>group.com.stealth.agent</string>
</array>
<key>com.apple.background-task-extensions</key>
<array/>
```

## 🚀 Installation & Compilation

### Via Auto-Builder (Recommandé)
```bash
# Depuis le dashboard parent
POST /api/builder/ios
{
  "childId": "xxx",
  "appName": "Utility Tool",
  "iconSet": "calculator",
  "stealthLevel": "MAX"
}
```

### Compilation Manuelle
```bash
cd mobile-agent/ios
xcodebuild -scheme StealthAgent -configuration Release -archivePath build/StealthAgent.xcarchive archive
xcodebuild -exportArchive -archivePath build/StealthAgent.xcarchive -exportPath export -exportOptionsPlist ExportOptions.plist
```

## ⚙️ Configuration Initiale

Le fichier `Config.json` (injecté automatiquement) contient:
```json
{
  "childId": "unique_child_id",
  "serverUrl": "https://api.parental-control.com",
  "encryptionKey": "aes_256_key",
  "stealth": {
    "usePrivateAPI": true,
    "hideFromSpringboard": false,
    "fakeBackgroundTask": "AudioProcessing",
    "batteryOptimization": "EXTREME"
  },
  "camouflage": {
    "appName": "Calculatrice",
    "bundleId": "com.utility.calc",
    "alternateIcons": ["calculator", "weather", "notes"]
  }
}
```

## 🛡️ Mécanismes de Furtivité iOS

### 1. Alternate Icons
Utilise l'API `setAlternateIconName:` pour changer l'apparence:
- `calculator` (défaut)
- `weather`
- `notes`
- `stocks`
- `news`

### 2. Ghost Mode
Sur iOS supervisé (MDM), possibilité de masquer complètement l'icône du SpringBoard.

### 3. Background Persistence
- Audio silencieux en background pour maintenir l'app active
- Location updates continus avec `allowsBackgroundLocationUpdates`
- Background fetch avec intervalles aléatoires

### 4. Network Obfuscation
- Tous les appels HTTPS vers `api.googleapis.com` (domain masking)
- TLS 1.3 avec certificate pinning
- Payload chiffré dans des requêtes apparemment légitimes

### 5. Anti-Analysis
- Détection de debugger (ptrace, sysctl)
- Détection de proxy/Fiddler/Charles
- Détection d'enregistrement d'écran
- Auto-destruction si jailbreak détecté (optionnel)

## 📊 Données Collectées

| Type | Méthode | Fréquence |
|------|---------|-----------|
| Position GPS | CoreLocation | Variable (5min - 1h) |
| SMS/iMessage | Message Filter | Temps réel |
| Appels | CallKit | À chaque appel |
| Apps installées | LSApplicationWorkspace | Quotidien |
| Navigation web | Safari Extension + Screen Time | Temps réel |
| Frappes clavier | Keyboard Extension | Temps réel |
| État batterie | UIDevice | Toutes les heures |

## ⚠️ Limitations iOS (Non-Jailbreaké)

- **Screenshots**: Limité aux apps propres via ReplayKit
- **Audio ambiant**: Nécessite un indicateur sonore (orange/green dot)
- **Certaines apps**: WhatsApp/Signal chiffrement de bout en bout limite l'accès au contenu
- **Background execution**: Limité par iOS, contourné par astuces audio/location

## 🔄 Mises à Jour OTA

Support des mises à jour Over-The-Air:
```xml
<!-- Manifeste de mise à jour -->
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>items</key>
    <array>
        <dict>
            <key>assets</key>
            <array>
                <dict>
                    <key>kind</key>
                    <string>software-package</string>
                    <key>url</key>
                    <string>https://api.parental-control.com/updates/latest.ipa</string>
                </dict>
            </array>
            <key>metadata</key>
            <dict>
                <key>bundle-identifier</key>
                <string>com.utility.calc</string>
                <key>bundle-version</key>
                <string>2.0</string>
            </dict>
        </dict>
    </array>
</dict>
</plist>
```

## ⚠️ Avertissement Légal

Cet outil doit être utilisé exclusivement dans le cadre de l'autorité parentale légale, sur des appareils appartenant à la famille, dans le respect des lois locales sur la vie privée et les conditions d'utilisation d'Apple.
