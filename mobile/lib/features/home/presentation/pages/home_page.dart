import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:geolocator/geolocator.dart';
import 'package:geocoding/geocoding.dart';

import '../../../../core/theme/app_theme.dart';
import '../bloc/home_bloc.dart';
import '../bloc/home_event.dart';
import '../bloc/home_state.dart';
import '../widgets/mode_toggle.dart';
import '../widgets/quick_action_card.dart';
import '../widgets/recent_activity_card.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  String _currentCity = 'Detecting...';
  bool _isRideMode = true;

  @override
  void initState() {
    super.initState();
    _getCurrentLocation();
  }

  Future<void> _getCurrentLocation() async {
    try {
      bool serviceEnabled = await Geolocator.isLocationServiceEnabled();
      if (!serviceEnabled) {
        setState(() => _currentCity = 'Enable Location');
        return;
      }

      LocationPermission permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
        if (permission == LocationPermission.denied) {
          setState(() => _currentCity = 'Location Denied');
          return;
        }
      }

      if (permission == LocationPermission.deniedForever) {
        setState(() => _currentCity = 'Location Denied');
        return;
      }

      Position position = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
      );

      List<Placemark> placemarks = await placemarkFromCoordinates(
        position.latitude,
        position.longitude,
      );

      if (placemarks.isNotEmpty) {
        setState(() {
          _currentCity = placemarks.first.locality ?? 'Unknown City';
        });
      }
    } catch (e) {
      setState(() => _currentCity = 'Unknown');
    }
  }

  void _onModeChanged(bool isRide) {
    setState(() => _isRideMode = isRide);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: CustomScrollView(
          slivers: [
            // Header
            SliverToBoxAdapter(
              child: _buildHeader(context),
            ),

            // Mode Toggle
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: ModeToggle(
                  isRideMode: _isRideMode,
                  onModeChanged: _onModeChanged,
                ),
              ),
            ),

            const SliverToBoxAdapter(child: SizedBox(height: 24)),

            // Quick Actions
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Text(
                  'Quick Actions',
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                ),
              ),
            ),

            const SliverToBoxAdapter(child: SizedBox(height: 16)),

            // Action Cards
            SliverToBoxAdapter(
              child: _buildQuickActions(context),
            ),

            const SliverToBoxAdapter(child: SizedBox(height: 24)),

            // Owner/Rider Section
            SliverToBoxAdapter(
              child: _buildRoleSwitchSection(context),
            ),

            const SliverToBoxAdapter(child: SizedBox(height: 24)),

            // Recent Activity
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Text(
                  'Recent Activity',
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                ),
              ),
            ),

            const SliverToBoxAdapter(child: SizedBox(height: 16)),

            SliverToBoxAdapter(
              child: _buildRecentActivity(context),
            ),

            const SliverToBoxAdapter(child: SizedBox(height: 100)),
          ],
        ),
      ),
    );
  }

  Widget _buildHeader(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: const BoxDecoration(
        gradient: AppColors.primaryGradient,
        borderRadius: BorderRadius.only(
          bottomLeft: Radius.circular(24),
          bottomRight: Radius.circular(24),
        ),
      ),
      child: Column(
        children: [
          Row(
            children: [
              // Logo
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(
                  Icons.directions_car_rounded,
                  color: AppColors.primary,
                  size: 28,
                ),
              ),
              const SizedBox(width: 12),
              // App Name
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Ratha Sarathi',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    // Location
                    InkWell(
                      onTap: () {
                        // Open city selector
                      },
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(
                            Icons.location_on,
                            color: Colors.white70,
                            size: 16,
                          ),
                          const SizedBox(width: 4),
                          Text(
                            _currentCity,
                            style: const TextStyle(
                              color: Colors.white70,
                              fontSize: 14,
                            ),
                          ),
                          const Icon(
                            Icons.arrow_drop_down,
                            color: Colors.white70,
                            size: 20,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              // Profile Icon
              InkWell(
                onTap: () => context.push('/profile'),
                borderRadius: BorderRadius.circular(24),
                child: Container(
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.2),
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(
                    Icons.person_rounded,
                    color: Colors.white,
                    size: 24,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }

  Widget _buildQuickActions(BuildContext context) {
    if (_isRideMode) {
      return Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16),
        child: Row(
          children: [
            Expanded(
              child: QuickActionCard(
                icon: Icons.local_taxi_rounded,
                title: 'Book a Ride',
                subtitle: 'Get picked up now',
                color: AppColors.rideMode,
                onTap: () => context.push('/ride/book'),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: QuickActionCard(
                icon: Icons.schedule_rounded,
                title: 'Schedule',
                subtitle: 'Book for later',
                color: AppColors.primary.withOpacity(0.8),
                onTap: () {
                  // Schedule ride
                },
              ),
            ),
          ],
        ),
      );
    } else {
      return Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16),
        child: Row(
          children: [
            Expanded(
              child: QuickActionCard(
                icon: Icons.two_wheeler_rounded,
                title: 'Rent Vehicle',
                subtitle: 'Browse available',
                color: AppColors.rentMode,
                onTap: () => context.push('/vehicles'),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: QuickActionCard(
                icon: Icons.directions_car_filled_rounded,
                title: 'My Rentals',
                subtitle: 'Active bookings',
                color: AppColors.secondary.withOpacity(0.8),
                onTap: () => context.push('/history'),
              ),
            ),
          ],
        ),
      );
    }
  }

  Widget _buildRoleSwitchSection(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Theme.of(context).colorScheme.surface,
          borderRadius: BorderRadius.circular(16),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.05),
              blurRadius: 10,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              _isRideMode ? 'Become a Rider' : 'Give Your Vehicle for Rent',
              style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
            ),
            const SizedBox(height: 8),
            Text(
              _isRideMode
                  ? 'Earn money by providing rides'
                  : 'List your vehicle and start earning',
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: AppColors.textSecondaryLight,
                  ),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: ElevatedButton.icon(
                    onPressed: () {
                      if (_isRideMode) {
                        context.push('/rider/dashboard');
                      } else {
                        context.push('/vehicle/add');
                      }
                    },
                    icon: Icon(
                      _isRideMode ? Icons.local_taxi : Icons.add_circle_outline,
                    ),
                    label: Text(_isRideMode ? 'Start Driving' : 'Add Vehicle'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor:
                          _isRideMode ? AppColors.rideMode : AppColors.rentMode,
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                if (!_isRideMode)
                  OutlinedButton(
                    onPressed: () => context.push('/my-vehicles'),
                    child: const Text('My Vehicles'),
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildRecentActivity(BuildContext context) {
    // This would be populated from BLoC state
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Column(
        children: [
          RecentActivityCard(
            icon: Icons.local_taxi_rounded,
            title: 'Ride to MG Road',
            subtitle: 'Dec 25, 2024 • ₹152',
            status: 'Completed',
            statusColor: AppColors.success,
            onTap: () {},
          ),
          const SizedBox(height: 12),
          RecentActivityCard(
            icon: Icons.two_wheeler_rounded,
            title: 'Honda Activa - 4 hours',
            subtitle: 'Dec 24, 2024 • ₹204',
            status: 'Completed',
            statusColor: AppColors.success,
            onTap: () {},
          ),
        ],
      ),
    );
  }
}
