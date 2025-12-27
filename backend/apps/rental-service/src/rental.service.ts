import { Injectable, Logger, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Rental, RentalDocument, RentalStatus } from './schemas/rental.schema';
import { AddOn, AddOnDocument } from './schemas/addon.schema';
import { PricingService } from './pricing/pricing.service';

@Injectable()
export class RentalService {
  private readonly logger = new Logger(RentalService.name);

  constructor(
    @InjectModel(Rental.name) private rentalModel: Model<RentalDocument>,
    @InjectModel(AddOn.name) private addOnModel: Model<AddOnDocument>,
    private readonly pricingService: PricingService,
  ) {}

  async createBooking(renterId: string, bookingData: any): Promise<any> {
    const startDate = new Date(bookingData.startDate);
    const endDate = new Date(bookingData.endDate);

    // Calculate duration in hours
    const durationHours = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60));

    if (durationHours < 1) {
      throw new BadRequestException('Minimum rental duration is 1 hour');
    }

    // Get add-ons if specified
    let addOns: any[] = [];
    if (bookingData.addOnIds && bookingData.addOnIds.length > 0) {
      addOns = await this.addOnModel.find({
        _id: { $in: bookingData.addOnIds.map((id: string) => new Types.ObjectId(id)) },
      });
    }

    // Calculate pricing
    const pricing = this.pricingService.calculatePrice(
      durationHours,
      bookingData.pricePerHour,
      addOns.map((a) => ({ name: a.name, price: a.price })),
      bookingData.promoCode,
    );

    // Generate OTPs
    const pickupOtp = Math.floor(1000 + Math.random() * 9000).toString();
    const returnOtp = Math.floor(1000 + Math.random() * 9000).toString();

    const rental = await this.rentalModel.create({
      renterId: new Types.ObjectId(renterId),
      vehicleId: new Types.ObjectId(bookingData.vehicleId),
      ownerId: new Types.ObjectId(bookingData.ownerId),
      startDate,
      endDate,
      durationHours,
      pricing,
      addOns: addOns.map((a) => ({
        id: a._id.toString(),
        name: a.name,
        price: a.price,
      })),
      pickupOtp,
      returnOtp,
      pickupLocation: bookingData.pickupLocation,
      promoCode: bookingData.promoCode,
      status: RentalStatus.PENDING,
      paymentMethod: bookingData.paymentMethod || 'wallet',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    this.logger.log(`Rental booking created: ${rental._id}`);

    return this.formatRental(rental);
  }

  async getBookingById(rentalId: string, userId: string): Promise<any> {
    const rental = await this.rentalModel
      .findById(rentalId)
      .populate('renterId', 'name phone avatar')
      .populate('ownerId', 'name phone avatar')
      .populate('vehicleId', 'name type brand model images');

    if (!rental) {
      throw new NotFoundException('Rental not found');
    }

    const isRenter = rental.renterId?._id?.toString() === userId || rental.renterId?.toString() === userId;
    const isOwner = rental.ownerId?._id?.toString() === userId || rental.ownerId?.toString() === userId;

    if (!isRenter && !isOwner) {
      throw new ForbiddenException('You are not authorized to view this rental');
    }

    return this.formatRental(rental);
  }

  async getRenterBookings(
    renterId: string,
    status?: string,
    page = 1,
    limit = 20,
  ): Promise<any> {
    const skip = (page - 1) * limit;
    const filter: any = { renterId: new Types.ObjectId(renterId) };

    if (status) {
      filter.status = status;
    }

    const [rentals, total] = await Promise.all([
      this.rentalModel
        .find(filter)
        .populate('vehicleId', 'name type brand model images pricePerHour')
        .populate('ownerId', 'name phone avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.rentalModel.countDocuments(filter),
    ]);

    return {
      rentals: rentals.map((r) => this.formatRental(r)),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async getOwnerBookings(
    ownerId: string,
    status?: string,
    page = 1,
    limit = 20,
  ): Promise<any> {
    const skip = (page - 1) * limit;
    const filter: any = { ownerId: new Types.ObjectId(ownerId) };

    if (status) {
      filter.status = status;
    }

    const [rentals, total] = await Promise.all([
      this.rentalModel
        .find(filter)
        .populate('vehicleId', 'name type brand model images pricePerHour')
        .populate('renterId', 'name phone avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.rentalModel.countDocuments(filter),
    ]);

    return {
      rentals: rentals.map((r) => this.formatRental(r)),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async confirmBooking(rentalId: string, ownerId: string): Promise<any> {
    const rental = await this.rentalModel.findById(rentalId);

    if (!rental) {
      throw new NotFoundException('Rental not found');
    }

    if (rental.ownerId.toString() !== ownerId) {
      throw new ForbiddenException('You are not the owner of this vehicle');
    }

    if (rental.status !== RentalStatus.PENDING) {
      throw new BadRequestException('Rental cannot be confirmed');
    }

    rental.status = RentalStatus.CONFIRMED;
    rental.confirmedAt = new Date();
    rental.updatedAt = new Date();
    await rental.save();

    this.logger.log(`Rental ${rentalId} confirmed by owner`);

    return this.formatRental(rental);
  }

  async startRental(
    rentalId: string,
    ownerId: string,
    otp: string,
    pickupCondition?: any,
  ): Promise<any> {
    const rental = await this.rentalModel.findById(rentalId);

    if (!rental) {
      throw new NotFoundException('Rental not found');
    }

    if (rental.ownerId.toString() !== ownerId) {
      throw new ForbiddenException('You are not the owner of this vehicle');
    }

    if (rental.status !== RentalStatus.CONFIRMED) {
      throw new BadRequestException('Rental cannot be started');
    }

    if (rental.pickupOtp !== otp) {
      throw new BadRequestException('Invalid OTP');
    }

    rental.status = RentalStatus.ACTIVE;
    rental.actualStartDate = new Date();
    rental.pickupCondition = pickupCondition;
    rental.updatedAt = new Date();
    await rental.save();

    this.logger.log(`Rental ${rentalId} started`);

    return this.formatRental(rental);
  }

  async completeRental(
    rentalId: string,
    ownerId: string,
    returnCondition?: any,
  ): Promise<any> {
    const rental = await this.rentalModel.findById(rentalId);

    if (!rental) {
      throw new NotFoundException('Rental not found');
    }

    if (rental.ownerId.toString() !== ownerId) {
      throw new ForbiddenException('You are not the owner of this vehicle');
    }

    if (rental.status !== RentalStatus.ACTIVE) {
      throw new BadRequestException('Rental is not active');
    }

    const actualEndDate = new Date();
    const actualDuration = Math.ceil(
      (actualEndDate.getTime() - rental.actualStartDate!.getTime()) / (1000 * 60 * 60),
    );

    // Recalculate pricing if overdue
    let finalPricing = rental.pricing;
    if (actualDuration > rental.durationHours) {
      const extraHours = actualDuration - rental.durationHours;
      finalPricing = this.pricingService.calculateOverdueCharges(
        rental.pricing,
        extraHours,
        rental.pricing.basePrice / rental.durationHours,
      );
    }

    rental.status = RentalStatus.COMPLETED;
    rental.actualEndDate = actualEndDate;
    rental.actualDurationHours = actualDuration;
    rental.returnCondition = returnCondition;
    rental.finalPricing = finalPricing;
    rental.updatedAt = new Date();
    await rental.save();

    this.logger.log(`Rental ${rentalId} completed`);

    // TODO: Trigger payment processing

    return this.formatRental(rental);
  }

  async cancelBooking(rentalId: string, userId: string, reason?: string): Promise<any> {
    const rental = await this.rentalModel.findById(rentalId);

    if (!rental) {
      throw new NotFoundException('Rental not found');
    }

    const isRenter = rental.renterId.toString() === userId;
    const isOwner = rental.ownerId.toString() === userId;

    if (!isRenter && !isOwner) {
      throw new ForbiddenException('You are not authorized to cancel this rental');
    }

    if ([RentalStatus.COMPLETED, RentalStatus.CANCELLED].includes(rental.status)) {
      throw new BadRequestException('Rental cannot be cancelled');
    }

    // Calculate cancellation fee based on timing
    const hoursUntilStart = (rental.startDate.getTime() - Date.now()) / (1000 * 60 * 60);
    let cancellationFee = 0;

    if (rental.status === RentalStatus.ACTIVE) {
      // Cannot cancel active rental
      throw new BadRequestException('Cannot cancel an active rental. Please complete it first.');
    } else if (hoursUntilStart < 2) {
      // Less than 2 hours before start - 50% fee
      cancellationFee = rental.pricing.totalAmount * 0.5;
    } else if (hoursUntilStart < 24) {
      // Less than 24 hours - 25% fee
      cancellationFee = rental.pricing.totalAmount * 0.25;
    }

    rental.status = RentalStatus.CANCELLED;
    rental.cancelledAt = new Date();
    rental.cancelledBy = userId;
    rental.cancellationReason = reason;
    rental.cancellationFee = cancellationFee;
    rental.updatedAt = new Date();
    await rental.save();

    this.logger.log(`Rental ${rentalId} cancelled by ${isRenter ? 'renter' : 'owner'}`);

    return this.formatRental(rental);
  }

  async extendRental(rentalId: string, renterId: string, additionalHours: number): Promise<any> {
    const rental = await this.rentalModel.findById(rentalId);

    if (!rental) {
      throw new NotFoundException('Rental not found');
    }

    if (rental.renterId.toString() !== renterId) {
      throw new ForbiddenException('You are not the renter of this vehicle');
    }

    if (rental.status !== RentalStatus.ACTIVE) {
      throw new BadRequestException('Only active rentals can be extended');
    }

    // Calculate extension cost
    const extensionCost = this.pricingService.calculateExtensionCost(
      additionalHours,
      rental.pricing.basePrice / rental.durationHours,
    );

    // Add extension to rental
    if (!rental.extensions) {
      rental.extensions = [];
    }

    rental.extensions.push({
      hours: additionalHours,
      cost: extensionCost.totalAmount,
      requestedAt: new Date(),
      approved: true,
      approvedAt: new Date(),
    });

    rental.endDate = new Date(rental.endDate.getTime() + additionalHours * 60 * 60 * 1000);
    rental.durationHours += additionalHours;
    rental.updatedAt = new Date();
    await rental.save();

    this.logger.log(`Rental ${rentalId} extended by ${additionalHours} hours`);

    return this.formatRental(rental);
  }

  async rateRental(data: {
    rentalId: string;
    userId: string;
    rating: number;
    comment?: string;
  }): Promise<any> {
    const rental = await this.rentalModel.findById(data.rentalId);

    if (!rental) {
      throw new NotFoundException('Rental not found');
    }

    if (rental.status !== RentalStatus.COMPLETED) {
      throw new BadRequestException('Cannot rate an incomplete rental');
    }

    const isRenter = rental.renterId.toString() === data.userId;
    const isOwner = rental.ownerId.toString() === data.userId;

    if (!isRenter && !isOwner) {
      throw new ForbiddenException('You are not authorized to rate this rental');
    }

    if (isRenter) {
      rental.renterRating = {
        rating: data.rating,
        comment: data.comment,
        ratedAt: new Date(),
      };
    } else {
      rental.ownerRating = {
        rating: data.rating,
        comment: data.comment,
        ratedAt: new Date(),
      };
    }

    rental.updatedAt = new Date();
    await rental.save();

    return { success: true };
  }

  async createDispute(data: {
    rentalId: string;
    userId: string;
    reason: string;
    description: string;
    evidence?: string[];
  }): Promise<any> {
    const rental = await this.rentalModel.findById(data.rentalId);

    if (!rental) {
      throw new NotFoundException('Rental not found');
    }

    rental.dispute = {
      raisedBy: data.userId,
      reason: data.reason,
      description: data.description,
      evidence: data.evidence,
      status: 'open',
      raisedAt: new Date(),
    };

    rental.updatedAt = new Date();
    await rental.save();

    this.logger.log(`Dispute raised for rental ${data.rentalId}`);

    return { success: true, dispute: rental.dispute };
  }

  async getPriceBreakdown(data: {
    vehicleId: string;
    startDate: string;
    endDate: string;
    addOnIds?: string[];
    promoCode?: string;
  }): Promise<any> {
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);
    const durationHours = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60));

    // In production, fetch vehicle price from vehicle service
    const pricePerHour = 100; // Mock value

    let addOns: any[] = [];
    if (data.addOnIds && data.addOnIds.length > 0) {
      addOns = await this.addOnModel.find({
        _id: { $in: data.addOnIds.map((id) => new Types.ObjectId(id)) },
      });
    }

    const pricing = this.pricingService.calculatePrice(
      durationHours,
      pricePerHour,
      addOns.map((a) => ({ name: a.name, price: a.price })),
      data.promoCode,
    );

    return {
      durationHours,
      pricing,
      addOns: addOns.map((a) => ({
        id: a._id.toString(),
        name: a.name,
        price: a.price,
      })),
    };
  }

  async getEstimate(data: {
    vehicleId: string;
    hours: number;
    addOnIds?: string[];
  }): Promise<any> {
    // Mock price per hour
    const pricePerHour = 100;

    let addOns: any[] = [];
    if (data.addOnIds && data.addOnIds.length > 0) {
      addOns = await this.addOnModel.find({
        _id: { $in: data.addOnIds.map((id) => new Types.ObjectId(id)) },
      });
    }

    const pricing = this.pricingService.calculatePrice(
      data.hours,
      pricePerHour,
      addOns.map((a) => ({ name: a.name, price: a.price })),
    );

    return {
      hours: data.hours,
      pricing,
    };
  }

  async getAddOns(vehicleType?: string): Promise<any[]> {
    const filter: any = { isActive: true };
    if (vehicleType) {
      filter.$or = [
        { vehicleTypes: vehicleType },
        { vehicleTypes: { $size: 0 } },
      ];
    }

    const addOns = await this.addOnModel.find(filter);
    return addOns.map((a) => ({
      id: a._id.toString(),
      name: a.name,
      description: a.description,
      price: a.price,
      icon: a.icon,
    }));
  }

  private formatRental(rental: RentalDocument): any {
    const obj = rental.toObject ? rental.toObject() : rental;
    return {
      id: obj._id.toString(),
      renterId: obj.renterId?._id?.toString() || obj.renterId?.toString(),
      renter: obj.renterId?._id ? obj.renterId : undefined,
      ownerId: obj.ownerId?._id?.toString() || obj.ownerId?.toString(),
      owner: obj.ownerId?._id ? obj.ownerId : undefined,
      vehicleId: obj.vehicleId?._id?.toString() || obj.vehicleId?.toString(),
      vehicle: obj.vehicleId?._id ? obj.vehicleId : undefined,
      startDate: obj.startDate,
      endDate: obj.endDate,
      actualStartDate: obj.actualStartDate,
      actualEndDate: obj.actualEndDate,
      durationHours: obj.durationHours,
      actualDurationHours: obj.actualDurationHours,
      pricing: obj.pricing,
      finalPricing: obj.finalPricing,
      addOns: obj.addOns,
      extensions: obj.extensions,
      pickupLocation: obj.pickupLocation,
      pickupOtp: obj.status === RentalStatus.CONFIRMED ? obj.pickupOtp : undefined,
      returnOtp: obj.status === RentalStatus.ACTIVE ? obj.returnOtp : undefined,
      status: obj.status,
      paymentMethod: obj.paymentMethod,
      paymentStatus: obj.paymentStatus,
      renterRating: obj.renterRating,
      ownerRating: obj.ownerRating,
      dispute: obj.dispute,
      confirmedAt: obj.confirmedAt,
      cancelledAt: obj.cancelledAt,
      cancellationFee: obj.cancellationFee,
      createdAt: obj.createdAt,
    };
  }
}
