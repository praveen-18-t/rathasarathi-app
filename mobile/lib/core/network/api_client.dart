import 'package:dio/dio.dart';
import '../config/app_config.dart';

class ApiClient {
  final Dio _dio;

  ApiClient(this._dio);

  // Auth
  Future<Response> verifyOtp(Map<String, dynamic> data) async {
    return _dio.post(ApiEndpoints.verifyOtp, data: data);
  }

  Future<Response> refreshToken(String refreshToken) async {
    return _dio
        .post(ApiEndpoints.refreshToken, data: {'refreshToken': refreshToken});
  }

  // User
  Future<Response> getUserProfile() async {
    return _dio.get(ApiEndpoints.userProfile);
  }

  Future<Response> updateProfile(Map<String, dynamic> data) async {
    return _dio.put(ApiEndpoints.updateProfile, data: data);
  }

  Future<Response> uploadAvatar(FormData formData) async {
    return _dio.post(ApiEndpoints.uploadAvatar, data: formData);
  }

  // Vehicles
  Future<Response> getVehicles({Map<String, dynamic>? queryParams}) async {
    return _dio.get(ApiEndpoints.vehicles, queryParameters: queryParams);
  }

  Future<Response> getVehicleById(String vehicleId) async {
    return _dio.get('${ApiEndpoints.vehicles}/$vehicleId');
  }

  Future<Response> getMyVehicles() async {
    return _dio.get(ApiEndpoints.myVehicles);
  }

  Future<Response> createVehicle(Map<String, dynamic> data) async {
    return _dio.post(ApiEndpoints.vehicles, data: data);
  }

  Future<Response> updateVehicle(
      String vehicleId, Map<String, dynamic> data) async {
    return _dio.put('${ApiEndpoints.vehicles}/$vehicleId', data: data);
  }

  Future<Response> deleteVehicle(String vehicleId) async {
    return _dio.delete('${ApiEndpoints.vehicles}/$vehicleId');
  }

  Future<Response> searchVehicles(Map<String, dynamic> searchParams) async {
    return _dio.get(ApiEndpoints.searchVehicles, queryParameters: searchParams);
  }

  // Rides
  Future<Response> getRideEstimate(Map<String, dynamic> data) async {
    return _dio.post(ApiEndpoints.rideEstimate, data: data);
  }

  Future<Response> createRide(Map<String, dynamic> data) async {
    return _dio.post(ApiEndpoints.rides, data: data);
  }

  Future<Response> getRideById(String rideId) async {
    return _dio.get('${ApiEndpoints.rides}/$rideId');
  }

  Future<Response> acceptRide(String rideId) async {
    return _dio.post('${ApiEndpoints.acceptRide}/$rideId');
  }

  Future<Response> completeRide(String rideId) async {
    return _dio.post('${ApiEndpoints.completeRide}/$rideId');
  }

  Future<Response> updateRiderStatus(bool isOnline) async {
    return _dio.put(ApiEndpoints.riderStatus, data: {'isOnline': isOnline});
  }

  Future<Response> getRideHistory({int page = 1, int limit = 20}) async {
    return _dio.get(ApiEndpoints.rides,
        queryParameters: {'page': page, 'limit': limit});
  }

  // Rentals
  Future<Response> createRental(Map<String, dynamic> data) async {
    return _dio.post(ApiEndpoints.createRental, data: data);
  }

  Future<Response> getRentalById(String rentalId) async {
    return _dio.get('${ApiEndpoints.rentals}/$rentalId');
  }

  Future<Response> returnVehicle(String rentalId) async {
    return _dio.post('${ApiEndpoints.returnVehicle}/$rentalId');
  }

  Future<Response> getRentalHistory({int page = 1, int limit = 20}) async {
    return _dio.get(ApiEndpoints.rentals,
        queryParameters: {'page': page, 'limit': limit});
  }

  // Payments
  Future<Response> createPaymentOrder(Map<String, dynamic> data) async {
    return _dio.post(ApiEndpoints.createOrder, data: data);
  }

  Future<Response> verifyPayment(Map<String, dynamic> data) async {
    return _dio.post(ApiEndpoints.verifyPayment, data: data);
  }

  Future<Response> getTransactions({int page = 1, int limit = 20}) async {
    return _dio.get(ApiEndpoints.transactions,
        queryParameters: {'page': page, 'limit': limit});
  }

  // Notifications
  Future<Response> registerDeviceToken(String token) async {
    return _dio.post(ApiEndpoints.registerDevice, data: {'token': token});
  }

  Future<Response> getNotifications({int page = 1, int limit = 20}) async {
    return _dio.get(ApiEndpoints.notifications,
        queryParameters: {'page': page, 'limit': limit});
  }
}
