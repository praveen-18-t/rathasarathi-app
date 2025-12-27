import 'package:flutter_test/flutter_test.dart';
import 'package:bloc_test/bloc_test.dart';
import 'package:mocktail/mocktail.dart';

import 'package:ratha_sarathi/features/rental/presentation/bloc/rental_bloc.dart';
import 'package:ratha_sarathi/features/rental/domain/usecases/create_booking.dart';
import 'package:ratha_sarathi/features/rental/domain/usecases/cancel_booking.dart';
import 'package:ratha_sarathi/features/rental/domain/usecases/get_price_estimate.dart';
import 'package:ratha_sarathi/features/rental/domain/usecases/get_my_bookings.dart';
import 'package:ratha_sarathi/features/rental/domain/usecases/search_vehicles.dart';
import 'package:ratha_sarathi/features/rental/domain/entities/rental.dart';
import 'package:ratha_sarathi/features/rental/domain/entities/vehicle.dart';

class MockCreateBooking extends Mock implements CreateBooking {}

class MockCancelBooking extends Mock implements CancelBooking {}

class MockGetPriceEstimate extends Mock implements GetPriceEstimate {}

class MockGetMyBookings extends Mock implements GetMyBookings {}

class MockSearchVehicles extends Mock implements SearchVehicles {}

void main() {
  late RentalBloc rentalBloc;
  late MockCreateBooking mockCreateBooking;
  late MockCancelBooking mockCancelBooking;
  late MockGetPriceEstimate mockGetPriceEstimate;
  late MockGetMyBookings mockGetMyBookings;
  late MockSearchVehicles mockSearchVehicles;

  setUp(() {
    mockCreateBooking = MockCreateBooking();
    mockCancelBooking = MockCancelBooking();
    mockGetPriceEstimate = MockGetPriceEstimate();
    mockGetMyBookings = MockGetMyBookings();
    mockSearchVehicles = MockSearchVehicles();
    rentalBloc = RentalBloc(
      createBooking: mockCreateBooking,
      cancelBooking: mockCancelBooking,
      getPriceEstimate: mockGetPriceEstimate,
      getMyBookings: mockGetMyBookings,
      searchVehicles: mockSearchVehicles,
    );
  });

  tearDown(() {
    rentalBloc.close();
  });

  group('RentalBloc', () {
    test('initial state is RentalInitial', () {
      expect(rentalBloc.state, isA<RentalInitial>());
    });

    group('SearchVehiclesRequested', () {
      final testVehicles = [
        Vehicle(
          id: 'vehicle1',
          ownerId: 'owner1',
          type: VehicleType.car,
          brand: 'Toyota',
          model: 'Camry',
          year: 2022,
          registrationNumber: 'KA01AB1234',
          pricePerHour: 100,
          pricePerDay: 2000,
          isAvailable: true,
          rating: 4.5,
          images: ['https://example.com/car.jpg'],
        ),
        Vehicle(
          id: 'vehicle2',
          ownerId: 'owner2',
          type: VehicleType.bike,
          brand: 'Honda',
          model: 'Activa',
          year: 2023,
          registrationNumber: 'KA01CD5678',
          pricePerHour: 30,
          pricePerDay: 500,
          isAvailable: true,
          rating: 4.8,
          images: ['https://example.com/bike.jpg'],
        ),
      ];

      blocTest<RentalBloc, RentalState>(
        'emits [RentalLoading, VehiclesLoaded] when search succeeds',
        build: () {
          when(() => mockSearchVehicles(any()))
              .thenAnswer((_) async => Right(VehiclesResult(
                    vehicles: testVehicles,
                    total: 2,
                  )));
          return rentalBloc;
        },
        act: (bloc) => bloc.add(SearchVehiclesRequested(
          filters: VehicleFilters(
            lat: 12.9716,
            lng: 77.5946,
            radius: 10,
          ),
        )),
        expect: () => [
          isA<RentalLoading>(),
          isA<VehiclesLoaded>(),
        ],
      );

      blocTest<RentalBloc, RentalState>(
        'emits [RentalLoading, RentalError] when search fails',
        build: () {
          when(() => mockSearchVehicles(any())).thenAnswer(
              (_) async => const Left(ServerFailure('Search failed')));
          return rentalBloc;
        },
        act: (bloc) => bloc.add(SearchVehiclesRequested(
          filters: VehicleFilters(),
        )),
        expect: () => [
          isA<RentalLoading>(),
          isA<RentalError>(),
        ],
      );
    });

    group('GetPriceEstimateRequested', () {
      final testEstimate = PriceEstimate(
        basePrice: 2000,
        addOnsTotal: 200,
        platformFee: 44,
        total: 2244,
        hours: 24,
      );

      blocTest<RentalBloc, RentalState>(
        'emits [RentalLoading, PriceEstimateLoaded] when estimate succeeds',
        build: () {
          when(() => mockGetPriceEstimate(
                vehicleId: 'vehicle123',
                startDate: any(named: 'startDate'),
                endDate: any(named: 'endDate'),
                addOnIds: any(named: 'addOnIds'),
              )).thenAnswer((_) async => Right(testEstimate));
          return rentalBloc;
        },
        act: (bloc) => bloc.add(GetPriceEstimateRequested(
          vehicleId: 'vehicle123',
          startDate: DateTime(2024, 1, 15, 10),
          endDate: DateTime(2024, 1, 16, 10),
        )),
        expect: () => [
          isA<RentalLoading>(),
          isA<PriceEstimateLoaded>(),
        ],
      );
    });

    group('CreateBookingRequested', () {
      final testRental = Rental(
        id: 'rental123',
        vehicleId: 'vehicle123',
        renterId: 'user123',
        ownerId: 'owner123',
        status: RentalStatus.pending,
        startDate: DateTime(2024, 1, 15, 10),
        endDate: DateTime(2024, 1, 16, 10),
        totalAmount: 2244,
        createdAt: DateTime.now(),
      );

      blocTest<RentalBloc, RentalState>(
        'emits [RentalLoading, BookingCreated] when booking succeeds',
        build: () {
          when(() => mockCreateBooking(
                vehicleId: 'vehicle123',
                startDate: any(named: 'startDate'),
                endDate: any(named: 'endDate'),
                pickupLocation: any(named: 'pickupLocation'),
              )).thenAnswer((_) async => Right(testRental));
          return rentalBloc;
        },
        act: (bloc) => bloc.add(CreateBookingRequested(
          vehicleId: 'vehicle123',
          startDate: DateTime(2024, 1, 15, 10),
          endDate: DateTime(2024, 1, 16, 10),
          pickupLocation: Location(
            lat: 12.9716,
            lng: 77.5946,
            address: 'MG Road',
          ),
        )),
        expect: () => [
          isA<RentalLoading>(),
          isA<BookingCreated>(),
        ],
      );

      blocTest<RentalBloc, RentalState>(
        'emits [RentalLoading, RentalError] when booking fails',
        build: () {
          when(() => mockCreateBooking(
                    vehicleId: any(named: 'vehicleId'),
                    startDate: any(named: 'startDate'),
                    endDate: any(named: 'endDate'),
                    pickupLocation: any(named: 'pickupLocation'),
                  ))
              .thenAnswer((_) async =>
                  const Left(ServerFailure('Vehicle not available')));
          return rentalBloc;
        },
        act: (bloc) => bloc.add(CreateBookingRequested(
          vehicleId: 'vehicle123',
          startDate: DateTime(2024, 1, 15, 10),
          endDate: DateTime(2024, 1, 16, 10),
          pickupLocation:
              Location(lat: 12.9716, lng: 77.5946, address: 'MG Road'),
        )),
        expect: () => [
          isA<RentalLoading>(),
          isA<RentalError>(),
        ],
      );
    });

    group('CancelBookingRequested', () {
      blocTest<RentalBloc, RentalState>(
        'emits [RentalLoading, BookingCancelled] when cancel succeeds',
        build: () {
          when(() => mockCancelBooking('rental123', 'Changed plans'))
              .thenAnswer((_) async => const Right(CancelResult(
                    refundAmount: 2244,
                    cancellationFee: 0,
                  )));
          return rentalBloc;
        },
        act: (bloc) => bloc.add(const CancelBookingRequested(
          rentalId: 'rental123',
          reason: 'Changed plans',
        )),
        expect: () => [
          isA<RentalLoading>(),
          isA<BookingCancelled>(),
        ],
      );
    });

    group('LoadMyBookings', () {
      final testRentals = [
        Rental(
          id: 'rental1',
          vehicleId: 'vehicle1',
          renterId: 'user123',
          ownerId: 'owner1',
          status: RentalStatus.completed,
          startDate: DateTime(2024, 1, 10),
          endDate: DateTime(2024, 1, 11),
          totalAmount: 2000,
          createdAt: DateTime(2024, 1, 5),
        ),
      ];

      blocTest<RentalBloc, RentalState>(
        'emits [RentalLoading, BookingsLoaded] when load succeeds',
        build: () {
          when(() => mockGetMyBookings(page: 1, limit: 10))
              .thenAnswer((_) async => Right(RentalsResult(
                    rentals: testRentals,
                    total: 1,
                    page: 1,
                  )));
          return rentalBloc;
        },
        act: (bloc) => bloc.add(const LoadMyBookings(page: 1)),
        expect: () => [
          isA<RentalLoading>(),
          isA<BookingsLoaded>(),
        ],
      );
    });

    group('BookingStatusUpdated', () {
      blocTest<RentalBloc, RentalState>(
        'emits BookingStatusChanged when status update is received',
        build: () => rentalBloc,
        act: (bloc) => bloc.add(const BookingStatusUpdated(
          rentalId: 'rental123',
          status: RentalStatus.confirmed,
        )),
        expect: () => [
          isA<BookingStatusChanged>(),
        ],
      );
    });
  });
}
