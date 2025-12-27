import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/theme/app_theme.dart';
import '../bloc/rental_bloc.dart';
import '../bloc/rental_event.dart';
import '../bloc/rental_state.dart';
import '../widgets/vehicle_card.dart';
import '../widgets/vehicle_filter_chip.dart';

class VehicleListingPage extends StatefulWidget {
  const VehicleListingPage({super.key});

  @override
  State<VehicleListingPage> createState() => _VehicleListingPageState();
}

class _VehicleListingPageState extends State<VehicleListingPage> {
  String _selectedType = 'All';
  final List<String> _vehicleTypes = ['All', 'Bike', 'Scooter', 'Car'];

  @override
  void initState() {
    super.initState();
    context.read<RentalBloc>().add(const LoadVehiclesEvent());
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.pop(),
        ),
        title: const Text('Rent a Vehicle'),
        actions: [
          IconButton(
            icon: const Icon(Icons.filter_list),
            onPressed: () => _showFilterBottomSheet(context),
          ),
        ],
      ),
      body: Column(
        children: [
          // Filter Chips
          Container(
            height: 50,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: _vehicleTypes.length,
              separatorBuilder: (_, __) => const SizedBox(width: 8),
              itemBuilder: (context, index) {
                final type = _vehicleTypes[index];
                return VehicleFilterChip(
                  label: type,
                  isSelected: _selectedType == type,
                  onTap: () {
                    setState(() => _selectedType = type);
                    context.read<RentalBloc>().add(FilterVehiclesEvent(
                          type: type == 'All' ? null : type,
                        ));
                  },
                );
              },
            ),
          ),

          const SizedBox(height: 16),

          // Vehicle List
          Expanded(
            child: BlocBuilder<RentalBloc, RentalState>(
              builder: (context, state) {
                if (state is RentalLoadingState) {
                  return const Center(child: CircularProgressIndicator());
                }

                if (state is VehiclesLoadedState) {
                  if (state.vehicles.isEmpty) {
                    return _buildEmptyState(context);
                  }

                  return RefreshIndicator(
                    onRefresh: () async {
                      context.read<RentalBloc>().add(const LoadVehiclesEvent());
                    },
                    child: ListView.builder(
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      itemCount: state.vehicles.length,
                      itemBuilder: (context, index) {
                        final vehicle = state.vehicles[index];
                        return VehicleCard(
                          vehicle: vehicle,
                          onTap: () => context.push('/vehicle/${vehicle.id}'),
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
                                .add(const LoadVehiclesEvent());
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
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyState(BuildContext context) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.two_wheeler_outlined,
            size: 80,
            color: AppColors.textSecondaryLight.withOpacity(0.5),
          ),
          const SizedBox(height: 16),
          Text(
            'No vehicles available',
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 8),
          Text(
            'Check back later for new listings',
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: AppColors.textSecondaryLight,
                ),
          ),
        ],
      ),
    );
  }

  void _showFilterBottomSheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (context) => Container(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Filter Vehicles',
              style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
            ),
            const SizedBox(height: 24),
            Text(
              'Price Range (per hour)',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 8),
            RangeSlider(
              values: const RangeValues(0, 500),
              max: 500,
              divisions: 10,
              labels: const RangeLabels('₹0', '₹500'),
              onChanged: (values) {},
            ),
            const SizedBox(height: 16),
            Text(
              'Rating',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                for (int i = 1; i <= 5; i++)
                  Expanded(
                    child: FilterChip(
                      label: Text('$i★'),
                      selected: false,
                      onSelected: (selected) {},
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('Apply Filters'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
