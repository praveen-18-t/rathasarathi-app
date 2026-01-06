import 'package:dartz/dartz.dart';
import 'package:ratha_sarathi/core/error/failures.dart';
import 'package:ratha_sarathi/features/payment/domain/repositories/payment_repository.dart';
import 'package:ratha_sarathi/features/payment/data/datasources/payment_remote_datasource.dart';

class PaymentRepositoryImpl implements PaymentRepository {
  final PaymentRemoteDataSource remoteDataSource;

  PaymentRepositoryImpl({required this.remoteDataSource});

  @override
  Future<Either<Failure, void>> processPayment({
    required String rideId,
    required double amount,
    required String paymentMethodId,
  }) async {
    return await remoteDataSource.processPayment(
      rideId: rideId,
      amount: amount,
      paymentMethodId: paymentMethodId,
    );
  }

  @override
  Future<Either<Failure, void>> addPaymentMethod({
    required String cardNumber,
    required String expMonth,
    required String expYear,
    required String cvc,
  }) async {
    return await remoteDataSource.addPaymentMethod(
      cardNumber: cardNumber,
      expMonth: expMonth,
      expYear: expYear,
      cvc: cvc,
    );
  }

  @override
  Future<Either<Failure, List<Map<String, dynamic>>>> getPaymentMethods() async {
    return await remoteDataSource.getPaymentMethods();
  }

  @override
  Future<Either<Failure, void>> removePaymentMethod(String paymentMethodId) async {
    return await remoteDataSource.removePaymentMethod(paymentMethodId);
  }
}
