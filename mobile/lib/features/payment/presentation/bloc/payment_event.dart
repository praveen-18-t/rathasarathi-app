part of 'payment_bloc.dart';

abstract class PaymentEvent extends Equatable {
  const PaymentEvent();

  @override
  List<Object> get props => [];
}

class ProcessPaymentEvent extends PaymentEvent {
  final String rideId;
  final double amount;
  final String paymentMethodId;

  const ProcessPaymentEvent({
    required this.rideId,
    required this.amount,
    required this.paymentMethodId,
  });

  @override
  List<Object> get props => [rideId, amount, paymentMethodId];
}

class AddPaymentMethodEvent extends PaymentEvent {
  final String cardNumber;
  final String expMonth;
  final String expYear;
  final String cvc;

  const AddPaymentMethodEvent({
    required this.cardNumber,
    required this.expMonth,
    required this.expYear,
    required this.cvc,
  });

  @override
  List<Object> get props => [cardNumber, expMonth, expYear, cvc];
}

class GetPaymentMethodsEvent extends PaymentEvent {
  const GetPaymentMethodsEvent();
}

class RemovePaymentMethodEvent extends PaymentEvent {
  final String paymentMethodId;

  const RemovePaymentMethodEvent(this.paymentMethodId);

  @override
  List<Object> get props => [paymentMethodId];
}
