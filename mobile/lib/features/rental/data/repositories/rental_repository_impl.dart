import 'package:dartz/dartz.dart';

import '../../../../core/error/failures.dart';
import '../../domain/entities/rental_entity.dart';
import '../../domain/entities/vehicle_entity.dart';
import '../../domain/repositories/rental_repository.dart';
import '../datasources/rental_remote_datasource.dart';

class RentalRepositoryImpl implements RentalRepository {
  final RentalRemoteDataSource _remoteDataSource;

  RentalRepositoryImpl({required RentalRemoteDataSource remoteDataSource})
      : _remoteDataSource = remoteDataSource;

  @override
  Future<Either<Failure, List<VehicleEntity>>> getAvailableVehicles({
    VehicleType? type,
    double? minPrice,
    double? maxPrice,
    String? location,
  }) async {
    try {
      final vehicles = await _remoteDataSource.getAvailableVehicles(
        type: type,
        minPrice: minPrice,
        maxPrice: maxPrice,
        location: location,
      );
      return Right(vehicles);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, List<VehicleEntity>>> getMyVehicles() async {
    try {
      final vehicles = await _remoteDataSource.getMyVehicles();
      return Right(vehicles);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, VehicleEntity>> getVehicleById(
      String vehicleId) async {
    try {
      final vehicle = await _remoteDataSource.getVehicleById(vehicleId);
      return Right(vehicle);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, List<VehicleEntity>>> searchVehicles(
      String query) async {
    try {
      final vehicles = await _remoteDataSource.searchVehicles(query);
      return Right(vehicles);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, VehicleEntity>> addVehicle({
    required String model,
    required VehicleType type,
    required double pricePerHour,
    required String description,
    required List<String> features,
    required List<String> images,
    required String location,
  }) async {
    try {
      final vehicle = await _remoteDataSource.addVehicle(
        model: model,
        type: type,
        pricePerHour: pricePerHour,
        description: description,
        features: features,
        images: images,
        location: location,
      );
      return Right(vehicle);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, VehicleEntity>> updateVehicle({
    required String vehicleId,
    String? model,
    double? pricePerHour,
    String? description,
    List<String>? features,
  }) async {
    try {
      final vehicle = await _remoteDataSource.updateVehicle(
        vehicleId: vehicleId,
        model: model,
        pricePerHour: pricePerHour,
        description: description,
        features: features,
      );
      return Right(vehicle);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> deleteVehicle(String vehicleId) async {
    try {
      await _remoteDataSource.deleteVehicle(vehicleId);
      return const Right(null);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, VehicleEntity>> toggleVehicleStatus({
    required String vehicleId,
    required bool isActive,
  }) async {
    try {
      final vehicle = await _remoteDataSource.toggleVehicleStatus(
        vehicleId: vehicleId,
        isActive: isActive,
      );
      return Right(vehicle);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, RentalEntity>> createRental({
    required String vehicleId,
    required DateTime startTime,
    required int durationHours,
    required bool withHelmet,
    required bool withInsurance,
    required double totalAmount,
  }) async {
    try {
      final rental = await _remoteDataSource.createRental(
        vehicleId: vehicleId,
        startTime: startTime,
        durationHours: durationHours,
        withHelmet: withHelmet,
        withInsurance: withInsurance,
        totalAmount: totalAmount,
      );
      return Right(rental);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, List<RentalEntity>>> getMyRentals({
    bool asOwner = false,
  }) async {
    try {
      final rentals = await _remoteDataSource.getMyRentals(asOwner: asOwner);
      return Right(rentals);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, RentalEntity>> getRentalById(String rentalId) async {
    try {
      final rental = await _remoteDataSource.getRentalById(rentalId);
      return Right(rental);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> cancelRental(String rentalId) async {
    try {
      await _remoteDataSource.cancelRental(rentalId);
      return const Right(null);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, RentalEntity>> confirmRental(String rentalId) async {
    try {
      final rental = await _remoteDataSource.confirmRental(rentalId);
      return Right(rental);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, RentalEntity>> startRental({
    required String rentalId,
    required String otp,
  }) async {
    try {
      final rental = await _remoteDataSource.startRental(
        rentalId: rentalId,
        otp: otp,
      );
      return Right(rental);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, RentalEntity>> completeRental(String rentalId) async {
    try {
      final rental = await _remoteDataSource.completeRental(rentalId);
      return Right(rental);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }
}
