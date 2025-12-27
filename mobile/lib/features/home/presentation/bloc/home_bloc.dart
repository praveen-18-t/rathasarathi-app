import 'package:flutter_bloc/flutter_bloc.dart';

import 'home_event.dart';
import 'home_state.dart';

class HomeBloc extends Bloc<HomeEvent, HomeState> {
  HomeBloc() : super(HomeInitialState()) {
    on<LoadHomeDataEvent>(_onLoadHomeData);
    on<SwitchModeEvent>(_onSwitchMode);
    on<UpdateLocationEvent>(_onUpdateLocation);
  }

  Future<void> _onLoadHomeData(
    LoadHomeDataEvent event,
    Emitter<HomeState> emit,
  ) async {
    emit(HomeLoadingState());
    try {
      // Load user data, recent activities, etc.
      emit(HomeLoadedState(
        isRideMode: true,
        currentCity: 'Hyderabad',
        recentActivities: [],
      ));
    } catch (e) {
      emit(HomeErrorState(message: e.toString()));
    }
  }

  void _onSwitchMode(
    SwitchModeEvent event,
    Emitter<HomeState> emit,
  ) {
    if (state is HomeLoadedState) {
      final currentState = state as HomeLoadedState;
      emit(currentState.copyWith(isRideMode: event.isRideMode));
    }
  }

  void _onUpdateLocation(
    UpdateLocationEvent event,
    Emitter<HomeState> emit,
  ) {
    if (state is HomeLoadedState) {
      final currentState = state as HomeLoadedState;
      emit(currentState.copyWith(currentCity: event.city));
    }
  }
}
