import 'package:dartz/dartz.dart';

import '../../../../core/error/failures.dart';
import '../entities/rental_entity.dart';
import '../entities/vehicle_entity.dart';

abstract class RentalRepository {
  // Vehicle operations
  Future<Either<Failure, List<VehicleEntity>>> getAvailableVehicles({
    VehicleType? type,
    double? minPrice,
    double? maxPrice,
    String? location,
  });

  Future<Either<Failure, List<VehicleEntity>>> getMyVehicles();

  Future<Either<Failure, VehicleEntity>> getVehicleById(String vehicleId);

  Future<Either<Failure, List<VehicleEntity>>> searchVehicles(String query);

  Future<Either<Failure, VehicleEntity>> addVehicle({
    required String model,
    required VehicleType type,
    required double pricePerHour,
    required String description,
    required List<String> features,
    required List<String> images,
    required String location,
  });

  Future<Either<Failure, VehicleEntity>> updateVehicle({
    required String vehicleId,
    String? model,
    double? pricePerHour,
    String? description,
    List<String>? features,
  });

  Future<Either<Failure, void>> deleteVehicle(String vehicleId);

  Future<Either<Failure, VehicleEntity>> toggleVehicleStatus({
    required String vehicleId,
    required bool isActive,
  });

  // Rental operations
  Future<Either<Failure, RentalEntity>> createRental({
    required String vehicleId,
    required DateTime startTime,
    required int durationHours,
    required bool withHelmet,
    required bool withInsurance,
    required double totalAmount,
  });

  Future<Either<Failure, List<RentalEntity>>> getMyRentals({
    bool asOwner = false,
  });

  Future<Either<Failure, RentalEntity>> getRentalById(String rentalId);

  Future<Either<Failure, void>> cancelRental(String rentalId);

  Future<Either<Failure, RentalEntity>> confirmRental(String rentalId);

  Future<Either<Failure, RentalEntity>> startRental({
    required String rentalId,
    required String otp,
  });

  Future<Either<Failure, RentalEntity>> completeRental(String rentalId);
}
