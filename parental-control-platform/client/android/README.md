# Application Android - Contrôle Parental

## Installation

### Prérequis
- Android Studio Arctic Fox ou supérieur
- SDK Android 21+ (Android 5.0+)
- Compte développeur Google Play (pour publication)

### Configuration

1. Clonez ce projet dans le dossier `client/android`
2. Ouvrez le projet dans Android Studio
3. Modifiez `local.properties` avec votre URL de serveur:
   ```
   SERVER_URL=http://votre-serveur.com:3000
   ```

## Fonctionnalités

### Surveillance en temps réel
- **Suivi de localisation GPS**: Envoie la position toutes les 5 minutes
- **Utilisation des applications**: Track les apps utilisées et durée
- **Historique de navigation**: Enregistre les sites web visités
- **Temps d'écran**: Calcule le temps total d'utilisation
- **État de la batterie**: Surveille le niveau et la charge

### Contrôle parental
- **Blocage à distance**: Bloque l'appareil instantanément
- **Limites de temps**: Définit des plages horaires autorisées
- **Filtres d'applications**: Bloque certaines catégories d'apps
- **Mode étude**: Désactive toutes les distractions

### Architecture

```
app/
├── src/main/java/com/parentalcontrol/
│   ├── services/
│   │   ├── LocationService.kt      # Service GPS
│   │   ├── UsageStatsService.kt    # Suivi des apps
│   │   ├── SocketService.kt        # WebSocket
│   │   └── MonitoringService.kt    # Service principal
│   ├── receivers/
│   │   ├── BootReceiver.kt         # Démarrage auto
│   │   └── BlockReceiver.kt        # Blocage appareil
│   ├── ui/
│   │   ├── MainActivity.kt
│   │   └── settings/
│   └── data/
│       ├── ApiClient.kt
│       └── Models.kt
└── build.gradle
```

## Permissions requises

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.PACKAGE_USAGE_STATS" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
<uses-permission android:name="android.permission.DEVICE_ADMIN" />
```

## Compilation

```bash
./gradlew assembleRelease
```

L'APK sera généré dans `app/build/outputs/apk/release/`

## Publication

1. Créez un compte Google Play Console
2. Préparez les assets (screenshots, description)
3. Soumettez l'application pour review
4. Respectez les politiques de confidentialité
