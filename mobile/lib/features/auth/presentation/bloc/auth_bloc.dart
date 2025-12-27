import 'package:flutter_bloc/flutter_bloc.dart';

import 'auth_event.dart';
import 'auth_state.dart';
import '../../domain/usecases/send_otp_usecase.dart';
import '../../domain/usecases/verify_otp_usecase.dart';

class AuthBloc extends Bloc<AuthEvent, AuthState> {
  final SendOtpUseCase sendOtpUseCase;
  final VerifyOtpUseCase verifyOtpUseCase;

  AuthBloc({
    required this.sendOtpUseCase,
    required this.verifyOtpUseCase,
  }) : super(AuthInitialState()) {
    on<SendOtpEvent>(_onSendOtp);
    on<VerifyOtpEvent>(_onVerifyOtp);
    on<LogoutEvent>(_onLogout);
    on<CheckAuthStatusEvent>(_onCheckAuthStatus);
  }

  Future<void> _onSendOtp(
    SendOtpEvent event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoadingState());
    try {
      final result = await sendOtpUseCase(event.phoneNumber);
      result.fold(
        (failure) => emit(AuthErrorState(message: failure.message)),
        (verificationId) => emit(OtpSentState(
          phoneNumber: event.phoneNumber,
          verificationId: verificationId,
        )),
      );
    } catch (e) {
      emit(AuthErrorState(message: e.toString()));
    }
  }

  Future<void> _onVerifyOtp(
    VerifyOtpEvent event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoadingState());
    try {
      final result = await verifyOtpUseCase(
        VerifyOtpParams(
          phoneNumber: event.phoneNumber,
          otp: event.otp,
        ),
      );
      result.fold(
        (failure) => emit(AuthErrorState(message: failure.message)),
        (user) => emit(AuthenticatedState(user: user)),
      );
    } catch (e) {
      emit(AuthErrorState(message: e.toString()));
    }
  }

  Future<void> _onLogout(
    LogoutEvent event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoadingState());
    // Clear tokens and sign out from Firebase
    emit(UnauthenticatedState());
  }

  Future<void> _onCheckAuthStatus(
    CheckAuthStatusEvent event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoadingState());
    // Check if user is authenticated
    // This would typically check for stored tokens and validate them
    emit(UnauthenticatedState());
  }
}
