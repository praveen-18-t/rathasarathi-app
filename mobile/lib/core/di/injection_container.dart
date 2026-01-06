import 'package:get_it/get_it.dart';
import 'package:dio/dio.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:firebase_auth/firebase_auth.dart';

import '../config/app_config.dart';
import '../network/api_client.dart';
import '../network/auth_interceptor.dart';
import '../../features/auth/data/datasources/auth_remote_datasource.dart';
import '../../features/auth/data/repositories/auth_repository_impl.dart';
import '../../features/auth/domain/repositories/auth_repository.dart';
import '../../features/auth/domain/usecases/send_otp_usecase.dart';
import '../../features/auth/domain/usecases/verify_otp_usecase.dart';
import '../../features/auth/presentation/bloc/auth_bloc.dart';
import '../../features/home/presentation/bloc/home_bloc.dart';
import '../../features/ride/data/datasources/ride_remote_datasource.dart';
import '../../features/ride/data/repositories/ride_repository_impl.dart';
import '../../features/ride/domain/repositories/ride_repository.dart';
import '../../features/ride/presentation/bloc/ride_bloc.dart';
import '../../features/rental/data/datasources/rental_remote_datasource.dart';
import '../../features/rental/data/repositories/rental_repository_impl.dart';
import '../../features/rental/domain/repositories/rental_repository.dart';
import '../../features/rental/presentation/bloc/rental_bloc.dart';
import '../../features/payment/data/datasources/payment_remote_datasource.dart';
import '../../features/payment/data/datasources/payment_remote_datasource_impl.dart';
import '../../features/payment/data/repositories/payment_repository_impl.dart';
import '../../features/payment/domain/repositories/payment_repository.dart';

final sl = GetIt.instance;

Future<void> init() async {
  // External
  final sharedPreferences = await SharedPreferences.getInstance();
  sl.registerLazySingleton(() => sharedPreferences);
  sl.registerLazySingleton(() => FirebaseAuth.instance);

  // Core - Network
  sl.registerLazySingleton(() => Dio()
    ..options = BaseOptions(
      baseUrl: '${AppConfig.baseUrl}/${AppConfig.apiVersion}',
      connectTimeout: const Duration(seconds: 30),
      receiveTimeout: const Duration(seconds: 30),
      headers: {'Content-Type': 'application/json'},
    )
    ..interceptors.addAll([
      AuthInterceptor(sl()),
      LogInterceptor(requestBody: true, responseBody: true),
    ]));

  sl.registerLazySingleton(() => ApiClient(sl()));

  // ============== AUTH ==============
  // Data Sources
  sl.registerLazySingleton<AuthRemoteDataSource>(
    () => AuthRemoteDataSourceImpl(firebaseAuth: sl(), apiClient: sl()),
  );

  // Repositories
  sl.registerLazySingleton<AuthRepository>(
    () => AuthRepositoryImpl(remoteDataSource: sl(), sharedPreferences: sl()),
  );

  // Use Cases
  sl.registerLazySingleton(() => SendOtpUseCase(sl()));
  sl.registerLazySingleton(() => VerifyOtpUseCase(sl()));

  // Bloc
  sl.registerFactory(
    () => AuthBloc(sendOtpUseCase: sl(), verifyOtpUseCase: sl()),
  );

  // ============== HOME ==============
  sl.registerFactory(() => HomeBloc());

  // ============== RIDE ==============
  // Data Sources
  sl.registerLazySingleton<RideRemoteDataSource>(
    () => RideRemoteDataSourceImpl(apiClient: sl()),
  );

  // Repositories
  sl.registerLazySingleton<RideRepository>(
    () => RideRepositoryImpl(remoteDataSource: sl()),
  );

  // Bloc
  sl.registerFactory(() => RideBloc(rideRepository: sl()));

  // ============== RENTAL ==============
  // Data Sources
  sl.registerLazySingleton<RentalRemoteDataSource>(
    () => RentalRemoteDataSourceImpl(apiClient: sl()),
  );

  // Repositories
  sl.registerLazySingleton<RentalRepository>(
    () => RentalRepositoryImpl(remoteDataSource: sl()),
  );

  // Bloc
  sl.registerFactory(() => RentalBloc(rentalRepository: sl()));

  // ============== PAYMENT ==============
  // Data Sources
  sl.registerLazySingleton<PaymentRemoteDataSource>(
    () => PaymentRemoteDataSourceImpl(apiClient: sl()),
  );

  // Repositories
  sl.registerLazySingleton<PaymentRepository>(
    () => PaymentRepositoryImpl(remoteDataSource: sl()),
  );
}
