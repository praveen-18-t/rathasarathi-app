import 'package:equatable/equatable.dart';

class UserEntity extends Equatable {
  final String id;
  final String name;
  final String phone;
  final String? email;
  final String? profilePhoto;
  final String city;
  final UserRoles roles;
  final DateTime createdAt;
  final DateTime updatedAt;

  const UserEntity({
    required this.id,
    required this.name,
    required this.phone,
    this.email,
    this.profilePhoto,
    required this.city,
    required this.roles,
    required this.createdAt,
    required this.updatedAt,
  });

  @override
  List<Object?> get props =>
      [id, name, phone, email, profilePhoto, city, roles, createdAt, updatedAt];

  bool get isCustomer => roles.customer;
  bool get isOwner => roles.owner;
  bool get isRider => roles.rider;
}

class UserRoles extends Equatable {
  final bool customer;
  final bool owner;
  final bool rider;

  const UserRoles({
    this.customer = true,
    this.owner = false,
    this.rider = false,
  });

  @override
  List<Object?> get props => [customer, owner, rider];

  UserRoles copyWith({
    bool? customer,
    bool? owner,
    bool? rider,
  }) {
    return UserRoles(
      customer: customer ?? this.customer,
      owner: owner ?? this.owner,
      rider: rider ?? this.rider,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'customer': customer,
      'owner': owner,
      'rider': rider,
    };
  }

  factory UserRoles.fromJson(Map<String, dynamic> json) {
    return UserRoles(
      customer: json['customer'] ?? true,
      owner: json['owner'] ?? false,
      rider: json['rider'] ?? false,
    );
  }
}
