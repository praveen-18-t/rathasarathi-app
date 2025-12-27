import 'package:firebase_auth/firebase_auth.dart';

import '../../../../core/network/api_client.dart';
import '../../domain/entities/user_entity.dart';
import '../models/user_model.dart';

abstract class AuthRemoteDataSource {
  Future<String> sendOtp(String phoneNumber);
  Future<UserModel> verifyOtp(String phoneNumber, String otp);
  Future<void> logout();
}

class AuthRemoteDataSourceImpl implements AuthRemoteDataSource {
  final FirebaseAuth firebaseAuth;
  final ApiClient apiClient;

  String? _verificationId;

  AuthRemoteDataSourceImpl({
    required this.firebaseAuth,
    required this.apiClient,
  });

  @override
  Future<String> sendOtp(String phoneNumber) async {
    final completer = Completer<String>();

    await firebaseAuth.verifyPhoneNumber(
      phoneNumber: phoneNumber,
      verificationCompleted: (PhoneAuthCredential credential) async {
        // Auto-verification on Android
        await firebaseAuth.signInWithCredential(credential);
      },
      verificationFailed: (FirebaseAuthException e) {
        completer.completeError(e);
      },
      codeSent: (String verificationId, int? resendToken) {
        _verificationId = verificationId;
        completer.complete(verificationId);
      },
      codeAutoRetrievalTimeout: (String verificationId) {
        _verificationId = verificationId;
      },
      timeout: const Duration(seconds: 60),
    );

    return completer.future;
  }

  @override
  Future<UserModel> verifyOtp(String phoneNumber, String otp) async {
    if (_verificationId == null) {
      throw Exception('Verification ID not found. Please request OTP again.');
    }

    final credential = PhoneAuthProvider.credential(
      verificationId: _verificationId!,
      smsCode: otp,
    );

    final userCredential = await firebaseAuth.signInWithCredential(credential);
    final firebaseUser = userCredential.user;

    if (firebaseUser == null) {
      throw Exception('Failed to sign in');
    }

    // Get ID token and send to backend
    final idToken = await firebaseUser.getIdToken();

    final response = await apiClient.verifyOtp({
      'idToken': idToken,
      'phone': phoneNumber,
    });

    return UserModel.fromJson(response.data['user']);
  }

  @override
  Future<void> logout() async {
    await firebaseAuth.signOut();
  }
}

class Completer<T> {
  T? _value;
  Object? _error;
  bool _isCompleted = false;
  final List<void Function(T)> _callbacks = [];
  final List<void Function(Object)> _errorCallbacks = [];

  Future<T> get future async {
    if (_isCompleted) {
      if (_error != null) throw _error!;
      return _value as T;
    }
    // Simple implementation - in production use actual Completer from dart:async
    await Future.delayed(const Duration(milliseconds: 100));
    while (!_isCompleted) {
      await Future.delayed(const Duration(milliseconds: 100));
    }
    if (_error != null) throw _error!;
    return _value as T;
  }

  void complete(T value) {
    _value = value;
    _isCompleted = true;
  }

  void completeError(Object error) {
    _error = error;
    _isCompleted = true;
  }
}
