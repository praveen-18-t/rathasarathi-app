import 'package:dartz/dartz.dart';
import 'package:ratha_sarathi/core/error/failures.dart';

abstract class PaymentRemoteDataSource {
  Future<Either<Failure, void>> processPayment({
    required String rideId,
    required double amount,
    required String paymentMethodId,
  });
  
  Future<Either<Failure, void>> addPaymentMethod({
    required String cardNumber,
    required String expMonth,
    required String expYear,
    required String cvc,
  });
  
  Future<Either<Failure, List<Map<String, dynamic>>>> getPaymentMethods();
  
  Future<Either<Failure, void>> removePaymentMethod(String paymentMethodId);
}
