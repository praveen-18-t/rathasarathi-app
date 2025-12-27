import { PLATFORM_FEE_PERCENTAGE, BASE_FARE, PER_KM_RATE, PER_MINUTE_RATE } from '../constants';
import { VehicleType } from '../types';

/**
 * Calculate platform fee for a given amount
 */
export function calculatePlatformFee(amount: number): number {
  return Math.round(amount * PLATFORM_FEE_PERCENTAGE * 100) / 100;
}

/**
 * Calculate ride fare based on distance, duration, and vehicle type
 */
export function calculateRideFare(
  distanceKm: number,
  durationMinutes: number,
  vehicleType: VehicleType,
): { baseFare: number; distanceFare: number; timeFare: number; platformFee: number; total: number } {
  const baseFare = BASE_FARE[vehicleType];
  const distanceFare = distanceKm * PER_KM_RATE[vehicleType];
  const timeFare = durationMinutes * PER_MINUTE_RATE[vehicleType];
  
  const subtotal = baseFare + distanceFare + timeFare;
  const platformFee = calculatePlatformFee(subtotal);
  const total = Math.round((subtotal + platformFee) * 100) / 100;

  return {
    baseFare,
    distanceFare: Math.round(distanceFare * 100) / 100,
    timeFare: Math.round(timeFare * 100) / 100,
    platformFee,
    total,
  };
}

/**
 * Calculate rental price based on hours and hourly rate
 */
export function calculateRentalPrice(
  hours: number,
  pricePerHour: number,
  addOnsPrices: number[] = [],
): { basePrice: number; addOnsTotal: number; platformFee: number; total: number } {
  const basePrice = hours * pricePerHour;
  const addOnsTotal = addOnsPrices.reduce((sum, price) => sum + price, 0);
  const subtotal = basePrice + addOnsTotal;
  const platformFee = calculatePlatformFee(subtotal);
  const total = Math.round((subtotal + platformFee) * 100) / 100;

  return {
    basePrice: Math.round(basePrice * 100) / 100,
    addOnsTotal,
    platformFee,
    total,
  };
}

/**
 * Calculate hours between two dates
 */
export function calculateHoursBetween(startDate: Date, endDate: Date): number {
  const diffMs = endDate.getTime() - startDate.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60));
}

/**
 * Calculate distance between two coordinates using Haversine formula
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 100) / 100;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Format phone number to E.164 format
 */
export function formatPhoneNumber(phone: string): string {
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');
  
  // If it starts with 0, remove it and add +91
  if (cleaned.startsWith('0')) {
    return '+91' + cleaned.substring(1);
  }
  
  // If it's 10 digits, add +91
  if (cleaned.length === 10) {
    return '+91' + cleaned;
  }
  
  // If it starts with 91, add +
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    return '+' + cleaned;
  }
  
  // Otherwise return as is with + if missing
  return phone.startsWith('+') ? phone : '+' + phone;
}

/**
 * Generate a random 6-digit OTP
 */
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Mask phone number for privacy
 */
export function maskPhoneNumber(phone: string): string {
  if (phone.length < 10) return phone;
  const visible = phone.slice(-4);
  const masked = '*'.repeat(phone.length - 4);
  return masked + visible;
}

/**
 * Format currency in INR
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}
