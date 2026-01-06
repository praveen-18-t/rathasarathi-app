import 'dart:io';
import 'package:flutter/foundation.dart';

/// Platform utilities for cross-platform support
class PlatformUtils {
  PlatformUtils._();

  /// Check if running on iOS
  static bool get isIOS => !kIsWeb && Platform.isIOS;

  /// Check if running on Android
  static bool get isAndroid => !kIsWeb && Platform.isAndroid;

  /// Check if running on mobile (iOS or Android)
  static bool get isMobile => isIOS || isAndroid;

  /// Check if running on web
  static bool get isWeb => kIsWeb;

  /// Get the current platform name
  static String get platformName {
    if (kIsWeb) return 'Web';
    if (Platform.isIOS) return 'iOS';
    if (Platform.isAndroid) return 'Android';
    if (Platform.isMacOS) return 'macOS';
    if (Platform.isWindows) return 'Windows';
    if (Platform.isLinux) return 'Linux';
    return 'Unknown';
  }

  /// Get platform-specific font size scaling
  static double getFontSizeScale() {
    if (isIOS) return 1.0;
    if (isAndroid) return 1.0;
    return 1.0;
  }

  /// Get platform-specific border radius
  static double get defaultBorderRadius {
    if (isIOS) return 12.0;
    if (isAndroid) return 8.0;
    return 8.0;
  }

  /// Get platform-specific padding
  static double get defaultPadding {
    if (isIOS) return 16.0;
    if (isAndroid) return 16.0;
    return 16.0;
  }

  /// Check if the platform supports haptic feedback
  static bool get supportsHapticFeedback => isMobile;

  /// Check if the platform supports biometric authentication
  static bool get supportsBiometrics => isMobile;

  /// Get the status bar height (approximate, use MediaQuery for actual value)
  static double get statusBarHeightEstimate {
    if (isIOS) return 44.0;
    if (isAndroid) return 24.0;
    return 0.0;
  }

  /// Get bottom safe area height estimate (for notched devices)
  static double get bottomSafeAreaEstimate {
    if (isIOS) return 34.0; // For iPhone X and later
    return 0.0;
  }
}

/// Extension methods for platform-specific styling
extension PlatformStyling on bool {
  /// Returns value for iOS, otherwise Android value
  T platformValue<T>({required T ios, required T android}) {
    return PlatformUtils.isIOS ? ios : android;
  }
}
