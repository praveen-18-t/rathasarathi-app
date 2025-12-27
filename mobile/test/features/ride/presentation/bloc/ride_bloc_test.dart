import 'package:flutter_test/flutter_test.dart';
import 'package:bloc_test/bloc_test.dart';
import 'package:mocktail/mocktail.dart';

import 'package:ratha_sarathi/features/ride/presentation/bloc/ride_bloc.dart';
import 'package:ratha_sarathi/features/ride/domain/usecases/book_ride.dart';
import 'package:ratha_sarathi/features/ride/domain/usecases/cancel_ride.dart';
import 'package:ratha_sarathi/features/ride/domain/usecases/get_ride_estimate.dart';
import 'package:ratha_sarathi/features/ride/domain/usecases/get_my_rides.dart';
import 'package:ratha_sarathi/features/ride/domain/entities/ride.dart';
import 'package:ratha_sarathi/features/ride/domain/entities/location.dart';

class MockBookRide extends Mock implements BookRide {}

class MockCancelRide extends Mock implements CancelRide {}

class MockGetRideEstimate extends Mock implements GetRideEstimate {}

class MockGetMyRides extends Mock implements GetMyRides {}

void main() {
  late RideBloc rideBloc;
  late MockBookRide mockBookRide;
  late MockCancelRide mockCancelRide;
  late MockGetRideEstimate mockGetRideEstimate;
  late MockGetMyRides mockGetMyRides;

  setUp(() {
    mockBookRide = MockBookRide();
    mockCancelRide = MockCancelRide();
    mockGetRideEstimate = MockGetRideEstimate();
    mockGetMyRides = MockGetMyRides();
    rideBloc = RideBloc(
      bookRide: mockBookRide,
      cancelRide: mockCancelRide,
      getRideEstimate: mockGetRideEstimate,
      getMyRides: mockGetMyRides,
    );
  });

  tearDown(() {
    rideBloc.close();
  });

  group('RideBloc', () {
    test('initial state is RideInitial', () {
      expect(rideBloc.state, isA<RideInitial>());
    });

    final testPickup = Location(
      lat: 12.9716,
      lng: 77.5946,
      address: 'MG Road, Bangalore',
    );
    final testDropoff = Location(
      lat: 12.9352,
      lng: 77.6245,
      address: 'Koramangala, Bangalore',
    );
    const testVehicleType = 'bike';

    group('GetEstimateRequested', () {
      final testEstimate = RideEstimate(
        distance: 5.5,
        duration: 20,
        fare: FareBreakdown(
          baseFare: 20,
          distanceFare: 55,
          timeFare: 20,
          platformFee: 2,
          total: 97,
        ),
      );

      blocTest<RideBloc, RideState>(
        'emits [RideLoading, EstimateLoaded] when GetEstimate succeeds',
        build: () {
          when(() => mockGetRideEstimate(
                pickup: testPickup,
                dropoff: testDropoff,
                vehicleType: testVehicleType,
              )).thenAnswer((_) async => Right(testEstimate));
          return rideBloc;
        },
        act: (bloc) => bloc.add(GetEstimateRequested(
          pickup: testPickup,
          dropoff: testDropoff,
          vehicleType: testVehicleType,
        )),
        expect: () => [
          isA<RideLoading>(),
          isA<EstimateLoaded>(),
        ],
      );

      blocTest<RideBloc, RideState>(
        'emits [RideLoading, RideError] when GetEstimate fails',
        build: () {
          when(() => mockGetRideEstimate(
                    pickup: testPickup,
                    dropoff: testDropoff,
                    vehicleType: testVehicleType,
                  ))
              .thenAnswer((_) async =>
                  const Left(ServerFailure('Failed to get estimate')));
          return rideBloc;
        },
        act: (bloc) => bloc.add(GetEstimateRequested(
          pickup: testPickup,
          dropoff: testDropoff,
          vehicleType: testVehicleType,
        )),
        expect: () => [
          isA<RideLoading>(),
          isA<RideError>(),
        ],
      );
    });

    group('BookRideRequested', () {
      final testRide = Ride(
        id: 'ride123',
        passengerId: 'passenger123',
        pickup: testPickup,
        dropoff: testDropoff,
        vehicleType: testVehicleType,
        status: RideStatus.pending,
        fare: 97,
        otp: '1234',
        createdAt: DateTime.now(),
      );

      blocTest<RideBloc, RideState>(
        'emits [RideLoading, RideBooked] when BookRide succeeds',
        build: () {
          when(() => mockBookRide(
                pickup: testPickup,
                dropoff: testDropoff,
                vehicleType: testVehicleType,
              )).thenAnswer((_) async => Right(testRide));
          return rideBloc;
        },
        act: (bloc) => bloc.add(BookRideRequested(
          pickup: testPickup,
          dropoff: testDropoff,
          vehicleType: testVehicleType,
        )),
        expect: () => [
          isA<RideLoading>(),
          isA<RideBooked>(),
        ],
      );
    });

    group('CancelRideRequested', () {
      blocTest<RideBloc, RideState>(
        'emits [RideLoading, RideCancelled] when CancelRide succeeds',
        build: () {
          when(() => mockCancelRide('ride123', 'Changed plans'))
              .thenAnswer((_) async => const Right(null));
          return rideBloc;
        },
        act: (bloc) => bloc.add(const CancelRideRequested(
          rideId: 'ride123',
          reason: 'Changed plans',
        )),
        expect: () => [
          isA<RideLoading>(),
          isA<RideCancelled>(),
        ],
      );
    });

    group('LoadMyRides', () {
      final testRides = [
        Ride(
          id: 'ride1',
          passengerId: 'passenger123',
          pickup: testPickup,
          dropoff: testDropoff,
          vehicleType: 'bike',
          status: RideStatus.completed,
          fare: 97,
          createdAt: DateTime.now(),
        ),
        Ride(
          id: 'ride2',
          passengerId: 'passenger123',
          pickup: testDropoff,
          dropoff: testPickup,
          vehicleType: 'auto',
          status: RideStatus.completed,
          fare: 150,
          createdAt: DateTime.now(),
        ),
      ];

      blocTest<RideBloc, RideState>(
        'emits [RideLoading, RidesLoaded] when GetMyRides succeeds',
        build: () {
          when(() => mockGetMyRides(page: 1, limit: 10))
              .thenAnswer((_) async => Right(RidesResult(
                    rides: testRides,
                    total: 2,
                    page: 1,
                  )));
          return rideBloc;
        },
        act: (bloc) => bloc.add(const LoadMyRides(page: 1)),
        expect: () => [
          isA<RideLoading>(),
          isA<RidesLoaded>(),
        ],
      );
    });

    group('RideStatusUpdated', () {
      blocTest<RideBloc, RideState>(
        'emits RideStatusChanged when status update event is received',
        build: () => rideBloc,
        act: (bloc) => bloc.add(const RideStatusUpdated(
          rideId: 'ride123',
          status: RideStatus.accepted,
          additionalData: {'riderName': 'John', 'vehicleNumber': 'KA01AB1234'},
        )),
        expect: () => [
          isA<RideStatusChanged>(),
        ],
      );
    });

    group('LocationUpdated', () {
      blocTest<RideBloc, RideState>(
        'emits RiderLocationUpdated when location update is received',
        build: () => rideBloc,
        act: (bloc) => bloc.add(const LocationUpdated(
          rideId: 'ride123',
          lat: 12.9716,
          lng: 77.5946,
          heading: 90,
          speed: 30,
        )),
        expect: () => [
          isA<RiderLocationUpdated>(),
        ],
      );
    });
  });
}
