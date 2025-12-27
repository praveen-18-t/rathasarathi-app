import { Injectable } from '@nestjs/common';
import { BASE_FARE, PER_KM_RATE, PER_MINUTE_RATE, PLATFORM_FEE_PERCENTAGE } from '@ratha-sarathi/shared';

export interface FareBreakdown {
  baseFare: number;
  distanceFare: number;
  timeFare: number;
  subtotal: number;
  platformFee: number;
  gst: number;
  totalFare: number;
  riderEarnings: number;
}

@Injectable()
export class FareService {
  calculateFare(distance: number, duration: number, vehicleType: string): FareBreakdown {
    const baseFare = BASE_FARE[vehicleType] || BASE_FARE.bike;
    const perKmRate = PER_KM_RATE[vehicleType] || PER_KM_RATE.bike;
    const perMinuteRate = PER_MINUTE_RATE[vehicleType] || PER_MINUTE_RATE.bike;

    const distanceFare = Math.round(distance * perKmRate);
    const timeFare = Math.round(duration * perMinuteRate);
    const subtotal = baseFare + distanceFare + timeFare;

    // Apply minimum fare
    const minimumFare = this.getMinimumFare(vehicleType);
    const adjustedSubtotal = Math.max(subtotal, minimumFare);

    // Platform fee (2%)
    const platformFee = Math.round(adjustedSubtotal * PLATFORM_FEE_PERCENTAGE);

    // GST (18% on platform fee)
    const gst = Math.round(platformFee * 0.18);

    // Total fare
    const totalFare = adjustedSubtotal + gst;

    // Rider earnings (subtotal - platform fee)
    const riderEarnings = adjustedSubtotal - platformFee;

    return {
      baseFare,
      distanceFare,
      timeFare,
      subtotal: adjustedSubtotal,
      platformFee,
      gst,
      totalFare,
      riderEarnings,
    };
  }

  private getMinimumFare(vehicleType: string): number {
    const minimumFares: Record<string, number> = {
      bike: 25,
      scooter: 30,
      auto: 40,
      car: 80,
      suv: 120,
      luxury: 200,
    };
    return minimumFares[vehicleType] || 25;
  }

  calculateSurgeFare(baseFare: FareBreakdown, surgeMultiplier: number): FareBreakdown {
    if (surgeMultiplier <= 1) return baseFare;

    const surgedSubtotal = Math.round(baseFare.subtotal * surgeMultiplier);
    const platformFee = Math.round(surgedSubtotal * PLATFORM_FEE_PERCENTAGE);
    const gst = Math.round(platformFee * 0.18);
    const totalFare = surgedSubtotal + gst;
    const riderEarnings = surgedSubtotal - platformFee;

    return {
      ...baseFare,
      subtotal: surgedSubtotal,
      platformFee,
      gst,
      totalFare,
      riderEarnings,
    };
  }

  calculateTollFare(baseFare: FareBreakdown, tollAmount: number): FareBreakdown {
    if (tollAmount <= 0) return baseFare;

    return {
      ...baseFare,
      totalFare: baseFare.totalFare + tollAmount,
    };
  }
}
