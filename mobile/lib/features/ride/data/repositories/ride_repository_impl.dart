import 'package:dartz/dartz.dart';

import '../../../../core/error/failures.dart';
import '../../domain/entities/ride_entity.dart';
import '../../domain/entities/ride_estimate.dart';
import '../../domain/entities/rider_entity.dart';
import '../../domain/repositories/ride_repository.dart';
import '../datasources/ride_remote_datasource.dart';

class RideRepositoryImpl implements RideRepository {
  final RideRemoteDataSource remoteDataSource;

  RideRepositoryImpl({required this.remoteDataSource});

  @override
  Future<Either<Failure, RideEstimate>> getRideEstimate({
    required double pickupLat,
    required double pickupLng,
    required double destinationLat,
    required double destinationLng,
  }) async {
    try {
      final estimate = await remoteDataSource.getRideEstimate(
        pickupLat: pickupLat,
        pickupLng: pickupLng,
        destinationLat: destinationLat,
        destinationLng: destinationLng,
      );
      return Right(estimate);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, List<RiderEntity>>> searchNearbyRiders({
    required double lat,
    required double lng,
  }) async {
    try {
      final riders = await remoteDataSource.searchNearbyRiders(
        lat: lat,
        lng: lng,
      );
      return Right(riders);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, RideEntity>> createRide({
    required String riderId,
    required double pickupLat,
    required double pickupLng,
    required double destinationLat,
    required double destinationLng,
    required double amount,
  }) async {
    try {
      final ride = await remoteDataSource.createRide({
        'riderId': riderId,
        'pickup': {'lat': pickupLat, 'lng': pickupLng},
        'destination': {'lat': destinationLat, 'lng': destinationLng},
        'amount': amount,
      });
      return Right(ride);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, RideEntity>> getRideById(String rideId) async {
    try {
      final ride = await remoteDataSource.getRideById(rideId);
      return Right(ride);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, RideEntity>> acceptRide(String rideId) async {
    try {
      final ride = await remoteDataSource.acceptRide(rideId);
      return Right(ride);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, RideEntity>> completeRide(String rideId) async {
    try {
      final ride = await remoteDataSource.completeRide(rideId);
      return Right(ride);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> updateRiderStatus(bool isOnline) async {
    try {
      await remoteDataSource.updateRiderStatus(isOnline);
      return const Right(null);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, List<RideEntity>>> getRideHistory({
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final rides =
          await remoteDataSource.getRideHistory(page: page, limit: limit);
      return Right(rides);
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }
}
