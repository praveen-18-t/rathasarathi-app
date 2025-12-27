// Platform fee percentage (2%)
export const PLATFORM_FEE_PERCENTAGE = 0.02;

// Minimum withdrawal amount
export const MIN_WITHDRAWAL_AMOUNT = 100;

// OTP validity in minutes
export const OTP_VALIDITY_MINUTES = 5;

// JWT token expiry
export const ACCESS_TOKEN_EXPIRY = '15m';
export const REFRESH_TOKEN_EXPIRY = '7d';

// Rating constraints
export const MIN_RATING = 1;
export const MAX_RATING = 5;

// Pagination defaults
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Distance and fare calculation
export const BASE_FARE = {
  bike: 15,
  scooter: 20,
  car: 40,
};

export const PER_KM_RATE = {
  bike: 8,
  scooter: 10,
  car: 15,
};

export const PER_MINUTE_RATE = {
  bike: 1,
  scooter: 1.5,
  car: 2,
};

// Cancellation fee percentage
export const CANCELLATION_FEE_PERCENTAGE = {
  beforeAcceptance: 0,
  afterAcceptance: 0.1,
  duringRide: 0.25,
};

// Rental pricing
export const RENTAL_MIN_HOURS = 1;
export const RENTAL_MAX_HOURS = 720; // 30 days

// Add-ons
export const DEFAULT_ADD_ONS = [
  { id: 'helmet', name: 'Helmet', price: 0, description: 'ISI certified helmet' },
  { id: 'insurance', name: 'Insurance', price: 100, description: 'Full coverage insurance' },
  { id: 'raincoat', name: 'Raincoat', price: 50, description: 'Waterproof raincoat' },
];

// Message patterns for microservices
export const MESSAGE_PATTERNS = {
  // Auth service
  AUTH: {
    SEND_OTP: 'auth.sendOtp',
    VERIFY_OTP: 'auth.verifyOtp',
    REFRESH_TOKEN: 'auth.refreshToken',
    LOGOUT: 'auth.logout',
  },
  // User service
  USER: {
    CREATE: 'user.create',
    GET_BY_ID: 'user.getById',
    GET_BY_PHONE: 'user.getByPhone',
    UPDATE: 'user.update',
    DELETE: 'user.delete',
    GET_PROFILE: 'user.getProfile',
    UPDATE_PROFILE: 'user.updateProfile',
  },
  // Vehicle service
  VEHICLE: {
    CREATE: 'vehicle.create',
    GET_ALL: 'vehicle.getAll',
    GET_BY_ID: 'vehicle.getById',
    GET_BY_OWNER: 'vehicle.getByOwner',
    UPDATE: 'vehicle.update',
    DELETE: 'vehicle.delete',
    SEARCH: 'vehicle.search',
    TOGGLE_STATUS: 'vehicle.toggleStatus',
  },
  // Ride service
  RIDE: {
    CREATE: 'ride.create',
    GET_BY_ID: 'ride.getById',
    GET_USER_RIDES: 'ride.getUserRides',
    GET_RIDER_RIDES: 'ride.getRiderRides',
    ACCEPT: 'ride.accept',
    START: 'ride.start',
    COMPLETE: 'ride.complete',
    CANCEL: 'ride.cancel',
    RATE: 'ride.rate',
    GET_TRACKING: 'ride.getTracking',
    UPDATE_LOCATION: 'ride.updateLocation',
  },
  // Rental service
  RENTAL: {
    CREATE: 'rental.create',
    GET_BY_ID: 'rental.getById',
    GET_USER_BOOKINGS: 'rental.getUserBookings',
    GET_OWNER_BOOKINGS: 'rental.getOwnerBookings',
    CONFIRM: 'rental.confirm',
    START: 'rental.start',
    COMPLETE: 'rental.complete',
    CANCEL: 'rental.cancel',
    EXTEND: 'rental.extend',
    RATE: 'rental.rate',
    DISPUTE: 'rental.dispute',
  },
  // Payment service
  PAYMENT: {
    CREATE: 'payment.create',
    VERIFY: 'payment.verify',
    GET_BY_ID: 'payment.getById',
    GET_TRANSACTIONS: 'payment.getTransactions',
    REFUND: 'payment.refund',
    GET_WALLET: 'payment.getWallet',
    TOP_UP: 'payment.topUp',
    WITHDRAW: 'payment.withdraw',
  },
  // Notification service
  NOTIFICATION: {
    SEND: 'notification.send',
    GET_ALL: 'notification.getAll',
    MARK_READ: 'notification.markRead',
    MARK_ALL_READ: 'notification.markAllRead',
  },
};
