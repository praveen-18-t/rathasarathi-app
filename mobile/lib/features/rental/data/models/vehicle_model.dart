import '../../domain/entities/vehicle_entity.dart';

class VehicleModel extends VehicleEntity {
  const VehicleModel({
    required super.id,
    required super.ownerId,
    required super.ownerName,
    required super.ownerPhone,
    required super.ownerRating,
    required super.model,
    required super.type,
    required super.pricePerHour,
    required super.description,
    required super.features,
    required super.images,
    required super.location,
    required super.latitude,
    required super.longitude,
    required super.isActive,
    required super.isAvailable,
    required super.rating,
    required super.totalRentals,
    required super.createdAt,
    required super.updatedAt,
  });

  factory VehicleModel.fromJson(Map<String, dynamic> json) {
    return VehicleModel(
      id: json['id'] as String,
      ownerId: json['ownerId'] as String,
      ownerName: json['ownerName'] as String,
      ownerPhone: json['ownerPhone'] as String,
      ownerRating: (json['ownerRating'] as num).toDouble(),
      model: json['model'] as String,
      type: VehicleType.values.firstWhere(
        (e) => e.name == json['type'],
        orElse: () => VehicleType.bike,
      ),
      pricePerHour: (json['pricePerHour'] as num).toDouble(),
      description: json['description'] as String,
      features: List<String>.from(json['features'] ?? []),
      images: List<String>.from(json['images'] ?? []),
      location: json['location'] as String,
      latitude: (json['latitude'] as num).toDouble(),
      longitude: (json['longitude'] as num).toDouble(),
      isActive: json['isActive'] as bool,
      isAvailable: json['isAvailable'] as bool,
      rating: (json['rating'] as num?)?.toDouble() ?? 0.0,
      totalRentals: json['totalRentals'] as int? ?? 0,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'ownerId': ownerId,
      'ownerName': ownerName,
      'ownerPhone': ownerPhone,
      'ownerRating': ownerRating,
      'model': model,
      'type': type.name,
      'pricePerHour': pricePerHour,
      'description': description,
      'features': features,
      'images': images,
      'location': location,
      'latitude': latitude,
      'longitude': longitude,
      'isActive': isActive,
      'isAvailable': isAvailable,
      'rating': rating,
      'totalRentals': totalRentals,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
    };
  }

  factory VehicleModel.fromEntity(VehicleEntity entity) {
    return VehicleModel(
      id: entity.id,
      ownerId: entity.ownerId,
      ownerName: entity.ownerName,
      ownerPhone: entity.ownerPhone,
      ownerRating: entity.ownerRating,
      model: entity.model,
      type: entity.type,
      pricePerHour: entity.pricePerHour,
      description: entity.description,
      features: entity.features,
      images: entity.images,
      location: entity.location,
      latitude: entity.latitude,
      longitude: entity.longitude,
      isActive: entity.isActive,
      isAvailable: entity.isAvailable,
      rating: entity.rating,
      totalRentals: entity.totalRentals,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    );
  }
}
