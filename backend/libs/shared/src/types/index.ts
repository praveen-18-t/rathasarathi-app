// User related types
export interface IUser {
  id: string;
  phone: string;
  email?: string;
  name?: string;
  avatar?: string;
  roles: UserRole[];
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export enum UserRole {
  PASSENGER = 'passenger',
  OWNER = 'owner',
  RIDER = 'rider',
  ADMIN = 'admin',
}

// Vehicle related types
export interface IVehicle {
  id: string;
  ownerId: string;
  model: string;
  type: VehicleType;
  registrationNumber: string;
  pricePerHour: number;
  description: string;
  features: string[];
  images: string[];
  location: ILocation;
  isAvailable: boolean;
  rating: number;
  totalRentals: number;
  createdAt: Date;
  updatedAt: Date;
}

export enum VehicleType {
  BIKE = 'bike',
  SCOOTER = 'scooter',
  CAR = 'car',
}

// Location type
export interface ILocation {
  address: string;
  city: string;
  state?: string;
  pincode?: string;
  lat: number;
  lng: number;
}

// Ride related types
export interface IRide {
  id: string;
  passengerId: string;
  riderId?: string;
  vehicleType: VehicleType;
  pickup: ILocation;
  dropoff: ILocation;
  status: RideStatus;
  fare: number;
  distance: number;
  duration: number;
  platformFee: number;
  rating?: IRating;
  startedAt?: Date;
  completedAt?: Date;
  cancelledAt?: Date;
  cancellationReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum RideStatus {
  SEARCHING = 'searching',
  DRIVER_ASSIGNED = 'driver_assigned',
  DRIVER_ARRIVING = 'driver_arriving',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

// Rental related types
export interface IRental {
  id: string;
  vehicleId: string;
  renterId: string;
  ownerId: string;
  status: RentalStatus;
  startDate: Date;
  endDate: Date;
  actualEndDate?: Date;
  totalHours: number;
  basePrice: number;
  platformFee: number;
  addOns: IAddOn[];
  totalPrice: number;
  deposit?: number;
  rating?: IRating;
  createdAt: Date;
  updatedAt: Date;
}

export enum RentalStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  DISPUTED = 'disputed',
}

export interface IAddOn {
  name: string;
  price: number;
}

// Rating type
export interface IRating {
  score: number;
  comment?: string;
  createdAt: Date;
}

// Payment related types
export interface IPayment {
  id: string;
  userId: string;
  type: PaymentType;
  referenceId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  refundId?: string;
  refundAmount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export enum PaymentType {
  RIDE = 'ride',
  RENTAL = 'rental',
  TOPUP = 'topup',
  WITHDRAWAL = 'withdrawal',
}

export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

// Wallet type
export interface IWallet {
  userId: string;
  balance: number;
  currency: string;
  totalEarnings: number;
  totalSpent: number;
  updatedAt: Date;
}

// Transaction type
export interface ITransaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  description: string;
  referenceId?: string;
  createdAt: Date;
}

export enum TransactionType {
  CREDIT = 'credit',
  DEBIT = 'debit',
}

// Notification type
export interface INotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  createdAt: Date;
}

export enum NotificationType {
  RIDE = 'ride',
  RENTAL = 'rental',
  PAYMENT = 'payment',
  PROMO = 'promo',
  SYSTEM = 'system',
}
