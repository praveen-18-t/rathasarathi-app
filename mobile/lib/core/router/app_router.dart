import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../features/splash/presentation/pages/splash_page.dart';
import '../../features/auth/presentation/pages/login_page.dart';
import '../../features/auth/presentation/pages/otp_verification_page.dart';
import '../../features/home/presentation/pages/home_page.dart';
import '../../features/home/presentation/pages/main_navigation_page.dart';
import '../../features/ride/presentation/pages/ride_booking_page.dart';
import '../../features/ride/presentation/pages/ride_tracking_page.dart';
import '../../features/ride/presentation/pages/rider_dashboard_page.dart';
import '../../features/rental/presentation/pages/vehicle_listing_page.dart';
import '../../features/rental/presentation/pages/vehicle_detail_page.dart';
import '../../features/rental/presentation/pages/add_vehicle_page.dart';
import '../../features/rental/presentation/pages/my_vehicles_page.dart';
import '../../features/rental/presentation/pages/rental_booking_page.dart';
import '../../features/history/presentation/pages/history_page.dart';
import '../../features/settings/presentation/pages/settings_page.dart';
import '../../features/profile/presentation/pages/profile_page.dart';
import '../../features/payment/presentation/pages/payment_page.dart';

class AppRouter {
  static final GoRouter router = GoRouter(
    initialLocation: '/',
    debugLogDiagnostics: true,
    routes: [
      // Splash
      GoRoute(
        path: '/',
        name: 'splash',
        builder: (context, state) => const SplashPage(),
      ),

      // Auth Routes
      GoRoute(
        path: '/login',
        name: 'login',
        builder: (context, state) => const LoginPage(),
      ),
      GoRoute(
        path: '/otp-verification',
        name: 'otpVerification',
        builder: (context, state) {
          final phoneNumber = state.extra as String;
          return OtpVerificationPage(phoneNumber: phoneNumber);
        },
      ),

      // Main Navigation Shell
      ShellRoute(
        builder: (context, state, child) => MainNavigationPage(child: child),
        routes: [
          GoRoute(
            path: '/home',
            name: 'home',
            builder: (context, state) => const HomePage(),
          ),
          GoRoute(
            path: '/history',
            name: 'history',
            builder: (context, state) => const HistoryPage(),
          ),
          GoRoute(
            path: '/settings',
            name: 'settings',
            builder: (context, state) => const SettingsPage(),
          ),
        ],
      ),

      // Profile
      GoRoute(
        path: '/profile',
        name: 'profile',
        builder: (context, state) => const ProfilePage(),
      ),

      // Ride Routes
      GoRoute(
        path: '/ride/book',
        name: 'rideBooking',
        builder: (context, state) => const RideBookingPage(),
      ),
      GoRoute(
        path: '/ride/tracking/:rideId',
        name: 'rideTracking',
        builder: (context, state) {
          final rideId = state.pathParameters['rideId']!;
          return RideTrackingPage(rideId: rideId);
        },
      ),
      GoRoute(
        path: '/rider/dashboard',
        name: 'riderDashboard',
        builder: (context, state) => const RiderDashboardPage(),
      ),

      // Rental Routes
      GoRoute(
        path: '/vehicles',
        name: 'vehicleList',
        builder: (context, state) => const VehicleListingPage(),
      ),
      GoRoute(
        path: '/vehicle/:vehicleId',
        name: 'vehicleDetail',
        builder: (context, state) {
          final vehicleId = state.pathParameters['vehicleId']!;
          return VehicleDetailPage(vehicleId: vehicleId);
        },
      ),
      GoRoute(
        path: '/vehicle/add',
        name: 'addVehicle',
        builder: (context, state) => const AddVehiclePage(),
      ),
      GoRoute(
        path: '/my-vehicles',
        name: 'myVehicles',
        builder: (context, state) => const MyVehiclesPage(),
      ),
      GoRoute(
        path: '/rental/book/:vehicleId',
        name: 'rentalBooking',
        builder: (context, state) {
          final vehicleId = state.pathParameters['vehicleId']!;
          return RentalBookingPage(vehicleId: vehicleId);
        },
      ),

      // Payment
      GoRoute(
        path: '/payment',
        name: 'payment',
        builder: (context, state) {
          final paymentData = state.extra as Map<String, dynamic>;
          return PaymentPage(paymentData: paymentData);
        },
      ),
    ],
    errorBuilder: (context, state) => Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, size: 64, color: Colors.red),
            const SizedBox(height: 16),
            Text(
              'Page not found',
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 8),
            Text(state.uri.toString()),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () => context.go('/home'),
              child: const Text('Go Home'),
            ),
          ],
        ),
      ),
    ),
  );
}
