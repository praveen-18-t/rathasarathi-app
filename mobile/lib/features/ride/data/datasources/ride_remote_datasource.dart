import '../../../../core/network/api_client.dart';
import '../../domain/entities/ride_entity.dart';
import '../../domain/entities/ride_estimate.dart';
import '../../domain/entities/rider_entity.dart';

abstract class RideRemoteDataSource {
  Future<RideEstimate> getRideEstimate({
    required double pickupLat,
    required double pickupLng,
    required double destinationLat,
    required double destinationLng,
  });

  Future<List<RiderEntity>> searchNearbyRiders({
    required double lat,
    required double lng,
  });

  Future<RideEntity> createRide(Map<String, dynamic> data);
  Future<RideEntity> getRideById(String rideId);
  Future<RideEntity> acceptRide(String rideId);
  Future<RideEntity> completeRide(String rideId);
  Future<void> updateRiderStatus(bool isOnline);
  Future<List<RideEntity>> getRideHistory({int page = 1, int limit = 20});
}

class RideRemoteDataSourceImpl implements RideRemoteDataSource {
  final ApiClient apiClient;

  RideRemoteDataSourceImpl({required this.apiClient});

  @override
  Future<RideEstimate> getRideEstimate({
    required double pickupLat,
    required double pickupLng,
    required double destinationLat,
    required double destinationLng,
  }) async {
    final response = await apiClient.getRideEstimate({
      'pickupLat': pickupLat,
      'pickupLng': pickupLng,
      'destinationLat': destinationLat,
      'destinationLng': destinationLng,
    });
    return RideEstimate.fromJson(response.data);
  }

  @override
  Future<List<RiderEntity>> searchNearbyRiders({
    required double lat,
    required double lng,
  }) async {
    // Mock data for now - would be real API call
    return [
      RiderEntity(
        id: '1',
        name: 'Rajesh Kumar',
        phone: '+91 98765 43210',
        vehicleType: 'Bike',
        vehicleModel: 'Honda Activa',
        vehicleNumber: 'TS 09 AB 1234',
        rating: 4.8,
        totalRides: 256,
        distanceAway: 0.5,
        etaMinutes: 3,
        isOnline: true,
      ),
      RiderEntity(
        id: '2',
        name: 'Suresh Reddy',
        phone: '+91 87654 32109',
        vehicleType: 'Bike',
        vehicleModel: 'TVS Jupiter',
        vehicleNumber: 'TS 10 CD 5678',
        rating: 4.6,
        totalRides: 189,
        distanceAway: 0.8,
        etaMinutes: 5,
        isOnline: true,
      ),
    ];
  }

  @override
  Future<RideEntity> createRide(Map<String, dynamic> data) async {
    final response = await apiClient.createRide(data);
    return RideEntity.fromJson(response.data);
  }

  @override
  Future<RideEntity> getRideById(String rideId) async {
    final response = await apiClient.getRideById(rideId);
    return RideEntity.fromJson(response.data);
  }

  @override
  Future<RideEntity> acceptRide(String rideId) async {
    final response = await apiClient.acceptRide(rideId);
    return RideEntity.fromJson(response.data);
  }

  @override
  Future<RideEntity> completeRide(String rideId) async {
    final response = await apiClient.completeRide(rideId);
    return RideEntity.fromJson(response.data);
  }

  @override
  Future<void> updateRiderStatus(bool isOnline) async {
    await apiClient.updateRiderStatus(isOnline);
  }

  @override
  Future<List<RideEntity>> getRideHistory(
      {int page = 1, int limit = 20}) async {
    final response = await apiClient.getRideHistory(page: page, limit: limit);
    final List<dynamic> ridesJson = response.data['rides'];
    return ridesJson.map((json) => RideEntity.fromJson(json)).toList();
  }
}
