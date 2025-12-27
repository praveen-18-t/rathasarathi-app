import 'package:equatable/equatable.dart';

enum VehicleType { bike, scooter, car }

class VehicleEntity extends Equatable {
  final String id;
  final String ownerId;
  final String ownerName;
  final String ownerPhone;
  final double ownerRating;
  final String model;
  final VehicleType type;
  final double pricePerHour;
  final String description;
  final List<String> features;
  final List<String> images;
  final String location;
  final double latitude;
  final double longitude;
  final bool isActive;
  final bool isAvailable;
  final double rating;
  final int totalRentals;
  final DateTime createdAt;
  final DateTime updatedAt;

  const VehicleEntity({
    required this.id,
    required this.ownerId,
    required this.ownerName,
    required this.ownerPhone,
    required this.ownerRating,
    required this.model,
    required this.type,
    required this.pricePerHour,
    required this.description,
    required this.features,
    required this.images,
    required this.location,
    required this.latitude,
    required this.longitude,
    required this.isActive,
    required this.isAvailable,
    required this.rating,
    required this.totalRentals,
    required this.createdAt,
    required this.updatedAt,
  });

  VehicleEntity copyWith({
    String? id,
    String? ownerId,
    String? ownerName,
    String? ownerPhone,
    double? ownerRating,
    String? model,
    VehicleType? type,
    double? pricePerHour,
    String? description,
    List<String>? features,
    List<String>? images,
    String? location,
    double? latitude,
    double? longitude,
    bool? isActive,
    bool? isAvailable,
    double? rating,
    int? totalRentals,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return VehicleEntity(
      id: id ?? this.id,
      ownerId: ownerId ?? this.ownerId,
      ownerName: ownerName ?? this.ownerName,
      ownerPhone: ownerPhone ?? this.ownerPhone,
      ownerRating: ownerRating ?? this.ownerRating,
      model: model ?? this.model,
      type: type ?? this.type,
      pricePerHour: pricePerHour ?? this.pricePerHour,
      description: description ?? this.description,
      features: features ?? this.features,
      images: images ?? this.images,
      location: location ?? this.location,
      latitude: latitude ?? this.latitude,
      longitude: longitude ?? this.longitude,
      isActive: isActive ?? this.isActive,
      isAvailable: isAvailable ?? this.isAvailable,
      rating: rating ?? this.rating,
      totalRentals: totalRentals ?? this.totalRentals,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  String get typeDisplayName {
    switch (type) {
      case VehicleType.bike:
        return 'Bike';
      case VehicleType.scooter:
        return 'Scooter';
      case VehicleType.car:
        return 'Car';
    }
  }

  @override
  List<Object?> get props => [
        id,
        ownerId,
        ownerName,
        ownerPhone,
        ownerRating,
        model,
        type,
        pricePerHour,
        description,
        features,
        images,
        location,
        latitude,
        longitude,
        isActive,
        isAvailable,
        rating,
        totalRentals,
        createdAt,
        updatedAt,
      ];
}
