import 'package:equatable/equatable.dart';

abstract class HomeEvent extends Equatable {
  const HomeEvent();

  @override
  List<Object?> get props => [];
}

class LoadHomeDataEvent extends HomeEvent {
  const LoadHomeDataEvent();
}

class SwitchModeEvent extends HomeEvent {
  final bool isRideMode;

  const SwitchModeEvent({required this.isRideMode});

  @override
  List<Object?> get props => [isRideMode];
}

class UpdateLocationEvent extends HomeEvent {
  final String city;

  const UpdateLocationEvent({required this.city});

  @override
  List<Object?> get props => [city];
}
