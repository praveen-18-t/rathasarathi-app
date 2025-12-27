import 'package:equatable/equatable.dart';

import '../../domain/entities/ride_entity.dart';
import '../../domain/entities/ride_estimate.dart';
import '../../domain/entities/rider_entity.dart';

abstract class RideState extends Equatable {
  const RideState();

  @override
  List<Object?> get props => [];
}

class RideInitialState extends RideState {}

class RideLoadingState extends RideState {}

class RideEstimateLoadedState extends RideState {
  final RideEstimate estimate;

  const RideEstimateLoadedState({required this.estimate});

  @override
  List<Object?> get props => [estimate];
}

class RidersFoundState extends RideState {
  final List<RiderEntity> riders;
  final RideEstimate estimate;

  const RidersFoundState({
    required this.riders,
    required this.estimate,
  });

  @override
  List<Object?> get props => [riders, estimate];
}

class RideCreatedState extends RideState {
  final RideEntity ride;

  const RideCreatedState({required this.ride});

  @override
  List<Object?> get props => [ride];
}

class RideAcceptedState extends RideState {
  final RideEntity ride;

  const RideAcceptedState({required this.ride});

  @override
  List<Object?> get props => [ride];
}

class RideCompletedState extends RideState {
  final RideEntity ride;

  const RideCompletedState({required this.ride});

  @override
  List<Object?> get props => [ride];
}

class RiderStatusUpdatedState extends RideState {
  final bool isOnline;

  const RiderStatusUpdatedState({required this.isOnline});

  @override
  List<Object?> get props => [isOnline];
}

class RideHistoryLoadedState extends RideState {
  final List<RideEntity> rides;

  const RideHistoryLoadedState({required this.rides});

  @override
  List<Object?> get props => [rides];
}

class RideErrorState extends RideState {
  final String message;

  const RideErrorState({required this.message});

  @override
  List<Object?> get props => [message];
}
