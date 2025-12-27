import 'package:equatable/equatable.dart';

class RideEntity extends Equatable {
  final String id;
  final String riderId;
  final String customerId;
  final double pickupLat;
  final double pickupLng;
  final String pickupAddress;
  final double destinationLat;
  final double destinationLng;
  final String destinationAddress;
  final double distance;
  final double amountPaid;
  final double platformFee;
  final double riderReceives;
  final String status; // pending, accepted, in_progress, completed, cancelled
  final DateTime createdAt;
  final DateTime? completedAt;

  // Rider info
  final String? riderName;
  final String? riderPhone;
  final String? vehicleNumber;
  final String? vehicleModel;

  const RideEntity({
    required this.id,
    required this.riderId,
    required this.customerId,
    required this.pickupLat,
    required this.pickupLng,
    required this.pickupAddress,
    required this.destinationLat,
    required this.destinationLng,
    required this.destinationAddress,
    required this.distance,
    required this.amountPaid,
    required this.platformFee,
    required this.riderReceives,
    required this.status,
    required this.createdAt,
    this.completedAt,
    this.riderName,
    this.riderPhone,
    this.vehicleNumber,
    this.vehicleModel,
  });

  factory RideEntity.fromJson(Map<String, dynamic> json) {
    return RideEntity(
      id: json['_id'] ?? json['id'],
      riderId: json['riderId'],
      customerId: json['customerId'],
      pickupLat: (json['pickup']['lat'] ?? 0).toDouble(),
      pickupLng: (json['pickup']['lng'] ?? 0).toDouble(),
      pickupAddress: json['pickup']['address'] ?? '',
      destinationLat: (json['destination']['lat'] ?? 0).toDouble(),
      destinationLng: (json['destination']['lng'] ?? 0).toDouble(),
      destinationAddress: json['destination']['address'] ?? '',
      distance: (json['distance'] ?? 0).toDouble(),
      amountPaid: (json['amountPaid'] ?? 0).toDouble(),
      platformFee: (json['platformFee'] ?? 0).toDouble(),
      riderReceives: (json['riderReceives'] ?? 0).toDouble(),
      status: json['status'] ?? 'pending',
      createdAt: DateTime.parse(json['createdAt']),
      completedAt: json['completedAt'] != null
          ? DateTime.parse(json['completedAt'])
          : null,
      riderName: json['rider']?['name'],
      riderPhone: json['rider']?['phone'],
      vehicleNumber: json['rider']?['vehicleNumber'],
      vehicleModel: json['rider']?['vehicleModel'],
    );
  }

  @override
  List<Object?> get props => [
        id,
        riderId,
        customerId,
        pickupLat,
        pickupLng,
        destinationLat,
        destinationLng,
        status,
        createdAt,
      ];
}
