import 'package:equatable/equatable.dart';

import 'vehicle_entity.dart';

enum RentalStatus {
  pending,
  confirmed,
  active,
  completed,
  cancelled,
  disputed,
}

class RentalEntity extends Equatable {
  final String id;
  final String vehicleId;
  final String vehicleModel;
  final VehicleType vehicleType;
  final String vehicleImage;
  final String renterId;
  final String renterName;
  final String renterPhone;
  final String ownerId;
  final String ownerName;
  final String ownerPhone;
  final DateTime startTime;
  final DateTime endTime;
  final int durationHours;
  final double basePrice;
  final double helmetPrice;
  final double insurancePrice;
  final double platformFee;
  final double totalAmount;
  final double ownerEarnings;
  final bool withHelmet;
  final bool withInsurance;
  final RentalStatus status;
  final String? pickupLocation;
  final double? pickupLatitude;
  final double? pickupLongitude;
  final String? otp;
  final DateTime? pickedUpAt;
  final DateTime? returnedAt;
  final String? cancellationReason;
  final DateTime createdAt;
  final DateTime updatedAt;

  const RentalEntity({
    required this.id,
    required this.vehicleId,
    required this.vehicleModel,
    required this.vehicleType,
    required this.vehicleImage,
    required this.renterId,
    required this.renterName,
    required this.renterPhone,
    required this.ownerId,
    required this.ownerName,
    required this.ownerPhone,
    required this.startTime,
    required this.endTime,
    required this.durationHours,
    required this.basePrice,
    required this.helmetPrice,
    required this.insurancePrice,
    required this.platformFee,
    required this.totalAmount,
    required this.ownerEarnings,
    required this.withHelmet,
    required this.withInsurance,
    required this.status,
    this.pickupLocation,
    this.pickupLatitude,
    this.pickupLongitude,
    this.otp,
    this.pickedUpAt,
    this.returnedAt,
    this.cancellationReason,
    required this.createdAt,
    required this.updatedAt,
  });

  RentalEntity copyWith({
    String? id,
    String? vehicleId,
    String? vehicleModel,
    VehicleType? vehicleType,
    String? vehicleImage,
    String? renterId,
    String? renterName,
    String? renterPhone,
    String? ownerId,
    String? ownerName,
    String? ownerPhone,
    DateTime? startTime,
    DateTime? endTime,
    int? durationHours,
    double? basePrice,
    double? helmetPrice,
    double? insurancePrice,
    double? platformFee,
    double? totalAmount,
    double? ownerEarnings,
    bool? withHelmet,
    bool? withInsurance,
    RentalStatus? status,
    String? pickupLocation,
    double? pickupLatitude,
    double? pickupLongitude,
    String? otp,
    DateTime? pickedUpAt,
    DateTime? returnedAt,
    String? cancellationReason,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return RentalEntity(
      id: id ?? this.id,
      vehicleId: vehicleId ?? this.vehicleId,
      vehicleModel: vehicleModel ?? this.vehicleModel,
      vehicleType: vehicleType ?? this.vehicleType,
      vehicleImage: vehicleImage ?? this.vehicleImage,
      renterId: renterId ?? this.renterId,
      renterName: renterName ?? this.renterName,
      renterPhone: renterPhone ?? this.renterPhone,
      ownerId: ownerId ?? this.ownerId,
      ownerName: ownerName ?? this.ownerName,
      ownerPhone: ownerPhone ?? this.ownerPhone,
      startTime: startTime ?? this.startTime,
      endTime: endTime ?? this.endTime,
      durationHours: durationHours ?? this.durationHours,
      basePrice: basePrice ?? this.basePrice,
      helmetPrice: helmetPrice ?? this.helmetPrice,
      insurancePrice: insurancePrice ?? this.insurancePrice,
      platformFee: platformFee ?? this.platformFee,
      totalAmount: totalAmount ?? this.totalAmount,
      ownerEarnings: ownerEarnings ?? this.ownerEarnings,
      withHelmet: withHelmet ?? this.withHelmet,
      withInsurance: withInsurance ?? this.withInsurance,
      status: status ?? this.status,
      pickupLocation: pickupLocation ?? this.pickupLocation,
      pickupLatitude: pickupLatitude ?? this.pickupLatitude,
      pickupLongitude: pickupLongitude ?? this.pickupLongitude,
      otp: otp ?? this.otp,
      pickedUpAt: pickedUpAt ?? this.pickedUpAt,
      returnedAt: returnedAt ?? this.returnedAt,
      cancellationReason: cancellationReason ?? this.cancellationReason,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  String get statusDisplayName {
    switch (status) {
      case RentalStatus.pending:
        return 'Pending';
      case RentalStatus.confirmed:
        return 'Confirmed';
      case RentalStatus.active:
        return 'In Progress';
      case RentalStatus.completed:
        return 'Completed';
      case RentalStatus.cancelled:
        return 'Cancelled';
      case RentalStatus.disputed:
        return 'Disputed';
    }
  }

  bool get canCancel =>
      status == RentalStatus.pending || status == RentalStatus.confirmed;

  bool get isUpcoming =>
      status == RentalStatus.pending || status == RentalStatus.confirmed;

  bool get isOngoing => status == RentalStatus.active;

  bool get isPast =>
      status == RentalStatus.completed ||
      status == RentalStatus.cancelled ||
      status == RentalStatus.disputed;

  Duration get remainingTime {
    if (status != RentalStatus.active) return Duration.zero;
    final remaining = endTime.difference(DateTime.now());
    return remaining.isNegative ? Duration.zero : remaining;
  }

  @override
  List<Object?> get props => [
        id,
        vehicleId,
        vehicleModel,
        vehicleType,
        vehicleImage,
        renterId,
        renterName,
        renterPhone,
        ownerId,
        ownerName,
        ownerPhone,
        startTime,
        endTime,
        durationHours,
        basePrice,
        helmetPrice,
        insurancePrice,
        platformFee,
        totalAmount,
        ownerEarnings,
        withHelmet,
        withInsurance,
        status,
        pickupLocation,
        pickupLatitude,
        pickupLongitude,
        otp,
        pickedUpAt,
        returnedAt,
        cancellationReason,
        createdAt,
        updatedAt,
      ];
}
