import 'package:dartz/dartz.dart';
import 'package:ratha_sarathi/core/error/exceptions.dart';
import 'package:ratha_sarathi/core/error/failures.dart';
import 'package:ratha_sarathi/core/network/api_client.dart';
import 'package:ratha_sarathi/features/payment/data/datasources/payment_remote_datasource.dart';

class PaymentRemoteDataSourceImpl implements PaymentRemoteDataSource {
  final ApiClient apiClient;

  PaymentRemoteDataSourceImpl({required this.apiClient});

  @override
  Future<Either<Failure, void>> processPayment({
    required String rideId,
    required double amount,
    required String paymentMethodId,
  }) async {
    try {
      await apiClient.post(
        '/payments/process',
        data: {
          'rideId': rideId,
          'amount': amount,
          'paymentMethodId': paymentMethodId,
        },
      );
      return const Right(null);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    } on NetworkException catch (e) {
      return Left(NetworkFailure(message: e.message));
    } catch (e) {
      return Left(ServerFailure(message: 'Failed to process payment'));
    }
  }

  @override
  Future<Either<Failure, void>> addPaymentMethod({
    required String cardNumber,
    required String expMonth,
    required String expYear,
    required String cvc,
  }) async {
    try {
      await apiClient.post(
        '/payment-methods',
        data: {
          'cardNumber': cardNumber,
          'expMonth': expMonth,
          'expYear': expYear,
          'cvc': cvc,
        },
      );
      return const Right(null);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    } on NetworkException catch (e) {
      return Left(NetworkFailure(message: e.message));
    } catch (e) {
      return Left(ServerFailure(message: 'Failed to add payment method'));
    }
  }

  @override
  Future<Either<Failure, List<Map<String, dynamic>>>> getPaymentMethods() async {
    try {
      final response = await apiClient.get('/payment-methods');
      return Right(List<Map<String, dynamic>>.from(response.data));
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    } on NetworkException catch (e) {
      return Left(NetworkFailure(message: e.message));
    } catch (e) {
      return Left(ServerFailure(message: 'Failed to fetch payment methods'));
    }
  }

  @override
  Future<Either<Failure, void>> removePaymentMethod(String paymentMethodId) async {
    try {
      await apiClient.delete('/payment-methods/$paymentMethodId');
      return const Right(null);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    } on NetworkException catch (e) {
      return Left(NetworkFailure(message: e.message));
    } catch (e) {
      return Left(ServerFailure(message: 'Failed to remove payment method'));
    }
  }
}
