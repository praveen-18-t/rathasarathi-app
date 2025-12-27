class AppConfig {
  static const String appName = 'Ratha Sarathi';
  static const String appVersion = '1.0.0';

  // API Configuration
  static const String baseUrl = 'https://api.rathasarathi.com';
  static const String apiVersion = 'v1';

  // Platform Commission
  static const double platformCommissionRate = 0.02; // 2%

  // Firebase Configuration
  static const int otpTimeoutSeconds = 60;
  static const int otpResendDelay = 30;

  // Maps Configuration
  static const String googleMapsApiKey = 'YOUR_GOOGLE_MAPS_API_KEY';
  static const double defaultLatitude = 17.3850; // Hyderabad
  static const double defaultLongitude = 78.4867;
  static const double defaultZoom = 15.0;

  // Razorpay Configuration
  static const String razorpayKeyId = 'YOUR_RAZORPAY_KEY_ID';
  static const String razorpayKeySecret = 'YOUR_RAZORPAY_KEY_SECRET';

  // Image Upload
  static const int maxImageSize = 5 * 1024 * 1024; // 5MB
  static const int maxImagesPerVehicle = 5;

  // Pagination
  static const int defaultPageSize = 20;

  // Cache Duration
  static const int cacheValidityMinutes = 30;
}

class ApiEndpoints {
  // Auth
  static const String verifyOtp = '/auth/verify-otp';
  static const String refreshToken = '/auth/refresh-token';
  static const String logout = '/auth/logout';

  // User
  static const String userProfile = '/users/profile';
  static const String updateProfile = '/users/profile';
  static const String uploadAvatar = '/users/avatar';

  // Vehicles
  static const String vehicles = '/vehicles';
  static const String myVehicles = '/vehicles/my';
  static const String searchVehicles = '/vehicles/search';

  // Rides
  static const String rides = '/rides';
  static const String rideEstimate = '/rides/estimate';
  static const String acceptRide = '/rides/accept';
  static const String completeRide = '/rides/complete';
  static const String riderStatus = '/rides/rider/status';

  // Rentals
  static const String rentals = '/rentals';
  static const String createRental = '/rentals/create';
  static const String returnVehicle = '/rentals/return';

  // Payments
  static const String createOrder = '/payments/create-order';
  static const String verifyPayment = '/payments/verify';
  static const String transactions = '/payments/transactions';

  // Notifications
  static const String registerDevice = '/notifications/register';
  static const String notifications = '/notifications';
}
