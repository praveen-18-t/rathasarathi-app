import '../../../../core/network/api_client.dart';
import '../../domain/entities/rental_entity.dart';
import '../../domain/entities/vehicle_entity.dart';
import '../models/rental_model.dart';
import '../models/vehicle_model.dart';

abstract class RentalRemoteDataSource {
  Future<List<VehicleEntity>> getAvailableVehicles({
    VehicleType? type,
    double? minPrice,
    double? maxPrice,
    String? location,
  });

  Future<List<VehicleEntity>> getMyVehicles();

  Future<VehicleEntity> getVehicleById(String vehicleId);

  Future<List<VehicleEntity>> searchVehicles(String query);

  Future<VehicleEntity> addVehicle({
    required String model,
    required VehicleType type,
    required double pricePerHour,
    required String description,
    required List<String> features,
    required List<String> images,
    required String location,
  });

  Future<VehicleEntity> updateVehicle({
    required String vehicleId,
    String? model,
    double? pricePerHour,
    String? description,
    List<String>? features,
  });

  Future<void> deleteVehicle(String vehicleId);

  Future<VehicleEntity> toggleVehicleStatus({
    required String vehicleId,
    required bool isActive,
  });

  Future<RentalEntity> createRental({
    required String vehicleId,
    required DateTime startTime,
    required int durationHours,
    required bool withHelmet,
    required bool withInsurance,
    required double totalAmount,
  });

  Future<List<RentalEntity>> getMyRentals({bool asOwner = false});

  Future<RentalEntity> getRentalById(String rentalId);

  Future<void> cancelRental(String rentalId);

  Future<RentalEntity> confirmRental(String rentalId);

  Future<RentalEntity> startRental({
    required String rentalId,
    required String otp,
  });

  Future<RentalEntity> completeRental(String rentalId);
}

class RentalRemoteDataSourceImpl implements RentalRemoteDataSource {
  // ignore: unused_field
  final ApiClient _apiClient;

  RentalRemoteDataSourceImpl({required ApiClient apiClient})
      : _apiClient = apiClient;

  // Mock data for development
  final List<VehicleModel> _mockVehicles = [
    VehicleModel(
      id: 'v1',
      ownerId: 'owner1',
      ownerName: 'Rahul Kumar',
      ownerPhone: '+919876543210',
      ownerRating: 4.8,
      model: 'Honda Activa 6G',
      type: VehicleType.scooter,
      pricePerHour: 50,
      description:
          'Well maintained Activa with great mileage. Perfect for city commute.',
      features: ['Helmet included', 'USB charger', 'Good mileage'],
      images: [
        'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400',
        'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=400',
      ],
      location: 'Koramangala, Bangalore',
      latitude: 12.9352,
      longitude: 77.6245,
      isActive: true,
      isAvailable: true,
      rating: 4.5,
      totalRentals: 45,
      createdAt: DateTime.now().subtract(const Duration(days: 30)),
      updatedAt: DateTime.now(),
    ),
    VehicleModel(
      id: 'v2',
      ownerId: 'owner2',
      ownerName: 'Priya Sharma',
      ownerPhone: '+919876543211',
      ownerRating: 4.9,
      model: 'Royal Enfield Classic 350',
      type: VehicleType.bike,
      pricePerHour: 100,
      description: 'Classic 350 in excellent condition. Great for long rides.',
      features: ['Helmet included', 'Saddle bags', 'First aid kit'],
      images: [
        'https://images.unsplash.com/photo-1558981359-219d6364c9c8?w=400',
        'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?w=400',
      ],
      location: 'Indiranagar, Bangalore',
      latitude: 12.9784,
      longitude: 77.6408,
      isActive: true,
      isAvailable: true,
      rating: 4.8,
      totalRentals: 78,
      createdAt: DateTime.now().subtract(const Duration(days: 60)),
      updatedAt: DateTime.now(),
    ),
    VehicleModel(
      id: 'v3',
      ownerId: 'owner3',
      ownerName: 'Amit Patel',
      ownerPhone: '+919876543212',
      ownerRating: 4.7,
      model: 'TVS Jupiter',
      type: VehicleType.scooter,
      pricePerHour: 40,
      description: 'Budget-friendly scooter with excellent mileage.',
      features: ['Mobile holder', 'Storage box', 'Good suspension'],
      images: [
        'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=400',
      ],
      location: 'HSR Layout, Bangalore',
      latitude: 12.9116,
      longitude: 77.6389,
      isActive: true,
      isAvailable: true,
      rating: 4.3,
      totalRentals: 32,
      createdAt: DateTime.now().subtract(const Duration(days: 15)),
      updatedAt: DateTime.now(),
    ),
    VehicleModel(
      id: 'v4',
      ownerId: 'owner4',
      ownerName: 'Suresh Reddy',
      ownerPhone: '+919876543213',
      ownerRating: 4.6,
      model: 'Maruti Swift',
      type: VehicleType.car,
      pricePerHour: 200,
      description:
          'Comfortable hatchback perfect for city and outstation trips.',
      features: ['AC', 'Bluetooth audio', 'GPS navigation', 'Fuel efficient'],
      images: [
        'https://images.unsplash.com/photo-1493238792000-8113da705763?w=400',
        'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400',
      ],
      location: 'Whitefield, Bangalore',
      latitude: 12.9698,
      longitude: 77.7500,
      isActive: true,
      isAvailable: true,
      rating: 4.6,
      totalRentals: 56,
      createdAt: DateTime.now().subtract(const Duration(days: 45)),
      updatedAt: DateTime.now(),
    ),
    VehicleModel(
      id: 'v5',
      ownerId: 'owner1',
      ownerName: 'Rahul Kumar',
      ownerPhone: '+919876543210',
      ownerRating: 4.8,
      model: 'Bajaj Pulsar 150',
      type: VehicleType.bike,
      pricePerHour: 60,
      description: 'Sporty bike with good performance and mileage.',
      features: ['Helmet included', 'Side mirrors', 'Well serviced'],
      images: [
        'https://images.unsplash.com/photo-1547549082-6bc09f2049ae?w=400',
      ],
      location: 'Electronic City, Bangalore',
      latitude: 12.8456,
      longitude: 77.6603,
      isActive: true,
      isAvailable: true,
      rating: 4.4,
      totalRentals: 23,
      createdAt: DateTime.now().subtract(const Duration(days: 20)),
      updatedAt: DateTime.now(),
    ),
  ];

  final List<RentalModel> _mockRentals = [];

  @override
  Future<List<VehicleEntity>> getAvailableVehicles({
    VehicleType? type,
    double? minPrice,
    double? maxPrice,
    String? location,
  }) async {
    await Future.delayed(const Duration(milliseconds: 800));

    var filtered = _mockVehicles.where((v) => v.isActive && v.isAvailable);

    if (type != null) {
      filtered = filtered.where((v) => v.type == type);
    }
    if (minPrice != null) {
      filtered = filtered.where((v) => v.pricePerHour >= minPrice);
    }
    if (maxPrice != null) {
      filtered = filtered.where((v) => v.pricePerHour <= maxPrice);
    }
    if (location != null && location.isNotEmpty) {
      filtered = filtered.where(
          (v) => v.location.toLowerCase().contains(location.toLowerCase()));
    }

    return filtered.toList();
  }

  @override
  Future<List<VehicleEntity>> getMyVehicles() async {
    await Future.delayed(const Duration(milliseconds: 800));
    // In real app, filter by current user's ID
    return _mockVehicles.where((v) => v.ownerId == 'owner1').toList();
  }

  @override
  Future<VehicleEntity> getVehicleById(String vehicleId) async {
    await Future.delayed(const Duration(milliseconds: 500));
    return _mockVehicles.firstWhere((v) => v.id == vehicleId);
  }

  @override
  Future<List<VehicleEntity>> searchVehicles(String query) async {
    await Future.delayed(const Duration(milliseconds: 600));
    final lowercaseQuery = query.toLowerCase();
    return _mockVehicles
        .where((v) =>
            v.model.toLowerCase().contains(lowercaseQuery) ||
            v.description.toLowerCase().contains(lowercaseQuery) ||
            v.location.toLowerCase().contains(lowercaseQuery))
        .toList();
  }

  @override
  Future<VehicleEntity> addVehicle({
    required String model,
    required VehicleType type,
    required double pricePerHour,
    required String description,
    required List<String> features,
    required List<String> images,
    required String location,
  }) async {
    await Future.delayed(const Duration(seconds: 1));

    final newVehicle = VehicleModel(
      id: 'v${DateTime.now().millisecondsSinceEpoch}',
      ownerId: 'current_user', // In real app, use actual user ID
      ownerName: 'Current User',
      ownerPhone: '+919876543200',
      ownerRating: 5.0,
      model: model,
      type: type,
      pricePerHour: pricePerHour,
      description: description,
      features: features,
      images: images,
      location: location,
      latitude: 12.9352, // In real app, geocode location
      longitude: 77.6245,
      isActive: true,
      isAvailable: true,
      rating: 0.0,
      totalRentals: 0,
      createdAt: DateTime.now(),
      updatedAt: DateTime.now(),
    );

    _mockVehicles.add(newVehicle);
    return newVehicle;
  }

  @override
  Future<VehicleEntity> updateVehicle({
    required String vehicleId,
    String? model,
    double? pricePerHour,
    String? description,
    List<String>? features,
  }) async {
    await Future.delayed(const Duration(milliseconds: 800));

    final index = _mockVehicles.indexWhere((v) => v.id == vehicleId);
    if (index == -1) throw Exception('Vehicle not found');

    final updated = _mockVehicles[index].copyWith(
      model: model,
      pricePerHour: pricePerHour,
      description: description,
      features: features,
      updatedAt: DateTime.now(),
    );

    _mockVehicles[index] = updated as VehicleModel;
    return updated;
  }

  @override
  Future<void> deleteVehicle(String vehicleId) async {
    await Future.delayed(const Duration(milliseconds: 500));
    _mockVehicles.removeWhere((v) => v.id == vehicleId);
  }

  @override
  Future<VehicleEntity> toggleVehicleStatus({
    required String vehicleId,
    required bool isActive,
  }) async {
    await Future.delayed(const Duration(milliseconds: 500));

    final index = _mockVehicles.indexWhere((v) => v.id == vehicleId);
    if (index == -1) throw Exception('Vehicle not found');

    final updated = _mockVehicles[index].copyWith(
      isActive: isActive,
      updatedAt: DateTime.now(),
    );

    _mockVehicles[index] = updated as VehicleModel;
    return updated;
  }

  @override
  Future<RentalEntity> createRental({
    required String vehicleId,
    required DateTime startTime,
    required int durationHours,
    required bool withHelmet,
    required bool withInsurance,
    required double totalAmount,
  }) async {
    await Future.delayed(const Duration(seconds: 1));

    final vehicle = _mockVehicles.firstWhere((v) => v.id == vehicleId);

    final basePrice = vehicle.pricePerHour * durationHours;
    final helmetPrice = withHelmet ? 50.0 : 0.0;
    final insurancePrice = withInsurance ? 20.0 * durationHours : 0.0;
    final platformFee = (basePrice + helmetPrice + insurancePrice) * 0.02;
    final ownerEarnings = basePrice + helmetPrice + insurancePrice;

    final rental = RentalModel(
      id: 'r${DateTime.now().millisecondsSinceEpoch}',
      vehicleId: vehicleId,
      vehicleModel: vehicle.model,
      vehicleType: vehicle.type,
      vehicleImage: vehicle.images.isNotEmpty ? vehicle.images.first : '',
      renterId: 'current_user',
      renterName: 'Current User',
      renterPhone: '+919876543200',
      ownerId: vehicle.ownerId,
      ownerName: vehicle.ownerName,
      ownerPhone: vehicle.ownerPhone,
      startTime: startTime,
      endTime: startTime.add(Duration(hours: durationHours)),
      durationHours: durationHours,
      basePrice: basePrice,
      helmetPrice: helmetPrice,
      insurancePrice: insurancePrice,
      platformFee: platformFee,
      totalAmount: totalAmount,
      ownerEarnings: ownerEarnings,
      withHelmet: withHelmet,
      withInsurance: withInsurance,
      status: RentalStatus.pending,
      pickupLocation: vehicle.location,
      pickupLatitude: vehicle.latitude,
      pickupLongitude: vehicle.longitude,
      otp: '${1000 + _mockRentals.length}',
      createdAt: DateTime.now(),
      updatedAt: DateTime.now(),
    );

    _mockRentals.add(rental);
    return rental;
  }

  @override
  Future<List<RentalEntity>> getMyRentals({bool asOwner = false}) async {
    await Future.delayed(const Duration(milliseconds: 800));

    if (asOwner) {
      return _mockRentals.where((r) => r.ownerId == 'current_user').toList();
    }
    return _mockRentals.where((r) => r.renterId == 'current_user').toList();
  }

  @override
  Future<RentalEntity> getRentalById(String rentalId) async {
    await Future.delayed(const Duration(milliseconds: 500));
    return _mockRentals.firstWhere((r) => r.id == rentalId);
  }

  @override
  Future<void> cancelRental(String rentalId) async {
    await Future.delayed(const Duration(milliseconds: 500));

    final index = _mockRentals.indexWhere((r) => r.id == rentalId);
    if (index == -1) throw Exception('Rental not found');

    _mockRentals[index] = _mockRentals[index].copyWith(
      status: RentalStatus.cancelled,
      updatedAt: DateTime.now(),
    ) as RentalModel;
  }

  @override
  Future<RentalEntity> confirmRental(String rentalId) async {
    await Future.delayed(const Duration(milliseconds: 500));

    final index = _mockRentals.indexWhere((r) => r.id == rentalId);
    if (index == -1) throw Exception('Rental not found');

    final updated = _mockRentals[index].copyWith(
      status: RentalStatus.confirmed,
      updatedAt: DateTime.now(),
    ) as RentalModel;

    _mockRentals[index] = updated;
    return updated;
  }

  @override
  Future<RentalEntity> startRental({
    required String rentalId,
    required String otp,
  }) async {
    await Future.delayed(const Duration(milliseconds: 500));

    final index = _mockRentals.indexWhere((r) => r.id == rentalId);
    if (index == -1) throw Exception('Rental not found');

    if (_mockRentals[index].otp != otp) {
      throw Exception('Invalid OTP');
    }

    final updated = _mockRentals[index].copyWith(
      status: RentalStatus.active,
      pickedUpAt: DateTime.now(),
      updatedAt: DateTime.now(),
    ) as RentalModel;

    _mockRentals[index] = updated;
    return updated;
  }

  @override
  Future<RentalEntity> completeRental(String rentalId) async {
    await Future.delayed(const Duration(milliseconds: 500));

    final index = _mockRentals.indexWhere((r) => r.id == rentalId);
    if (index == -1) throw Exception('Rental not found');

    final updated = _mockRentals[index].copyWith(
      status: RentalStatus.completed,
      returnedAt: DateTime.now(),
      updatedAt: DateTime.now(),
    ) as RentalModel;

    _mockRentals[index] = updated;
    return updated;
  }
}
