# Ratha Sarathi Mobile App

A cross-platform peer-to-peer vehicle rental and ride service platform built with Flutter.

## Platforms Supported

- ✅ Android (API 23+)
- ✅ iOS (14.0+)

## Getting Started

### Prerequisites

1. **Flutter SDK** (3.0.0 or higher)
2. **Android Studio** (for Android development)
3. **Xcode** (for iOS development, macOS only)
4. **Firebase Project** with configuration files

### Setup Instructions

#### 1. Clone and Install Dependencies

```bash
cd mobile
flutter pub get
```

#### 2. Firebase Configuration

##### Android
1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Add an Android app with package name: `com.rathasarathi.ratha_sarathi`
3. Download `google-services.json` and place it in `android/app/`

##### iOS
1. Add an iOS app to your Firebase project with bundle ID: `com.rathasarathi.rathaSarathi`
2. Download `GoogleService-Info.plist` and place it in `ios/Runner/`

#### 3. Google Maps API Key

##### Android
Replace `YOUR_GOOGLE_MAPS_API_KEY` in `android/app/src/main/AndroidManifest.xml`:
```xml
<meta-data
    android:name="com.google.android.geo.API_KEY"
    android:value="YOUR_ACTUAL_API_KEY"/>
```

##### iOS
Replace `YOUR_GOOGLE_MAPS_API_KEY` in `ios/Runner/AppDelegate.swift`:
```swift
GMSServices.provideAPIKey("YOUR_ACTUAL_API_KEY")
```

#### 4. Add Required Assets

- Place Poppins font files in `assets/fonts/`
- Add app images to `assets/images/`
- Add app icons to `assets/icons/`
- Add Lottie animations to `assets/animations/`

### Running the App

#### Android
```bash
flutter run -d android
```

#### iOS (macOS only)
```bash
cd ios
pod install
cd ..
flutter run -d ios
```

### Building for Release

#### Android APK
```bash
flutter build apk --release
```

#### Android App Bundle (for Play Store)
```bash
flutter build appbundle --release
```

#### iOS (macOS only)
```bash
flutter build ios --release
```

## Project Structure

```
mobile/
├── android/                 # Android platform files
├── ios/                     # iOS platform files
├── lib/
│   ├── core/               # Core utilities and configurations
│   │   ├── config/         # App configuration
│   │   ├── di/             # Dependency injection
│   │   ├── error/          # Error handling
│   │   ├── network/        # Network layer
│   │   ├── router/         # Navigation
│   │   ├── theme/          # App theming
│   │   ├── utils/          # Utility classes
│   │   └── widgets/        # Reusable widgets
│   └── features/           # Feature modules
│       ├── auth/           # Authentication
│       ├── home/           # Home screen
│       ├── payment/        # Payment processing
│       ├── profile/        # User profile
│       ├── rental/         # Vehicle rental
│       ├── ride/           # Ride booking
│       └── splash/         # Splash screen
├── assets/
│   ├── animations/         # Lottie animations
│   ├── fonts/              # Custom fonts
│   ├── icons/              # App icons
│   └── images/             # Image assets
└── test/                   # Unit and widget tests
```

## Features

- 🚗 Vehicle Rental (P2P)
- 🚕 Ride Booking
- 💳 Payment Integration (Razorpay)
- 🗺️ Google Maps Integration
- 🔔 Push Notifications (Firebase)
- 🔐 Firebase Authentication
- 📍 Real-time Location Tracking

## Adaptive UI

The app includes platform-adaptive widgets that automatically adjust styling for iOS and Android:

- `AdaptiveLoadingIndicator` - Platform-specific loading spinners
- `AdaptiveButton` - Material/Cupertino styled buttons
- `AdaptiveTextField` - Platform-specific text inputs
- `AdaptiveDialog` - Alert dialogs with native styling
- `AdaptiveBottomSheet` - Modal bottom sheets

## License

This project is proprietary software.

