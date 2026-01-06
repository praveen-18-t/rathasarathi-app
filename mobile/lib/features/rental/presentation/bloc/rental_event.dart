import 'package:equatable/equatable.dart';

import '../../domain/entities/vehicle_entity.dart';

abstract class RentalEvent extends Equatable {
  const RentalEvent();

  @override
  List<Object?> get props => [];
}

class LoadAvailableVehiclesEvent extends RentalEvent {
  final VehicleType? vehicleType;
  final String? location;

  const LoadAvailableVehiclesEvent({
    this.vehicleType,
    this.location,
  });

  @override
  List<Object?> get props => [vehicleType, location];
}

/// Alias for LoadAvailableVehiclesEvent for simpler usage
class LoadVehiclesEvent extends RentalEvent {
  const LoadVehiclesEvent();
}

class LoadMyVehiclesEvent extends RentalEvent {
  const LoadMyVehiclesEvent();
}

class LoadVehicleDetailEvent extends RentalEvent {
  final String vehicleId;

  const LoadVehicleDetailEvent({required this.vehicleId});

  @override
  List<Object?> get props => [vehicleId];
}

class AddVehicleEvent extends RentalEvent {
  final String model;
  final VehicleType type;
  final double pricePerHour;
  final String description;
  final List<String> features;
  final List<String> images;
  final String location;

  const AddVehicleEvent({
    required this.model,
    required this.type,
    required this.pricePerHour,
    required this.description,
    required this.features,
    required this.images,
    required this.location,
  });

  @override
  List<Object?> get props =>
      [model, type, pricePerHour, description, features, images, location];
}

class UpdateVehicleEvent extends RentalEvent {
  final String vehicleId;
  final String? model;
  final double? pricePerHour;
  final String? description;
  final List<String>? features;

  const UpdateVehicleEvent({
    required this.vehicleId,
    this.model,
    this.pricePerHour,
    this.description,
    this.features,
  });

  @override
  List<Object?> get props =>
      [vehicleId, model, pricePerHour, description, features];
}

class DeleteVehicleEvent extends RentalEvent {
  final String vehicleId;

  const DeleteVehicleEvent({required this.vehicleId});

  @override
  List<Object?> get props => [vehicleId];
}

class ToggleVehicleStatusEvent extends RentalEvent {
  final String vehicleId;
  final bool isActive;

  const ToggleVehicleStatusEvent({
    required this.vehicleId,
    required this.isActive,
  });

  @override
  List<Object?> get props => [vehicleId, isActive];
}

class CreateRentalBookingEvent extends RentalEvent {
  final String vehicleId;
  final DateTime startTime;
  final int durationHours;
  final bool withHelmet;
  final bool withInsurance;
  final double totalAmount;

  const CreateRentalBookingEvent({
    required this.vehicleId,
    required this.startTime,
    required this.durationHours,
    required this.withHelmet,
    required this.withInsurance,
    required this.totalAmount,
  });

  @override
  List<Object?> get props => [
        vehicleId,
        startTime,
        durationHours,
        withHelmet,
        withInsurance,
        totalAmount,
      ];
}

class LoadMyRentalsEvent extends RentalEvent {
  final bool asOwner;

  const LoadMyRentalsEvent({this.asOwner = false});

  @override
  List<Object?> get props => [asOwner];
}

class LoadRentalDetailEvent extends RentalEvent {
  final String rentalId;

  const LoadRentalDetailEvent({required this.rentalId});

  @override
  List<Object?> get props => [rentalId];
}

class CancelRentalEvent extends RentalEvent {
  final String rentalId;

  const CancelRentalEvent({required this.rentalId});

  @override
  List<Object?> get props => [rentalId];
}

class FilterVehiclesEvent extends RentalEvent {
  final VehicleType? vehicleType;
  final String? type;
  final double? minPrice;
  final double? maxPrice;
  final String? location;

  const FilterVehiclesEvent({
    this.vehicleType,
    this.type,
    this.minPrice,
    this.maxPrice,
    this.location,
  });

  @override
  List<Object?> get props => [vehicleType, type, minPrice, maxPrice, location];
}

class SearchVehiclesEvent extends RentalEvent {
  final String query;

  const SearchVehiclesEvent({required this.query});

  @override
  List<Object?> get props => [query];
}
