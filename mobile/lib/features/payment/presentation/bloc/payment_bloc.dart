import 'package:bloc/bloc.dart';
import 'package:equatable/equatable.dart';
import 'package:ratha_sarathi/core/error/failures.dart';
import 'package:ratha_sarathi/features/payment/domain/repositories/payment_repository.dart';

part 'payment_event.dart';
part 'payment_state.dart';

class PaymentBloc extends Bloc<PaymentEvent, PaymentState> {
  final PaymentRepository paymentRepository;

  PaymentBloc({required this.paymentRepository}) : super(PaymentInitial()) {
    on<ProcessPaymentEvent>(_onProcessPayment);
    on<AddPaymentMethodEvent>(_onAddPaymentMethod);
    on<GetPaymentMethodsEvent>(_onGetPaymentMethods);
    on<RemovePaymentMethodEvent>(_onRemovePaymentMethod);
  }

  Future<void> _onProcessPayment(
    ProcessPaymentEvent event,
    Emitter<PaymentState> emit,
  ) async {
    emit(PaymentLoading());
    final result = await paymentRepository.processPayment(
      rideId: event.rideId,
      amount: event.amount,
      paymentMethodId: event.paymentMethodId,
    );

    result.fold(
      (failure) => emit(PaymentError(message: _mapFailureToMessage(failure))),
      (_) => emit(PaymentSuccess()),
    );
  }

  Future<void> _onAddPaymentMethod(
    AddPaymentMethodEvent event,
    Emitter<PaymentState> emit,
  ) async {
    emit(PaymentLoading());
    final result = await paymentRepository.addPaymentMethod(
      cardNumber: event.cardNumber,
      expMonth: event.expMonth,
      expYear: event.expYear,
      cvc: event.cvc,
    );

    result.fold(
      (failure) => emit(PaymentError(message: _mapFailureToMessage(failure))),
      (_) => emit(PaymentMethodAdded()),
    );
  }

  Future<void> _onGetPaymentMethods(
    GetPaymentMethodsEvent event,
    Emitter<PaymentState> emit,
  ) async {
    emit(PaymentLoading());
    final result = await paymentRepository.getPaymentMethods();

    result.fold(
      (failure) => emit(PaymentError(message: _mapFailureToMessage(failure))),
      (paymentMethods) =>
          emit(PaymentMethodsLoaded(paymentMethods: paymentMethods)),
    );
  }

  Future<void> _onRemovePaymentMethod(
    RemovePaymentMethodEvent event,
    Emitter<PaymentState> emit,
  ) async {
    emit(PaymentLoading());
    final result =
        await paymentRepository.removePaymentMethod(event.paymentMethodId);

    result.fold(
      (failure) => emit(PaymentError(message: _mapFailureToMessage(failure))),
      (_) => emit(PaymentMethodRemoved()),
    );
  }

  String _mapFailureToMessage(Failure failure) {
    switch (failure.runtimeType) {
      case ServerFailure:
        return 'Server error: ${(failure as ServerFailure).message}';
      case NetworkFailure:
        return 'Network error: ${(failure as NetworkFailure).message}';
      default:
        return 'An unexpected error occurred';
    }
  }
}
