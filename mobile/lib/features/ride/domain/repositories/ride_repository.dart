import 'package:dartz/dartz.dart';

import '../../../../core/error/failures.dart';
import '../entities/ride_entity.dart';
import '../entities/ride_estimate.dart';
import '../entities/rider_entity.dart';

abstract class RideRepository {
  Future<Either<Failure, RideEstimate>> getRideEstimate({
    required double pickupLat,
    required double pickupLng,
    required double destinationLat,
    required double destinationLng,
  });

  Future<Either<Failure, List<RiderEntity>>> searchNearbyRiders({
    required double lat,
    required double lng,
  });

  Future<Either<Failure, RideEntity>> createRide({
    required String riderId,
    required double pickupLat,
    required double pickupLng,
    required double destinationLat,
    required double destinationLng,
    required double amount,
  });

  Future<Either<Failure, RideEntity>> getRideById(String rideId);

  Future<Either<Failure, RideEntity>> acceptRide(String rideId);

  Future<Either<Failure, RideEntity>> completeRide(String rideId);

  Future<Either<Failure, void>> updateRiderStatus(bool isOnline);

  Future<Either<Failure, List<RideEntity>>> getRideHistory({
    int page = 1,
    int limit = 20,
  });
}
