import 'package:flutter_test/flutter_test.dart';
import 'package:bloc_test/bloc_test.dart';
import 'package:mocktail/mocktail.dart';

import 'package:ratha_sarathi/features/auth/presentation/bloc/auth_bloc.dart';
import 'package:ratha_sarathi/features/auth/domain/usecases/send_otp.dart';
import 'package:ratha_sarathi/features/auth/domain/usecases/verify_otp.dart';
import 'package:ratha_sarathi/features/auth/domain/usecases/logout.dart';
import 'package:ratha_sarathi/features/auth/domain/entities/user.dart';

class MockSendOtp extends Mock implements SendOtp {}

class MockVerifyOtp extends Mock implements VerifyOtp {}

class MockLogout extends Mock implements Logout {}

void main() {
  late AuthBloc authBloc;
  late MockSendOtp mockSendOtp;
  late MockVerifyOtp mockVerifyOtp;
  late MockLogout mockLogout;

  setUp(() {
    mockSendOtp = MockSendOtp();
    mockVerifyOtp = MockVerifyOtp();
    mockLogout = MockLogout();
    authBloc = AuthBloc(
      sendOtp: mockSendOtp,
      verifyOtp: mockVerifyOtp,
      logout: mockLogout,
    );
  });

  tearDown(() {
    authBloc.close();
  });

  group('AuthBloc', () {
    test('initial state is AuthInitial', () {
      expect(authBloc.state, isA<AuthInitial>());
    });

    group('SendOtpRequested', () {
      const testPhone = '+919876543210';

      blocTest<AuthBloc, AuthState>(
        'emits [AuthLoading, OtpSent] when SendOtp succeeds',
        build: () {
          when(() => mockSendOtp(testPhone))
              .thenAnswer((_) async => const Right(OtpSentResult(
                    success: true,
                    expiresIn: 300,
                  )));
          return authBloc;
        },
        act: (bloc) => bloc.add(const SendOtpRequested(phone: testPhone)),
        expect: () => [
          isA<AuthLoading>(),
          isA<OtpSent>(),
        ],
        verify: (_) {
          verify(() => mockSendOtp(testPhone)).called(1);
        },
      );

      blocTest<AuthBloc, AuthState>(
        'emits [AuthLoading, AuthError] when SendOtp fails',
        build: () {
          when(() => mockSendOtp(testPhone)).thenAnswer(
              (_) async => const Left(ServerFailure('Failed to send OTP')));
          return authBloc;
        },
        act: (bloc) => bloc.add(const SendOtpRequested(phone: testPhone)),
        expect: () => [
          isA<AuthLoading>(),
          isA<AuthError>(),
        ],
      );
    });

    group('VerifyOtpRequested', () {
      const testPhone = '+919876543210';
      const testOtp = '123456';
      final testUser = User(
        id: 'user123',
        phone: testPhone,
        name: 'Test User',
        roles: ['passenger'],
      );

      blocTest<AuthBloc, AuthState>(
        'emits [AuthLoading, Authenticated] when VerifyOtp succeeds',
        build: () {
          when(() => mockVerifyOtp(testPhone, testOtp))
              .thenAnswer((_) async => Right(AuthResult(
                    user: testUser,
                    accessToken: 'access_token',
                    refreshToken: 'refresh_token',
                    isNewUser: false,
                  )));
          return authBloc;
        },
        act: (bloc) => bloc.add(const VerifyOtpRequested(
          phone: testPhone,
          otp: testOtp,
        )),
        expect: () => [
          isA<AuthLoading>(),
          isA<Authenticated>(),
        ],
      );

      blocTest<AuthBloc, AuthState>(
        'emits [AuthLoading, AuthError] when VerifyOtp fails',
        build: () {
          when(() => mockVerifyOtp(testPhone, testOtp))
              .thenAnswer((_) async => const Left(AuthFailure('Invalid OTP')));
          return authBloc;
        },
        act: (bloc) => bloc.add(const VerifyOtpRequested(
          phone: testPhone,
          otp: testOtp,
        )),
        expect: () => [
          isA<AuthLoading>(),
          isA<AuthError>(),
        ],
      );
    });

    group('LogoutRequested', () {
      blocTest<AuthBloc, AuthState>(
        'emits [AuthLoading, Unauthenticated] when Logout succeeds',
        build: () {
          when(() => mockLogout()).thenAnswer((_) async => const Right(null));
          return authBloc;
        },
        act: (bloc) => bloc.add(const LogoutRequested()),
        expect: () => [
          isA<AuthLoading>(),
          isA<Unauthenticated>(),
        ],
      );
    });
  });
}
