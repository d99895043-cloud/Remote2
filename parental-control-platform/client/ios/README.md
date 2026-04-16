# Application iOS - Contrôle Parental

## Installation

### Prérequis
- macOS avec Xcode 14.0 ou supérieur
- iOS 14.0+
- Compte Apple Developer (pour publication)
- CocoaPods

### Configuration

1. Clonez ce projet dans le dossier `client/ios`
2. Installez les dépendances:
   ```bash
   pod install
   ```
3. Ouvrez `ParentalControl.xcworkspace` dans Xcode
4. Modifiez `Config.swift` avec votre URL de serveur:
   ```swift
   static let serverURL = "http://votre-serveur.com:3000"
   ```

## Fonctionnalités

### Surveillance en temps réel
- **Suivi de localisation GPS**: Position précise en temps réel
- **Screen Time API**: Suivi natif du temps d'écran
- **Utilisation des applications**: Apps utilisées et durée
- **Historique Safari**: Sites web visités
- **État de la batterie**: Niveau et statut de charge

### Contrôle parental
- **Blocage à distance**: Verrouille l'appareil
- **Limites de temps**: Plages horaires configurables
- **Restrictions d'apps**: Bloque par catégorie
- **Mode concentration**: Désactive notifications

### Architecture

```
ParentalControl/
├── App/
│   ├── ParentalControlApp.swift
│   └── Config.swift
├── Services/
│   ├── LocationManager.swift       # GPS
│   ├── ScreenTimeMonitor.swift     # Screen Time API
│   ├── SocketService.swift         # WebSocket
│   └── BackgroundTask.swift        # Tâches background
├── Models/
│   ├── Device.swift
│   ├── Activity.swift
│   └── User.swift
├── Views/
│   ├── ContentView.swift
│   ├── DashboardView.swift
│   └── SettingsView.swift
├── ViewModels/
│   ├── DeviceViewModel.swift
│   └── ActivityViewModel.swift
└── Extensions/
    └── DateExtensions.swift
```

## Permissions requises

### Info.plist
```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>Pour la sécurité de votre enfant</string>
<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
<string>Suivi de position continu</string>
<key>UIBackgroundModes</key>
<array>
    <string>location</string>
    <string>fetch</string>
</array>
```

### Entitlements
- Family Controls (pour Screen Time API)
- Background Modes: Location updates

## Compilation

```bash
xcodebuild -scheme ParentalControl -configuration Release
```

## Publication

1. Créez un compte Apple Developer ($99/an)
2. Configurez les certificats et profils
3. Archivez dans Xcode
4. Soumettez via App Store Connect
5. Respectez les guidelines Apple

## Notes importantes

- L'application nécessite l'approbation Apple pour les apps de contrôle parental
- Screen Time API nécessite une entitlement spéciale
- Le suivi de localisation doit être justifié clairement
