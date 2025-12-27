import { Injectable } from '@nestjs/common';
import { PLATFORM_FEE_PERCENTAGE } from '@ratha-sarathi/shared';

export interface PricingBreakdown {
  basePrice: number;
  addOnsTotal: number;
  subtotal: number;
  discount: number;
  platformFee: number;
  gst: number;
  totalAmount: number;
  ownerEarnings: number;
}

@Injectable()
export class PricingService {
  calculatePrice(
    hours: number,
    pricePerHour: number,
    addOns: Array<{ name: string; price: number }> = [],
    promoCode?: string,
  ): PricingBreakdown {
    // Base price calculation
    const basePrice = hours * pricePerHour;

    // Add-ons total
    const addOnsTotal = addOns.reduce((sum, addon) => sum + addon.price, 0);

    // Subtotal before discounts
    const subtotal = basePrice + addOnsTotal;

    // Apply discount if promo code is valid
    const discount = this.calculateDiscount(subtotal, promoCode);

    // Amount after discount
    const discountedAmount = subtotal - discount;

    // Platform fee (2%)
    const platformFee = Math.round(discountedAmount * PLATFORM_FEE_PERCENTAGE);

    // GST (18% on platform fee)
    const gst = Math.round(platformFee * 0.18);

    // Total amount to be paid by renter
    const totalAmount = discountedAmount + gst;

    // Owner earnings (amount after platform fee)
    const ownerEarnings = discountedAmount - platformFee;

    return {
      basePrice,
      addOnsTotal,
      subtotal,
      discount,
      platformFee,
      gst,
      totalAmount,
      ownerEarnings,
    };
  }

  calculateOverdueCharges(
    originalPricing: PricingBreakdown,
    extraHours: number,
    pricePerHour: number,
  ): PricingBreakdown {
    // Overdue charges at 1.5x rate
    const overdueRate = pricePerHour * 1.5;
    const overdueCharges = extraHours * overdueRate;

    const newSubtotal = originalPricing.subtotal + overdueCharges;
    const discountedAmount = newSubtotal - originalPricing.discount;
    const platformFee = Math.round(discountedAmount * PLATFORM_FEE_PERCENTAGE);
    const gst = Math.round(platformFee * 0.18);
    const totalAmount = discountedAmount + gst;
    const ownerEarnings = discountedAmount - platformFee;

    return {
      ...originalPricing,
      subtotal: newSubtotal,
      platformFee,
      gst,
      totalAmount,
      ownerEarnings,
    };
  }

  calculateExtensionCost(
    additionalHours: number,
    pricePerHour: number,
  ): PricingBreakdown {
    return this.calculatePrice(additionalHours, pricePerHour);
  }

  calculateCancellationFee(
    pricing: PricingBreakdown,
    hoursUntilStart: number,
  ): number {
    if (hoursUntilStart >= 24) {
      // More than 24 hours - no fee
      return 0;
    } else if (hoursUntilStart >= 2) {
      // 2-24 hours - 25% fee
      return pricing.totalAmount * 0.25;
    } else {
      // Less than 2 hours - 50% fee
      return pricing.totalAmount * 0.5;
    }
  }

  private calculateDiscount(amount: number, promoCode?: string): number {
    if (!promoCode) return 0;

    // Mock promo codes
    const promoCodes: Record<string, { type: 'percent' | 'fixed'; value: number; maxDiscount?: number }> = {
      'FIRST50': { type: 'percent', value: 50, maxDiscount: 500 },
      'SAVE100': { type: 'fixed', value: 100 },
      'WEEKEND20': { type: 'percent', value: 20, maxDiscount: 300 },
    };

    const promo = promoCodes[promoCode.toUpperCase()];
    if (!promo) return 0;

    if (promo.type === 'percent') {
      const discount = (amount * promo.value) / 100;
      return promo.maxDiscount ? Math.min(discount, promo.maxDiscount) : discount;
    }

    return Math.min(promo.value, amount);
  }
}
