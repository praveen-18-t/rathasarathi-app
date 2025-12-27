import 'package:flutter_bloc/flutter_bloc.dart';

import 'ride_event.dart';
import 'ride_state.dart';
import '../../domain/repositories/ride_repository.dart';
import '../../domain/entities/ride_estimate.dart';

class RideBloc extends Bloc<RideEvent, RideState> {
  final RideRepository rideRepository;

  RideBloc({required this.rideRepository}) : super(RideInitialState()) {
    on<GetRideEstimateEvent>(_onGetRideEstimate);
    on<SearchRidersEvent>(_onSearchRiders);
    on<CreateRideEvent>(_onCreateRide);
    on<AcceptRideEvent>(_onAcceptRide);
    on<CompleteRideEvent>(_onCompleteRide);
    on<UpdateRiderStatusEvent>(_onUpdateRiderStatus);
    on<LoadRideHistoryEvent>(_onLoadRideHistory);
  }

  Future<void> _onGetRideEstimate(
    GetRideEstimateEvent event,
    Emitter<RideState> emit,
  ) async {
    emit(RideLoadingState());
    try {
      final result = await rideRepository.getRideEstimate(
        pickupLat: event.pickupLat,
        pickupLng: event.pickupLng,
        destinationLat: event.destinationLat,
        destinationLng: event.destinationLng,
      );
      result.fold(
        (failure) => emit(RideErrorState(message: failure.message)),
        (estimate) => emit(RideEstimateLoadedState(estimate: estimate)),
      );
    } catch (e) {
      emit(RideErrorState(message: e.toString()));
    }
  }

  Future<void> _onSearchRiders(
    SearchRidersEvent event,
    Emitter<RideState> emit,
  ) async {
    emit(RideLoadingState());
    try {
      final result = await rideRepository.searchNearbyRiders(
        lat: event.pickupLat,
        lng: event.pickupLng,
      );

      // Get current estimate from previous state if available
      RideEstimate? estimate;
      if (state is RideEstimateLoadedState) {
        estimate = (state as RideEstimateLoadedState).estimate;
      }

      result.fold(
        (failure) => emit(RideErrorState(message: failure.message)),
        (riders) => emit(RidersFoundState(
          riders: riders,
          estimate: estimate ?? RideEstimate.empty(),
        )),
      );
    } catch (e) {
      emit(RideErrorState(message: e.toString()));
    }
  }

  Future<void> _onCreateRide(
    CreateRideEvent event,
    Emitter<RideState> emit,
  ) async {
    emit(RideLoadingState());
    try {
      final result = await rideRepository.createRide(
        riderId: event.riderId,
        pickupLat: event.pickupLat,
        pickupLng: event.pickupLng,
        destinationLat: event.destinationLat,
        destinationLng: event.destinationLng,
        amount: event.amount,
      );
      result.fold(
        (failure) => emit(RideErrorState(message: failure.message)),
        (ride) => emit(RideCreatedState(ride: ride)),
      );
    } catch (e) {
      emit(RideErrorState(message: e.toString()));
    }
  }

  Future<void> _onAcceptRide(
    AcceptRideEvent event,
    Emitter<RideState> emit,
  ) async {
    emit(RideLoadingState());
    try {
      final result = await rideRepository.acceptRide(event.rideId);
      result.fold(
        (failure) => emit(RideErrorState(message: failure.message)),
        (ride) => emit(RideAcceptedState(ride: ride)),
      );
    } catch (e) {
      emit(RideErrorState(message: e.toString()));
    }
  }

  Future<void> _onCompleteRide(
    CompleteRideEvent event,
    Emitter<RideState> emit,
  ) async {
    emit(RideLoadingState());
    try {
      final result = await rideRepository.completeRide(event.rideId);
      result.fold(
        (failure) => emit(RideErrorState(message: failure.message)),
        (ride) => emit(RideCompletedState(ride: ride)),
      );
    } catch (e) {
      emit(RideErrorState(message: e.toString()));
    }
  }

  Future<void> _onUpdateRiderStatus(
    UpdateRiderStatusEvent event,
    Emitter<RideState> emit,
  ) async {
    try {
      await rideRepository.updateRiderStatus(event.isOnline);
      emit(RiderStatusUpdatedState(isOnline: event.isOnline));
    } catch (e) {
      emit(RideErrorState(message: e.toString()));
    }
  }

  Future<void> _onLoadRideHistory(
    LoadRideHistoryEvent event,
    Emitter<RideState> emit,
  ) async {
    emit(RideLoadingState());
    try {
      final result = await rideRepository.getRideHistory(
        page: event.page,
        limit: event.limit,
      );
      result.fold(
        (failure) => emit(RideErrorState(message: failure.message)),
        (rides) => emit(RideHistoryLoadedState(rides: rides)),
      );
    } catch (e) {
      emit(RideErrorState(message: e.toString()));
    }
  }
}
