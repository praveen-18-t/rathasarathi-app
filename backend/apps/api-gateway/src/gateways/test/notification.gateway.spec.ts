import { Test, TestingModule } from '@nestjs/testing';
import { NotificationGateway } from '../notification.gateway';
import { Socket, Server } from 'socket.io';

describe('NotificationGateway', () => {
  let gateway: NotificationGateway;
  let mockSocket: Partial<Socket>;
  let mockServer: Partial<Server>;

  beforeEach(async () => {
    mockSocket = {
      id: 'socket123',
      join: jest.fn(),
      leave: jest.fn(),
      emit: jest.fn(),
      to: jest.fn().mockReturnThis(),
    };

    mockServer = {
      to: jest.fn().mockReturnThis(),
      emit: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [NotificationGateway],
    }).compile();

    gateway = module.get<NotificationGateway>(NotificationGateway);
    gateway.server = mockServer as Server;
  });

  it('should be defined', () => {
    expect(gateway).toBeDefined();
  });

  describe('handleConnection', () => {
    it('should log client connection', () => {
      const logSpy = jest.spyOn(gateway['logger'], 'log');
      
      gateway.handleConnection(mockSocket as Socket);

      expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('Client connected'));
    });
  });

  describe('handleDisconnect', () => {
    it('should clean up user socket mapping on disconnect', () => {
      gateway['socketUsers'].set('socket123', 'user123');
      gateway['userSockets'].set('user123', new Set(['socket123']));

      gateway.handleDisconnect(mockSocket as Socket);

      expect(gateway['socketUsers'].has('socket123')).toBe(false);
      expect(gateway['userSockets'].has('user123')).toBe(false);
    });

    it('should keep user mapping if other sockets exist', () => {
      gateway['socketUsers'].set('socket123', 'user123');
      gateway['socketUsers'].set('socket456', 'user123');
      gateway['userSockets'].set('user123', new Set(['socket123', 'socket456']));

      gateway.handleDisconnect(mockSocket as Socket);

      expect(gateway['userSockets'].get('user123')?.size).toBe(1);
      expect(gateway['userSockets'].get('user123')?.has('socket456')).toBe(true);
    });
  });

  describe('handleRegister', () => {
    it('should register user for notifications', async () => {
      const result = await gateway.handleRegister(mockSocket as Socket, { userId: 'user123' });

      expect(result.success).toBe(true);
      expect(gateway['socketUsers'].get('socket123')).toBe('user123');
      expect(gateway['userSockets'].get('user123')?.has('socket123')).toBe(true);
      expect(mockSocket.join).toHaveBeenCalledWith('user:user123');
    });
  });

  describe('handleSubscribeTopic', () => {
    it('should subscribe to topic', async () => {
      const result = await gateway.handleSubscribeTopic(mockSocket as Socket, { topic: 'promotions' });

      expect(result.success).toBe(true);
      expect(mockSocket.join).toHaveBeenCalledWith('topic:promotions');
    });
  });

  describe('handleUnsubscribeTopic', () => {
    it('should unsubscribe from topic', async () => {
      const result = await gateway.handleUnsubscribeTopic(mockSocket as Socket, { topic: 'promotions' });

      expect(result.success).toBe(true);
      expect(mockSocket.leave).toHaveBeenCalledWith('topic:promotions');
    });
  });

  describe('handleMarkAsRead', () => {
    it('should mark notifications as read for registered user', async () => {
      gateway['socketUsers'].set('socket123', 'user123');

      const result = await gateway.handleMarkAsRead(mockSocket as Socket, {
        notificationIds: ['notif1', 'notif2'],
      });

      expect(result.success).toBe(true);
      expect(result.markedCount).toBe(2);
    });

    it('should fail for unregistered user', async () => {
      const result = await gateway.handleMarkAsRead(mockSocket as Socket, {
        notificationIds: ['notif1'],
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Not registered');
    });
  });

  describe('handleGetUnreadCount', () => {
    it('should return unread count for registered user', async () => {
      gateway['socketUsers'].set('socket123', 'user123');

      const result = await gateway.handleGetUnreadCount(mockSocket as Socket);

      expect(result.success).toBe(true);
      expect(typeof result.count).toBe('number');
    });

    it('should fail for unregistered user', async () => {
      const result = await gateway.handleGetUnreadCount(mockSocket as Socket);

      expect(result.success).toBe(false);
    });
  });

  describe('sendToUser', () => {
    it('should send notification to user room', () => {
      const notification = {
        id: 'notif123',
        type: 'test',
        title: 'Test Notification',
        body: 'This is a test',
        createdAt: new Date().toISOString(),
      };

      gateway.sendToUser('user123', notification);

      expect(mockServer.to).toHaveBeenCalledWith('user:user123');
      expect(mockServer.emit).toHaveBeenCalledWith('notification', notification);
    });
  });

  describe('sendToUsers', () => {
    it('should send notification to multiple users', () => {
      const notification = {
        id: 'notif123',
        type: 'test',
        title: 'Test',
        body: 'Test',
        createdAt: new Date().toISOString(),
      };

      gateway.sendToUsers(['user1', 'user2', 'user3'], notification);

      expect(mockServer.to).toHaveBeenCalledTimes(3);
    });
  });

  describe('sendToTopic', () => {
    it('should send notification to topic room', () => {
      const notification = {
        id: 'notif123',
        type: 'promotion',
        title: 'Sale!',
        body: '50% off',
        createdAt: new Date().toISOString(),
      };

      gateway.sendToTopic('promotions', notification);

      expect(mockServer.to).toHaveBeenCalledWith('topic:promotions');
    });
  });

  describe('broadcast', () => {
    it('should broadcast to all connected users', () => {
      const notification = {
        id: 'notif123',
        type: 'system',
        title: 'System Update',
        body: 'Maintenance scheduled',
        createdAt: new Date().toISOString(),
      };

      gateway.broadcast(notification);

      expect(mockServer.emit).toHaveBeenCalledWith('notification', notification);
    });
  });

  describe('sendRideAccepted', () => {
    it('should send ride accepted notification', () => {
      gateway.sendRideAccepted('user123', {
        rideId: 'ride123',
        riderName: 'John Driver',
        vehicleNumber: 'KA01AB1234',
        estimatedArrival: '5 mins',
      });

      expect(mockServer.to).toHaveBeenCalledWith('user:user123');
      expect(mockServer.emit).toHaveBeenCalledWith(
        'notification',
        expect.objectContaining({
          type: 'ride_accepted',
          priority: 'high',
        })
      );
    });
  });

  describe('sendRiderArrived', () => {
    it('should send rider arrived notification', () => {
      gateway.sendRiderArrived('user123', {
        rideId: 'ride123',
        riderName: 'John Driver',
      });

      expect(mockServer.emit).toHaveBeenCalledWith(
        'notification',
        expect.objectContaining({
          type: 'rider_arrived',
        })
      );
    });
  });

  describe('sendRideCompleted', () => {
    it('should send ride completed notification', () => {
      gateway.sendRideCompleted('user123', {
        rideId: 'ride123',
        fare: 150,
        distance: 5.5,
      });

      expect(mockServer.emit).toHaveBeenCalledWith(
        'notification',
        expect.objectContaining({
          type: 'ride_completed',
        })
      );
    });
  });

  describe('sendNewRideRequest', () => {
    it('should send new ride request notification to rider', () => {
      gateway.sendNewRideRequest('rider123', {
        rideId: 'ride123',
        pickup: 'MG Road',
        dropoff: 'Koramangala',
        estimatedFare: 120,
      });

      expect(mockServer.emit).toHaveBeenCalledWith(
        'notification',
        expect.objectContaining({
          type: 'new_ride_request',
          priority: 'high',
        })
      );
    });
  });

  describe('sendRentalConfirmed', () => {
    it('should send rental confirmed notification', () => {
      gateway.sendRentalConfirmed('user123', {
        rentalId: 'rental123',
        vehicleName: 'Honda Activa',
        startDate: '2024-01-15 10:00 AM',
      });

      expect(mockServer.emit).toHaveBeenCalledWith(
        'notification',
        expect.objectContaining({
          type: 'rental_confirmed',
        })
      );
    });
  });

  describe('sendPaymentReceived', () => {
    it('should send payment received notification', () => {
      gateway.sendPaymentReceived('user123', {
        amount: 500,
        transactionId: 'txn123',
        type: 'ride_earning',
      });

      expect(mockServer.emit).toHaveBeenCalledWith(
        'notification',
        expect.objectContaining({
          type: 'payment_received',
        })
      );
    });
  });

  describe('isUserOnline', () => {
    it('should return true for online user', () => {
      gateway['userSockets'].set('user123', new Set(['socket123']));

      expect(gateway.isUserOnline('user123')).toBe(true);
    });

    it('should return false for offline user', () => {
      expect(gateway.isUserOnline('user123')).toBe(false);
    });

    it('should return false for user with empty socket set', () => {
      gateway['userSockets'].set('user123', new Set());

      expect(gateway.isUserOnline('user123')).toBe(false);
    });
  });

  describe('getOnlineUserCount', () => {
    it('should return correct online user count', () => {
      gateway['userSockets'].set('user1', new Set(['socket1']));
      gateway['userSockets'].set('user2', new Set(['socket2', 'socket3']));

      expect(gateway.getOnlineUserCount()).toBe(2);
    });

    it('should return 0 when no users online', () => {
      expect(gateway.getOnlineUserCount()).toBe(0);
    });
  });
});
