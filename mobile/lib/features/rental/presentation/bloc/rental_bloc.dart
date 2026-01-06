import 'package:flutter_bloc/flutter_bloc.dart';

import '../../domain/repositories/rental_repository.dart';
import 'rental_event.dart';
import 'rental_state.dart';

class RentalBloc extends Bloc<RentalEvent, RentalState> {
  final RentalRepository _rentalRepository;

  RentalBloc({required RentalRepository rentalRepository})
      : _rentalRepository = rentalRepository,
        super(RentalInitialState()) {
    on<LoadAvailableVehiclesEvent>(_onLoadAvailableVehicles);
    on<LoadVehiclesEvent>(_onLoadVehicles);
    on<LoadMyVehiclesEvent>(_onLoadMyVehicles);
    on<LoadVehicleDetailEvent>(_onLoadVehicleDetail);
    on<AddVehicleEvent>(_onAddVehicle);
    on<UpdateVehicleEvent>(_onUpdateVehicle);
    on<DeleteVehicleEvent>(_onDeleteVehicle);
    on<ToggleVehicleStatusEvent>(_onToggleVehicleStatus);
    on<CreateRentalBookingEvent>(_onCreateRentalBooking);
    on<LoadMyRentalsEvent>(_onLoadMyRentals);
    on<LoadRentalDetailEvent>(_onLoadRentalDetail);
    on<CancelRentalEvent>(_onCancelRental);
    on<FilterVehiclesEvent>(_onFilterVehicles);
    on<SearchVehiclesEvent>(_onSearchVehicles);
  }

  Future<void> _onLoadVehicles(
    LoadVehiclesEvent event,
    Emitter<RentalState> emit,
  ) async {
    emit(RentalLoadingState());

    final result = await _rentalRepository.getAvailableVehicles();

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (vehicles) => emit(AvailableVehiclesLoadedState(vehicles: vehicles)),
    );
  }

  Future<void> _onLoadAvailableVehicles(
    LoadAvailableVehiclesEvent event,
    Emitter<RentalState> emit,
  ) async {
    emit(RentalLoadingState());

    final result = await _rentalRepository.getAvailableVehicles(
      type: event.vehicleType,
      location: event.location,
    );

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (vehicles) => emit(AvailableVehiclesLoadedState(vehicles: vehicles)),
    );
  }

  Future<void> _onLoadMyVehicles(
    LoadMyVehiclesEvent event,
    Emitter<RentalState> emit,
  ) async {
    emit(RentalLoadingState());

    final result = await _rentalRepository.getMyVehicles();

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (vehicles) => emit(MyVehiclesLoadedState(vehicles: vehicles)),
    );
  }

  Future<void> _onLoadVehicleDetail(
    LoadVehicleDetailEvent event,
    Emitter<RentalState> emit,
  ) async {
    emit(RentalLoadingState());

    final result = await _rentalRepository.getVehicleById(event.vehicleId);

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (vehicle) => emit(VehicleDetailLoadedState(vehicle: vehicle)),
    );
  }

  Future<void> _onAddVehicle(
    AddVehicleEvent event,
    Emitter<RentalState> emit,
  ) async {
    emit(RentalLoadingState());

    final result = await _rentalRepository.addVehicle(
      model: event.model,
      type: event.type,
      pricePerHour: event.pricePerHour,
      description: event.description,
      features: event.features,
      images: event.images,
      location: event.location,
    );

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (vehicle) => emit(VehicleAddedState(vehicle: vehicle)),
    );
  }

  Future<void> _onUpdateVehicle(
    UpdateVehicleEvent event,
    Emitter<RentalState> emit,
  ) async {
    emit(RentalLoadingState());

    final result = await _rentalRepository.updateVehicle(
      vehicleId: event.vehicleId,
      model: event.model,
      pricePerHour: event.pricePerHour,
      description: event.description,
      features: event.features,
    );

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (vehicle) => emit(VehicleUpdatedState(vehicle: vehicle)),
    );
  }

  Future<void> _onDeleteVehicle(
    DeleteVehicleEvent event,
    Emitter<RentalState> emit,
  ) async {
    emit(RentalLoadingState());

    final result = await _rentalRepository.deleteVehicle(event.vehicleId);

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (_) => emit(VehicleDeletedState(vehicleId: event.vehicleId)),
    );
  }

  Future<void> _onToggleVehicleStatus(
    ToggleVehicleStatusEvent event,
    Emitter<RentalState> emit,
  ) async {
    final result = await _rentalRepository.toggleVehicleStatus(
      vehicleId: event.vehicleId,
      isActive: event.isActive,
    );

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (vehicle) {
        add(const LoadMyVehiclesEvent());
      },
    );
  }

  Future<void> _onCreateRentalBooking(
    CreateRentalBookingEvent event,
    Emitter<RentalState> emit,
  ) async {
    emit(RentalLoadingState());

    final result = await _rentalRepository.createRental(
      vehicleId: event.vehicleId,
      startTime: event.startTime,
      durationHours: event.durationHours,
      withHelmet: event.withHelmet,
      withInsurance: event.withInsurance,
      totalAmount: event.totalAmount,
    );

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (rental) => emit(RentalBookingCreatedState(rental: rental)),
    );
  }

  Future<void> _onLoadMyRentals(
    LoadMyRentalsEvent event,
    Emitter<RentalState> emit,
  ) async {
    emit(RentalLoadingState());

    final result = await _rentalRepository.getMyRentals(
      asOwner: event.asOwner,
    );

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (rentals) => emit(MyRentalsLoadedState(rentals: rentals)),
    );
  }

  Future<void> _onLoadRentalDetail(
    LoadRentalDetailEvent event,
    Emitter<RentalState> emit,
  ) async {
    emit(RentalLoadingState());

    final result = await _rentalRepository.getRentalById(event.rentalId);

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (rental) => emit(RentalDetailLoadedState(rental: rental)),
    );
  }

  Future<void> _onCancelRental(
    CancelRentalEvent event,
    Emitter<RentalState> emit,
  ) async {
    emit(RentalLoadingState());

    final result = await _rentalRepository.cancelRental(event.rentalId);

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (_) => emit(RentalCancelledState(rentalId: event.rentalId)),
    );
  }

  Future<void> _onFilterVehicles(
    FilterVehiclesEvent event,
    Emitter<RentalState> emit,
  ) async {
    emit(RentalLoadingState());

    final result = await _rentalRepository.getAvailableVehicles(
      type: event.vehicleType,
      minPrice: event.minPrice,
      maxPrice: event.maxPrice,
      location: event.location,
    );

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (vehicles) => emit(AvailableVehiclesLoadedState(vehicles: vehicles)),
    );
  }

  Future<void> _onSearchVehicles(
    SearchVehiclesEvent event,
    Emitter<RentalState> emit,
  ) async {
    emit(RentalLoadingState());

    final result = await _rentalRepository.searchVehicles(event.query);

    result.fold(
      (failure) => emit(RentalErrorState(message: failure.message)),
      (vehicles) => emit(AvailableVehiclesLoadedState(vehicles: vehicles)),
    );
  }
}
