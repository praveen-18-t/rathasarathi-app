import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/theme/app_theme.dart';
import '../bloc/rental_bloc.dart';
import '../bloc/rental_event.dart';
import '../bloc/rental_state.dart';
import '../widgets/my_vehicle_card.dart';

class MyVehiclesPage extends StatefulWidget {
  const MyVehiclesPage({super.key});

  @override
  State<MyVehiclesPage> createState() => _MyVehiclesPageState();
}

class _MyVehiclesPageState extends State<MyVehiclesPage> {
  @override
  void initState() {
    super.initState();
    context.read<RentalBloc>().add(const LoadMyVehiclesEvent());
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.pop(),
        ),
        title: const Text('My Vehicles'),
        actions: [
          IconButton(
            icon: Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: AppColors.rentMode.withOpacity(0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Icon(Icons.add, color: AppColors.rentMode),
            ),
            onPressed: () => context.push('/vehicle/add'),
          ),
        ],
      ),
      body: BlocBuilder<RentalBloc, RentalState>(
        builder: (context, state) {
          if (state is RentalLoadingState) {
            return const Center(child: CircularProgressIndicator());
          }

          if (state is MyVehiclesLoadedState) {
            if (state.vehicles.isEmpty) {
              return _buildEmptyState(context);
            }

            return RefreshIndicator(
              onRefresh: () async {
                context.read<RentalBloc>().add(const LoadMyVehiclesEvent());
              },
              child: ListView.builder(
                padding: const EdgeInsets.all(16),
                itemCount: state.vehicles.length,
                itemBuilder: (context, index) {
                  final vehicle = state.vehicles[index];
                  return MyVehicleCard(
                    vehicle: vehicle,
                    onEdit: () {
                      // Navigate to edit vehicle
                    },
                    onToggleStatus: () {
                      context.read<RentalBloc>().add(ToggleVehicleStatusEvent(
                            vehicleId: vehicle.id,
                            isActive: !vehicle.isActive,
                          ));
                    },
                    onDelete: () {
                      _showDeleteConfirmation(context, vehicle.id);
                    },
                  );
                },
              ),
            );
          }

          if (state is RentalErrorState) {
            return Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.error_outline,
                      size: 64, color: AppColors.error),
                  const SizedBox(height: 16),
                  Text(state.message),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: () {
                      context
                          .read<RentalBloc>()
                          .add(const LoadMyVehiclesEvent());
                    },
                    child: const Text('Retry'),
                  ),
                ],
              ),
            );
          }

          return const SizedBox.shrink();
        },
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => context.push('/vehicle/add'),
        backgroundColor: AppColors.rentMode,
        icon: const Icon(Icons.add),
        label: const Text('Add Vehicle'),
      ),
    );
  }

  Widget _buildEmptyState(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: AppColors.rentMode.withOpacity(0.1),
                shape: BoxShape.circle,
              ),
              child: Icon(
                Icons.two_wheeler,
                size: 64,
                color: AppColors.rentMode.withOpacity(0.5),
              ),
            ),
            const SizedBox(height: 24),
            Text(
              'No vehicles added yet',
              style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
            ),
            const SizedBox(height: 8),
            Text(
              'Start earning by listing your vehicle for rent',
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: AppColors.textSecondaryLight,
                  ),
            ),
            const SizedBox(height: 32),
            ElevatedButton.icon(
              onPressed: () => context.push('/vehicle/add'),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.rentMode,
                padding:
                    const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
              ),
              icon: const Icon(Icons.add),
              label: const Text('Add Your First Vehicle'),
            ),
          ],
        ),
      ),
    );
  }

  void _showDeleteConfirmation(BuildContext context, String vehicleId) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Vehicle?'),
        content: const Text(
          'Are you sure you want to delete this vehicle? This action cannot be undone.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              context
                  .read<RentalBloc>()
                  .add(DeleteVehicleEvent(vehicleId: vehicleId));
            },
            child:
                const Text('Delete', style: TextStyle(color: AppColors.error)),
          ),
        ],
      ),
    );
  }
}
