import 'package:equatable/equatable.dart';

abstract class HomeState extends Equatable {
  const HomeState();

  @override
  List<Object?> get props => [];
}

class HomeInitialState extends HomeState {}

class HomeLoadingState extends HomeState {}

class HomeLoadedState extends HomeState {
  final bool isRideMode;
  final String currentCity;
  final List<dynamic> recentActivities;

  const HomeLoadedState({
    required this.isRideMode,
    required this.currentCity,
    required this.recentActivities,
  });

  @override
  List<Object?> get props => [isRideMode, currentCity, recentActivities];

  HomeLoadedState copyWith({
    bool? isRideMode,
    String? currentCity,
    List<dynamic>? recentActivities,
  }) {
    return HomeLoadedState(
      isRideMode: isRideMode ?? this.isRideMode,
      currentCity: currentCity ?? this.currentCity,
      recentActivities: recentActivities ?? this.recentActivities,
    );
  }
}

class HomeErrorState extends HomeState {
  final String message;

  const HomeErrorState({required this.message});

  @override
  List<Object?> get props => [message];
}
