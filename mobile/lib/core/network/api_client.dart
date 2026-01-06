import 'package:dio/dio.dart';
import '../config/app_config.dart';
import '../error/exceptions.dart';

class ApiClient {
  final Dio _dio;

  ApiClient(this._dio);

  // Generic HTTP Methods
  Future<Response> get(String path, {Map<String, dynamic>? queryParams}) async {
    try {
      return await _dio.get(path, queryParameters: queryParams);
    } on DioException catch (e) {
      _handleDioError(e);
      rethrow;
    }
  }

  Future<Response> post(String path, {dynamic data, Map<String, dynamic>? queryParams}) async {
    try {
      return await _dio.post(path, data: data, queryParameters: queryParams);
    } on DioException catch (e) {
      _handleDioError(e);
      rethrow;
    }
  }

  Future<Response> put(String path, {dynamic data, Map<String, dynamic>? queryParams}) async {
    try {
      return await _dio.put(path, data: data, queryParameters: queryParams);
    } on DioException catch (e) {
      _handleDioError(e);
      rethrow;
    }
  }

  Future<Response> delete(String path, {dynamic data, Map<String, dynamic>? queryParams}) async {
    try {
      return await _dio.delete(path, data: data, queryParameters: queryParams);
    } on DioException catch (e) {
      _handleDioError(e);
      rethrow;
    }
  }

  void _handleDioError(DioException e) {
    if (e.response != null) {
      // Server responded with an error status code
      throw ServerException(
        message: e.response?.data?['message'] ?? 'Server error',
        statusCode: e.response?.statusCode,
      );
    } else {
      // No response from server (network error)
      throw NetworkException(message: 'No internet connection');
    }
  }

  // Auth
  Future<Response> verifyOtp(Map<String, dynamic> data) async {
    return post(ApiEndpoints.verifyOtp, data: data);
  }

  Future<Response> refreshToken(String refreshToken) async {
    return post(ApiEndpoints.refreshToken, data: {'refreshToken': refreshToken});
  }

  // User
  Future<Response> getUserProfile() async {
    return get(ApiEndpoints.userProfile);
  }

  Future<Response> updateProfile(Map<String, dynamic> data) async {
    return put(ApiEndpoints.updateProfile, data: data);
  }

  Future<Response> uploadAvatar(FormData formData) async {
    return post(ApiEndpoints.uploadAvatar, data: formData);
  }

  // Vehicles
  Future<Response> getVehicles({Map<String, dynamic>? queryParams}) async {
    return get(ApiEndpoints.vehicles, queryParams: queryParams);
  }

  Future<Response> getVehicleById(String vehicleId) async {
    return get('${ApiEndpoints.vehicles}/$vehicleId');
  }

  Future<Response> getMyVehicles() async {
    return get(ApiEndpoints.myVehicles);
  }

  Future<Response> createVehicle(Map<String, dynamic> data) async {
    return post(ApiEndpoints.vehicles, data: data);
  }

  Future<Response> updateVehicle(String vehicleId, Map<String, dynamic> data) async {
    return put('${ApiEndpoints.vehicles}/$vehicleId', data: data);
  }

  Future<Response> deleteVehicle(String vehicleId) async {
    return delete('${ApiEndpoints.vehicles}/$vehicleId');
  }

  Future<Response> searchVehicles(Map<String, dynamic> searchParams) async {
    return get(ApiEndpoints.searchVehicles, queryParams: searchParams);
  }

  // Rides
  Future<Response> getRideEstimate(Map<String, dynamic> data) async {
    return post(ApiEndpoints.rideEstimate, data: data);
  }

  Future<Response> createRide(Map<String, dynamic> data) async {
    return post(ApiEndpoints.rides, data: data);
  }

  Future<Response> getRideById(String rideId) async {
    return get('${ApiEndpoints.rides}/$rideId');
  }

  Future<Response> acceptRide(String rideId) async {
    return post('${ApiEndpoints.acceptRide}/$rideId');
  }

  Future<Response> completeRide(String rideId) async {
    return post('${ApiEndpoints.completeRide}/$rideId');
  }

  Future<Response> updateRiderStatus(bool isOnline) async {
    return put(ApiEndpoints.riderStatus, data: {'isOnline': isOnline});
  }

  Future<Response> getRideHistory({int page = 1, int limit = 20}) async {
    return get(ApiEndpoints.rides, queryParams: {'page': page, 'limit': limit});
  }

  // Rentals
  Future<Response> createRental(Map<String, dynamic> data) async {
    return post(ApiEndpoints.createRental, data: data);
  }

  Future<Response> getRentalById(String rentalId) async {
    return get('${ApiEndpoints.rentals}/$rentalId');
  }

  Future<Response> returnVehicle(String rentalId) async {
    return post('${ApiEndpoints.returnVehicle}/$rentalId');
  }

  Future<Response> getRentalHistory({int page = 1, int limit = 20}) async {
    return get(ApiEndpoints.rentals, queryParams: {'page': page, 'limit': limit});
  }

  // Payments
  Future<Response> createPaymentOrder(Map<String, dynamic> data) async {
    return post(ApiEndpoints.createOrder, data: data);
  }

  Future<Response> verifyPayment(Map<String, dynamic> data) async {
    return post(ApiEndpoints.verifyPayment, data: data);
  }

  Future<Response> getTransactions({int page = 1, int limit = 20}) async {
    return get(ApiEndpoints.transactions, queryParams: {'page': page, 'limit': limit});
  }

  // Notifications
  Future<Response> registerDeviceToken(String token) async {
    return post(ApiEndpoints.registerDevice, data: {'token': token});
  }

  Future<Response> getNotifications({int page = 1, int limit = 20}) async {
    return get(ApiEndpoints.notifications, queryParams: {'page': page, 'limit': limit});
  }
}
