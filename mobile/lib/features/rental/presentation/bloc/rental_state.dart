import 'package:equatable/equatable.dart';

import '../../domain/entities/rental_entity.dart';
import '../../domain/entities/vehicle_entity.dart';

abstract class RentalState extends Equatable {
  const RentalState();

  @override
  List<Object?> get props => [];
}

class RentalInitialState extends RentalState {}

class RentalLoadingState extends RentalState {}

class RentalErrorState extends RentalState {
  final String message;

  const RentalErrorState({required this.message});

  @override
  List<Object?> get props => [message];
}

class AvailableVehiclesLoadedState extends RentalState {
  final List<VehicleEntity> vehicles;

  const AvailableVehiclesLoadedState({required this.vehicles});

  @override
  List<Object?> get props => [vehicles];
}

/// Alias for AvailableVehiclesLoadedState for simpler usage
typedef VehiclesLoadedState = AvailableVehiclesLoadedState;

class MyVehiclesLoadedState extends RentalState {
  final List<VehicleEntity> vehicles;

  const MyVehiclesLoadedState({required this.vehicles});

  @override
  List<Object?> get props => [vehicles];
}

class VehicleDetailLoadedState extends RentalState {
  final VehicleEntity vehicle;

  const VehicleDetailLoadedState({required this.vehicle});

  @override
  List<Object?> get props => [vehicle];
}

class VehicleAddedState extends RentalState {
  final VehicleEntity vehicle;

  const VehicleAddedState({required this.vehicle});

  @override
  List<Object?> get props => [vehicle];
}

class VehicleUpdatedState extends RentalState {
  final VehicleEntity vehicle;

  const VehicleUpdatedState({required this.vehicle});

  @override
  List<Object?> get props => [vehicle];
}

class VehicleDeletedState extends RentalState {
  final String vehicleId;

  const VehicleDeletedState({required this.vehicleId});

  @override
  List<Object?> get props => [vehicleId];
}

class RentalBookingCreatedState extends RentalState {
  final RentalEntity rental;

  const RentalBookingCreatedState({required this.rental});

  @override
  List<Object?> get props => [rental];
}

class MyRentalsLoadedState extends RentalState {
  final List<RentalEntity> rentals;

  const MyRentalsLoadedState({required this.rentals});

  @override
  List<Object?> get props => [rentals];
}

class RentalDetailLoadedState extends RentalState {
  final RentalEntity rental;

  const RentalDetailLoadedState({required this.rental});

  @override
  List<Object?> get props => [rental];
}

class RentalCancelledState extends RentalState {
  final String rentalId;

  const RentalCancelledState({required this.rentalId});

  @override
  List<Object?> get props => [rentalId];
}
