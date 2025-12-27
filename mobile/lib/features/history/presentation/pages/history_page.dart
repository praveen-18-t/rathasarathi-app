import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../rental/domain/entities/rental_entity.dart';
import '../../../rental/domain/entities/vehicle_entity.dart';
import '../../../ride/domain/entities/ride_entity.dart';

class HistoryPage extends StatefulWidget {
  const HistoryPage({super.key});

  @override
  State<HistoryPage> createState() => _HistoryPageState();
}

class _HistoryPageState extends State<HistoryPage>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  // Mock data for history
  final List<RideEntity> _mockRides = [
    RideEntity(
      id: 'r1',
      passengerId: 'user1',
      riderId: 'rider1',
      riderName: 'Ajay Kumar',
      riderPhone: '+919876543210',
      riderPhoto:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
      riderRating: 4.8,
      vehicleNumber: 'KA 01 AB 1234',
      vehicleModel: 'Honda Activa',
      pickupAddress: 'Koramangala, Bangalore',
      pickupLatitude: 12.9352,
      pickupLongitude: 77.6245,
      dropAddress: 'Indiranagar, Bangalore',
      dropLatitude: 12.9784,
      dropLongitude: 77.6408,
      distance: 5.2,
      duration: 18,
      fare: 85,
      status: RideStatus.completed,
      createdAt: DateTime.now().subtract(const Duration(days: 1)),
      completedAt: DateTime.now().subtract(const Duration(days: 1)),
    ),
    RideEntity(
      id: 'r2',
      passengerId: 'user1',
      riderId: 'rider2',
      riderName: 'Priya Sharma',
      riderPhone: '+919876543211',
      riderPhoto:
          'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
      riderRating: 4.9,
      vehicleNumber: 'KA 02 CD 5678',
      vehicleModel: 'TVS Jupiter',
      pickupAddress: 'Whitefield, Bangalore',
      pickupLatitude: 12.9698,
      pickupLongitude: 77.7500,
      dropAddress: 'MG Road, Bangalore',
      dropLatitude: 12.9756,
      dropLongitude: 77.6066,
      distance: 12.8,
      duration: 42,
      fare: 180,
      status: RideStatus.completed,
      createdAt: DateTime.now().subtract(const Duration(days: 3)),
      completedAt: DateTime.now().subtract(const Duration(days: 3)),
    ),
  ];

  final List<RentalEntity> _mockRentals = [
    RentalEntity(
      id: 'rent1',
      vehicleId: 'v1',
      vehicleModel: 'Honda Activa 6G',
      vehicleType: VehicleType.scooter,
      vehicleImage:
          'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400',
      renterId: 'user1',
      renterName: 'Current User',
      renterPhone: '+919876543200',
      ownerId: 'owner1',
      ownerName: 'Rahul Kumar',
      ownerPhone: '+919876543210',
      startTime: DateTime.now().subtract(const Duration(days: 5)),
      endTime: DateTime.now()
          .subtract(const Duration(days: 5))
          .add(const Duration(hours: 4)),
      durationHours: 4,
      basePrice: 200,
      helmetPrice: 50,
      insurancePrice: 80,
      platformFee: 6.6,
      totalAmount: 336.6,
      ownerEarnings: 330,
      withHelmet: true,
      withInsurance: true,
      status: RentalStatus.completed,
      pickupLocation: 'Koramangala, Bangalore',
      createdAt: DateTime.now().subtract(const Duration(days: 5)),
      updatedAt: DateTime.now().subtract(const Duration(days: 5)),
    ),
  ];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('History'),
        bottom: TabBar(
          controller: _tabController,
          labelColor: AppColors.primary,
          unselectedLabelColor: AppColors.textSecondaryLight,
          indicatorColor: AppColors.primary,
          tabs: const [
            Tab(text: 'Rides'),
            Tab(text: 'Rentals'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildRidesHistory(),
          _buildRentalsHistory(),
        ],
      ),
    );
  }

  Widget _buildRidesHistory() {
    if (_mockRides.isEmpty) {
      return _buildEmptyState(
        icon: Icons.directions_bike,
        title: 'No rides yet',
        subtitle: 'Your ride history will appear here',
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _mockRides.length,
      itemBuilder: (context, index) {
        final ride = _mockRides[index];
        return _buildRideCard(ride);
      },
    );
  }

  Widget _buildRentalsHistory() {
    if (_mockRentals.isEmpty) {
      return _buildEmptyState(
        icon: Icons.two_wheeler,
        title: 'No rentals yet',
        subtitle: 'Your rental history will appear here',
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _mockRentals.length,
      itemBuilder: (context, index) {
        final rental = _mockRentals[index];
        return _buildRentalCard(rental);
      },
    );
  }

  Widget _buildRideCard(RideEntity ride) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        color: Theme.of(context).cardColor,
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
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                // Date and Status
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      DateFormat('MMM dd, yyyy • hh:mm a')
                          .format(ride.createdAt),
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: AppColors.textSecondaryLight,
                          ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: _getStatusColor(ride.status).withOpacity(0.1),
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        ride.status.name.toUpperCase(),
                        style: TextStyle(
                          color: _getStatusColor(ride.status),
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),

                // Route
                Row(
                  children: [
                    Column(
                      children: [
                        Container(
                          width: 12,
                          height: 12,
                          decoration: BoxDecoration(
                            color: AppColors.success,
                            shape: BoxShape.circle,
                            border: Border.all(color: Colors.white, width: 2),
                          ),
                        ),
                        Container(
                          width: 2,
                          height: 30,
                          color: Colors.grey.withOpacity(0.3),
                        ),
                        Container(
                          width: 12,
                          height: 12,
                          decoration: BoxDecoration(
                            color: AppColors.error,
                            shape: BoxShape.circle,
                            border: Border.all(color: Colors.white, width: 2),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            ride.pickupAddress,
                            style: Theme.of(context)
                                .textTheme
                                .bodyMedium
                                ?.copyWith(
                                  fontWeight: FontWeight.w500,
                                ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: 20),
                          Text(
                            ride.dropAddress,
                            style: Theme.of(context)
                                .textTheme
                                .bodyMedium
                                ?.copyWith(
                                  fontWeight: FontWeight.w500,
                                ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),

          // Footer
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.grey.withOpacity(0.05),
              borderRadius: const BorderRadius.only(
                bottomLeft: Radius.circular(16),
                bottomRight: Radius.circular(16),
              ),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    CircleAvatar(
                      radius: 16,
                      backgroundImage: NetworkImage(ride.riderPhoto ?? ''),
                      onBackgroundImageError: (_, __) {},
                      child: ride.riderPhoto == null
                          ? const Icon(Icons.person, size: 16)
                          : null,
                    ),
                    const SizedBox(width: 8),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          ride.riderName ?? 'Unknown',
                          style:
                              Theme.of(context).textTheme.bodySmall?.copyWith(
                                    fontWeight: FontWeight.w600,
                                  ),
                        ),
                        Text(
                          '${ride.distance.toStringAsFixed(1)} km • ${ride.duration} min',
                          style:
                              Theme.of(context).textTheme.bodySmall?.copyWith(
                                    color: AppColors.textSecondaryLight,
                                    fontSize: 10,
                                  ),
                        ),
                      ],
                    ),
                  ],
                ),
                Text(
                  '₹${ride.fare.toStringAsFixed(0)}',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                        color: AppColors.primary,
                      ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildRentalCard(RentalEntity rental) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        color: Theme.of(context).cardColor,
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
        children: [
          Row(
            children: [
              ClipRRect(
                borderRadius: const BorderRadius.only(
                  topLeft: Radius.circular(16),
                ),
                child: Image.network(
                  rental.vehicleImage,
                  width: 100,
                  height: 100,
                  fit: BoxFit.cover,
                  errorBuilder: (context, error, stackTrace) {
                    return Container(
                      width: 100,
                      height: 100,
                      color: Colors.grey[300],
                      child: const Icon(Icons.two_wheeler, size: 40),
                    );
                  },
                ),
              ),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.all(12),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text(
                              rental.vehicleModel,
                              style: Theme.of(context)
                                  .textTheme
                                  .titleMedium
                                  ?.copyWith(
                                    fontWeight: FontWeight.bold,
                                  ),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: _getRentalStatusColor(rental.status)
                                  .withOpacity(0.1),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: Text(
                              rental.statusDisplayName,
                              style: TextStyle(
                                color: _getRentalStatusColor(rental.status),
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(
                        DateFormat('MMM dd, yyyy').format(rental.startTime),
                        style: Theme.of(context).textTheme.bodySmall?.copyWith(
                              color: AppColors.textSecondaryLight,
                            ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '${rental.durationHours} hours • From ${rental.ownerName}',
                        style: Theme.of(context).textTheme.bodySmall?.copyWith(
                              color: AppColors.textSecondaryLight,
                            ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: Colors.grey.withOpacity(0.05),
              borderRadius: const BorderRadius.only(
                bottomLeft: Radius.circular(16),
                bottomRight: Radius.circular(16),
              ),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    const Icon(Icons.location_on,
                        size: 14, color: AppColors.textSecondaryLight),
                    const SizedBox(width: 4),
                    Text(
                      rental.pickupLocation ?? 'N/A',
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: AppColors.textSecondaryLight,
                          ),
                    ),
                  ],
                ),
                Text(
                  '₹${rental.totalAmount.toStringAsFixed(0)}',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                        color: AppColors.rentMode,
                      ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyState({
    required IconData icon,
    required String title,
    required String subtitle,
  }) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: AppColors.primary.withOpacity(0.1),
              shape: BoxShape.circle,
            ),
            child: Icon(
              icon,
              size: 64,
              color: AppColors.primary.withOpacity(0.5),
            ),
          ),
          const SizedBox(height: 24),
          Text(
            title,
            style: Theme.of(context).textTheme.titleLarge?.copyWith(
                  fontWeight: FontWeight.bold,
                ),
          ),
          const SizedBox(height: 8),
          Text(
            subtitle,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: AppColors.textSecondaryLight,
                ),
          ),
        ],
      ),
    );
  }

  Color _getStatusColor(RideStatus status) {
    switch (status) {
      case RideStatus.completed:
        return AppColors.success;
      case RideStatus.cancelled:
        return AppColors.error;
      case RideStatus.inProgress:
        return AppColors.primary;
      default:
        return AppColors.textSecondaryLight;
    }
  }

  Color _getRentalStatusColor(RentalStatus status) {
    switch (status) {
      case RentalStatus.completed:
        return AppColors.success;
      case RentalStatus.cancelled:
        return AppColors.error;
      case RentalStatus.active:
        return AppColors.primary;
      case RentalStatus.confirmed:
        return AppColors.rentMode;
      default:
        return AppColors.textSecondaryLight;
    }
  }
}
