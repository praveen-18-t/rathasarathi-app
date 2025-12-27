import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:geolocator/geolocator.dart';

import '../../../../core/theme/app_theme.dart';
import '../bloc/ride_bloc.dart';
import '../bloc/ride_event.dart';
import '../bloc/ride_state.dart';
import '../widgets/location_search_field.dart';
import '../widgets/ride_estimate_card.dart';
import '../widgets/rider_selection_card.dart';

class RideBookingPage extends StatefulWidget {
  const RideBookingPage({super.key});

  @override
  State<RideBookingPage> createState() => _RideBookingPageState();
}

class _RideBookingPageState extends State<RideBookingPage> {
  GoogleMapController? _mapController;
  final TextEditingController _pickupController = TextEditingController();
  final TextEditingController _destinationController = TextEditingController();

  LatLng? _currentLocation;
  LatLng? _pickupLocation;
  LatLng? _destinationLocation;
  Set<Marker> _markers = {};
  Set<Polyline> _polylines = {};

  bool _showEstimate = false;

  @override
  void initState() {
    super.initState();
    _getCurrentLocation();
  }

  Future<void> _getCurrentLocation() async {
    try {
      Position position = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
      );
      setState(() {
        _currentLocation = LatLng(position.latitude, position.longitude);
        _pickupLocation = _currentLocation;
        _pickupController.text = 'Current Location';
      });
      _updateMarkers();
    } catch (e) {
      // Handle error
    }
  }

  void _updateMarkers() {
    final markers = <Marker>{};

    if (_pickupLocation != null) {
      markers.add(Marker(
        markerId: const MarkerId('pickup'),
        position: _pickupLocation!,
        icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueGreen),
        infoWindow: const InfoWindow(title: 'Pickup'),
      ));
    }

    if (_destinationLocation != null) {
      markers.add(Marker(
        markerId: const MarkerId('destination'),
        position: _destinationLocation!,
        icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueRed),
        infoWindow: const InfoWindow(title: 'Destination'),
      ));
    }

    setState(() => _markers = markers);
  }

  void _onDestinationSelected(LatLng location, String address) {
    setState(() {
      _destinationLocation = location;
      _destinationController.text = address;
      _showEstimate = true;
    });
    _updateMarkers();
    _fitBounds();

    // Get ride estimate
    if (_pickupLocation != null) {
      context.read<RideBloc>().add(GetRideEstimateEvent(
            pickupLat: _pickupLocation!.latitude,
            pickupLng: _pickupLocation!.longitude,
            destinationLat: location.latitude,
            destinationLng: location.longitude,
          ));
    }
  }

  void _fitBounds() {
    if (_pickupLocation != null &&
        _destinationLocation != null &&
        _mapController != null) {
      final bounds = LatLngBounds(
        southwest: LatLng(
          _pickupLocation!.latitude < _destinationLocation!.latitude
              ? _pickupLocation!.latitude
              : _destinationLocation!.latitude,
          _pickupLocation!.longitude < _destinationLocation!.longitude
              ? _pickupLocation!.longitude
              : _destinationLocation!.longitude,
        ),
        northeast: LatLng(
          _pickupLocation!.latitude > _destinationLocation!.latitude
              ? _pickupLocation!.latitude
              : _destinationLocation!.latitude,
          _pickupLocation!.longitude > _destinationLocation!.longitude
              ? _pickupLocation!.longitude
              : _destinationLocation!.longitude,
        ),
      );
      _mapController!.animateCamera(CameraUpdate.newLatLngBounds(bounds, 100));
    }
  }

  @override
  void dispose() {
    _pickupController.dispose();
    _destinationController.dispose();
    _mapController?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          // Map
          GoogleMap(
            initialCameraPosition: CameraPosition(
              target: _currentLocation ?? const LatLng(17.3850, 78.4867),
              zoom: 15,
            ),
            onMapCreated: (controller) => _mapController = controller,
            markers: _markers,
            polylines: _polylines,
            myLocationEnabled: true,
            myLocationButtonEnabled: false,
            zoomControlsEnabled: false,
          ),

          // Top Section
          SafeArea(
            child: Column(
              children: [
                // Back Button & Location Fields
                Container(
                  margin: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: Theme.of(context).colorScheme.surface,
                    borderRadius: BorderRadius.circular(16),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withOpacity(0.1),
                        blurRadius: 10,
                        offset: const Offset(0, 4),
                      ),
                    ],
                  ),
                  child: Column(
                    children: [
                      // Header
                      Padding(
                        padding: const EdgeInsets.all(16),
                        child: Row(
                          children: [
                            InkWell(
                              onTap: () => context.pop(),
                              borderRadius: BorderRadius.circular(12),
                              child: Container(
                                padding: const EdgeInsets.all(8),
                                decoration: BoxDecoration(
                                  color: AppColors.primary.withOpacity(0.1),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: const Icon(
                                  Icons.arrow_back,
                                  color: AppColors.primary,
                                ),
                              ),
                            ),
                            const SizedBox(width: 16),
                            Text(
                              'Book a Ride',
                              style: Theme.of(context)
                                  .textTheme
                                  .titleLarge
                                  ?.copyWith(
                                    fontWeight: FontWeight.bold,
                                  ),
                            ),
                          ],
                        ),
                      ),
                      const Divider(height: 1),
                      // Location Fields
                      Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          children: [
                            LocationSearchField(
                              controller: _pickupController,
                              hintText: 'Pickup Location',
                              prefixIcon: Icons.radio_button_checked,
                              prefixColor: AppColors.success,
                              onLocationSelected: (location, address) {
                                setState(() {
                                  _pickupLocation = location;
                                  _pickupController.text = address;
                                });
                                _updateMarkers();
                              },
                            ),
                            const SizedBox(height: 12),
                            LocationSearchField(
                              controller: _destinationController,
                              hintText: 'Where to?',
                              prefixIcon: Icons.location_on,
                              prefixColor: AppColors.error,
                              onLocationSelected: _onDestinationSelected,
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // Bottom Section - Ride Estimate
          if (_showEstimate)
            Positioned(
              left: 0,
              right: 0,
              bottom: 0,
              child: BlocBuilder<RideBloc, RideState>(
                builder: (context, state) {
                  if (state is RideEstimateLoadedState) {
                    return RideEstimateCard(
                      estimate: state.estimate,
                      onConfirm: () {
                        // Navigate to rider selection
                        context.read<RideBloc>().add(SearchRidersEvent(
                              pickupLat: _pickupLocation!.latitude,
                              pickupLng: _pickupLocation!.longitude,
                            ));
                      },
                    );
                  } else if (state is RideLoadingState) {
                    return Container(
                      padding: const EdgeInsets.all(24),
                      decoration: BoxDecoration(
                        color: Theme.of(context).colorScheme.surface,
                        borderRadius: const BorderRadius.vertical(
                          top: Radius.circular(24),
                        ),
                      ),
                      child: const Center(
                        child: CircularProgressIndicator(),
                      ),
                    );
                  } else if (state is RidersFoundState) {
                    return RiderSelectionCard(
                      riders: state.riders,
                      estimate: state.estimate,
                      onRiderSelected: (rider) {
                        // Create ride booking
                        context.push('/payment', extra: {
                          'type': 'ride',
                          'riderId': rider.id,
                          'amount': state.estimate.totalAmount,
                          'pickupLat': _pickupLocation!.latitude,
                          'pickupLng': _pickupLocation!.longitude,
                          'destinationLat': _destinationLocation!.latitude,
                          'destinationLng': _destinationLocation!.longitude,
                        });
                      },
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
}
