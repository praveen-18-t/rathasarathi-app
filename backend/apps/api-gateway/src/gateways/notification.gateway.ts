import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

interface NotificationPayload {
  id: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  imageUrl?: string;
  action?: {
    type: string;
    destination?: string;
  };
  priority?: 'low' | 'normal' | 'high';
  createdAt: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  namespace: '/notifications',
})
export class NotificationGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationGateway.name);
  private userSockets: Map<string, Set<string>> = new Map(); // userId -> Set<socketId>
  private socketUsers: Map<string, string> = new Map(); // socketId -> userId

  afterInit(server: Server) {
    this.logger.log('Notification WebSocket Gateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected to notifications: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    const userId = this.socketUsers.get(client.id);
    if (userId) {
      const userSocketSet = this.userSockets.get(userId);
      if (userSocketSet) {
        userSocketSet.delete(client.id);
        if (userSocketSet.size === 0) {
          this.userSockets.delete(userId);
        }
      }
      this.socketUsers.delete(client.id);
    }
    this.logger.log(`Client disconnected from notifications: ${client.id}`);
  }

  @SubscribeMessage('register')
  async handleRegister(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string; token?: string },
  ) {
    try {
      // In production, validate token here
      const userId = data.userId;

      // Map socket to user
      this.socketUsers.set(client.id, userId);

      // Add socket to user's socket set
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(client.id);

      // Join user-specific room
      client.join(`user:${userId}`);

      this.logger.log(`User ${userId} registered for notifications`);
      
      client.emit('registered', { success: true, userId });
      return { success: true };
    } catch (error) {
      this.logger.error(`Registration failed: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('subscribeToTopic')
  async handleSubscribeTopic(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { topic: string },
  ) {
    try {
      client.join(`topic:${data.topic}`);
      this.logger.log(`Socket ${client.id} subscribed to topic: ${data.topic}`);
      return { success: true, topic: data.topic };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('unsubscribeFromTopic')
  async handleUnsubscribeTopic(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { topic: string },
  ) {
    try {
      client.leave(`topic:${data.topic}`);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('markAsRead')
  async handleMarkAsRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { notificationIds: string[] },
  ) {
    try {
      const userId = this.socketUsers.get(client.id);
      if (!userId) {
        return { success: false, error: 'Not registered' };
      }

      // In production, update notification status in database
      this.logger.log(`User ${userId} marked notifications as read: ${data.notificationIds.join(', ')}`);
      
      return { success: true, markedCount: data.notificationIds.length };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('getUnreadCount')
  async handleGetUnreadCount(
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = this.socketUsers.get(client.id);
      if (!userId) {
        return { success: false, error: 'Not registered' };
      }

      // In production, fetch from database
      // For now, return mock count
      return { success: true, count: 0 };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Server-side methods to send notifications

  sendToUser(userId: string, notification: NotificationPayload) {
    const roomName = `user:${userId}`;
    this.server.to(roomName).emit('notification', notification);
    this.logger.log(`Notification sent to user ${userId}: ${notification.type}`);
  }

  sendToUsers(userIds: string[], notification: NotificationPayload) {
    for (const userId of userIds) {
      this.sendToUser(userId, notification);
    }
  }

  sendToTopic(topic: string, notification: NotificationPayload) {
    const roomName = `topic:${topic}`;
    this.server.to(roomName).emit('notification', notification);
    this.logger.log(`Notification sent to topic ${topic}: ${notification.type}`);
  }

  broadcast(notification: NotificationPayload) {
    this.server.emit('notification', notification);
    this.logger.log(`Broadcast notification: ${notification.type}`);
  }

  // Helper methods for common notification types

  sendRideAccepted(userId: string, data: { rideId: string; riderName: string; vehicleNumber: string; estimatedArrival: string }) {
    this.sendToUser(userId, {
      id: `ride_accepted_${data.rideId}`,
      type: 'ride_accepted',
      title: 'Ride Accepted!',
      body: `${data.riderName} has accepted your ride. Vehicle: ${data.vehicleNumber}`,
      data: { rideId: data.rideId },
      action: { type: 'navigate', destination: `/ride/${data.rideId}/tracking` },
      priority: 'high',
      createdAt: new Date().toISOString(),
    });
  }

  sendRiderArrived(userId: string, data: { rideId: string; riderName: string }) {
    this.sendToUser(userId, {
      id: `rider_arrived_${data.rideId}`,
      type: 'rider_arrived',
      title: 'Rider Has Arrived!',
      body: `${data.riderName} has arrived at your pickup location.`,
      data: { rideId: data.rideId },
      priority: 'high',
      createdAt: new Date().toISOString(),
    });
  }

  sendRideCompleted(userId: string, data: { rideId: string; fare: number; distance: number }) {
    this.sendToUser(userId, {
      id: `ride_completed_${data.rideId}`,
      type: 'ride_completed',
      title: 'Ride Completed',
      body: `Your ride is complete. Total fare: ₹${data.fare}`,
      data: { rideId: data.rideId, fare: data.fare, distance: data.distance },
      action: { type: 'navigate', destination: `/ride/${data.rideId}/receipt` },
      priority: 'normal',
      createdAt: new Date().toISOString(),
    });
  }

  sendNewRideRequest(riderId: string, data: { rideId: string; pickup: string; dropoff: string; estimatedFare: number }) {
    this.sendToUser(riderId, {
      id: `new_ride_${data.rideId}`,
      type: 'new_ride_request',
      title: 'New Ride Request',
      body: `From ${data.pickup} to ${data.dropoff}. Est. Fare: ₹${data.estimatedFare}`,
      data: { rideId: data.rideId },
      action: { type: 'navigate', destination: `/rider/ride/${data.rideId}` },
      priority: 'high',
      createdAt: new Date().toISOString(),
    });
  }

  sendRentalConfirmed(userId: string, data: { rentalId: string; vehicleName: string; startDate: string }) {
    this.sendToUser(userId, {
      id: `rental_confirmed_${data.rentalId}`,
      type: 'rental_confirmed',
      title: 'Booking Confirmed!',
      body: `Your booking for ${data.vehicleName} is confirmed. Pickup: ${data.startDate}`,
      data: { rentalId: data.rentalId },
      action: { type: 'navigate', destination: `/rental/${data.rentalId}` },
      priority: 'high',
      createdAt: new Date().toISOString(),
    });
  }

  sendPaymentReceived(userId: string, data: { amount: number; transactionId: string; type: string }) {
    this.sendToUser(userId, {
      id: `payment_${data.transactionId}`,
      type: 'payment_received',
      title: 'Payment Received',
      body: `₹${data.amount} has been credited to your wallet.`,
      data: { transactionId: data.transactionId, type: data.type },
      priority: 'normal',
      createdAt: new Date().toISOString(),
    });
  }

  isUserOnline(userId: string): boolean {
    return this.userSockets.has(userId) && this.userSockets.get(userId)!.size > 0;
  }

  getOnlineUserCount(): number {
    return this.userSockets.size;
  }
}
