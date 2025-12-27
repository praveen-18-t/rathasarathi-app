import 'package:equatable/equatable.dart';

class RiderEntity extends Equatable {
  final String id;
  final String name;
  final String phone;
  final String? profilePhoto;
  final String vehicleType;
  final String vehicleModel;
  final String vehicleNumber;
  final double rating;
  final int totalRides;
  final double distanceAway; // in km
  final int etaMinutes;
  final bool isOnline;

  const RiderEntity({
    required this.id,
    required this.name,
    required this.phone,
    this.profilePhoto,
    required this.vehicleType,
    required this.vehicleModel,
    required this.vehicleNumber,
    required this.rating,
    required this.totalRides,
    required this.distanceAway,
    required this.etaMinutes,
    required this.isOnline,
  });

  factory RiderEntity.fromJson(Map<String, dynamic> json) {
    return RiderEntity(
      id: json['_id'] ?? json['id'],
      name: json['name'] ?? '',
      phone: json['phone'] ?? '',
      profilePhoto: json['profilePhoto'],
      vehicleType: json['vehicleType'] ?? '',
      vehicleModel: json['vehicleModel'] ?? '',
      vehicleNumber: json['vehicleNumber'] ?? '',
      rating: (json['rating'] ?? 0).toDouble(),
      totalRides: json['totalRides'] ?? 0,
      distanceAway: (json['distanceAway'] ?? 0).toDouble(),
      etaMinutes: json['etaMinutes'] ?? 0,
      isOnline: json['isOnline'] ?? false,
    );
  }

  @override
  List<Object?> get props => [id, name, phone, vehicleNumber, isOnline];
}
