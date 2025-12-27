import 'package:equatable/equatable.dart';

abstract class RideEvent extends Equatable {
  const RideEvent();

  @override
  List<Object?> get props => [];
}

class GetRideEstimateEvent extends RideEvent {
  final double pickupLat;
  final double pickupLng;
  final double destinationLat;
  final double destinationLng;

  const GetRideEstimateEvent({
    required this.pickupLat,
    required this.pickupLng,
    required this.destinationLat,
    required this.destinationLng,
  });

  @override
  List<Object?> get props =>
      [pickupLat, pickupLng, destinationLat, destinationLng];
}

class SearchRidersEvent extends RideEvent {
  final double pickupLat;
  final double pickupLng;

  const SearchRidersEvent({
    required this.pickupLat,
    required this.pickupLng,
  });

  @override
  List<Object?> get props => [pickupLat, pickupLng];
}

class CreateRideEvent extends RideEvent {
  final String riderId;
  final double pickupLat;
  final double pickupLng;
  final double destinationLat;
  final double destinationLng;
  final double amount;

  const CreateRideEvent({
    required this.riderId,
    required this.pickupLat,
    required this.pickupLng,
    required this.destinationLat,
    required this.destinationLng,
    required this.amount,
  });

  @override
  List<Object?> get props =>
      [riderId, pickupLat, pickupLng, destinationLat, destinationLng, amount];
}

class AcceptRideEvent extends RideEvent {
  final String rideId;

  const AcceptRideEvent({required this.rideId});

  @override
  List<Object?> get props => [rideId];
}

class CompleteRideEvent extends RideEvent {
  final String rideId;

  const CompleteRideEvent({required this.rideId});

  @override
  List<Object?> get props => [rideId];
}

class UpdateRiderStatusEvent extends RideEvent {
  final bool isOnline;

  const UpdateRiderStatusEvent({required this.isOnline});

  @override
  List<Object?> get props => [isOnline];
}

class LoadRideHistoryEvent extends RideEvent {
  final int page;
  final int limit;

  const LoadRideHistoryEvent({this.page = 1, this.limit = 20});

  @override
  List<Object?> get props => [page, limit];
}
