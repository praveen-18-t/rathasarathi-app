import 'package:equatable/equatable.dart';

class RideEstimate extends Equatable {
  final double distance; // in km
  final double duration; // in minutes
  final double baseFare;
  final double distanceFare;
  final double platformFee;
  final double totalAmount;
  final double ownerReceives;

  const RideEstimate({
    required this.distance,
    required this.duration,
    required this.baseFare,
    required this.distanceFare,
    required this.platformFee,
    required this.totalAmount,
    required this.ownerReceives,
  });

  factory RideEstimate.empty() {
    return const RideEstimate(
      distance: 0,
      duration: 0,
      baseFare: 0,
      distanceFare: 0,
      platformFee: 0,
      totalAmount: 0,
      ownerReceives: 0,
    );
  }

  factory RideEstimate.fromJson(Map<String, dynamic> json) {
    return RideEstimate(
      distance: (json['distance'] ?? 0).toDouble(),
      duration: (json['duration'] ?? 0).toDouble(),
      baseFare: (json['baseFare'] ?? 0).toDouble(),
      distanceFare: (json['distanceFare'] ?? 0).toDouble(),
      platformFee: (json['platformFee'] ?? 0).toDouble(),
      totalAmount: (json['totalAmount'] ?? 0).toDouble(),
      ownerReceives: (json['ownerReceives'] ?? 0).toDouble(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'distance': distance,
      'duration': duration,
      'baseFare': baseFare,
      'distanceFare': distanceFare,
      'platformFee': platformFee,
      'totalAmount': totalAmount,
      'ownerReceives': ownerReceives,
    };
  }

  @override
  List<Object?> get props => [
        distance,
        duration,
        baseFare,
        distanceFare,
        platformFee,
        totalAmount,
        ownerReceives,
      ];
}
