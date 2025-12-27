import { Test, TestingModule } from '@nestjs/testing';
import { TrackingGateway } from '../tracking.gateway';
import { Socket, Server } from 'socket.io';

describe('TrackingGateway', () => {
  let gateway: TrackingGateway;
  let mockSocket: Partial<Socket>;
  let mockServer: Partial<Server>;
  let mockRideService: any;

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

    mockRideService = {
      send: jest.fn().mockReturnValue({
        pipe: jest.fn().mockReturnValue({
          toPromise: jest.fn().mockResolvedValue({}),
        }),
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TrackingGateway,
        {
          provide: 'RIDE_SERVICE',
          useValue: mockRideService,
        },
      ],
    }).compile();

    gateway = module.get<TrackingGateway>(TrackingGateway);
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
    it('should clean up client data on disconnect', () => {
      // First authenticate the client
      gateway['connectedClients'].set('socket123', {
        socket: mockSocket as Socket,
        userId: 'user123',
        role: 'passenger',
      });
      gateway['userSocketMap'].set('user123', 'socket123');

      gateway.handleDisconnect(mockSocket as Socket);

      expect(gateway['connectedClients'].has('socket123')).toBe(false);
      expect(gateway['userSocketMap'].has('user123')).toBe(false);
    });
  });

  describe('handleAuthenticate', () => {
    it('should authenticate user successfully', async () => {
      const data = { userId: 'user123', role: 'passenger' };

      const result = await gateway.handleAuthenticate(mockSocket as Socket, data);

      expect(result.success).toBe(true);
      expect(gateway['connectedClients'].has('socket123')).toBe(true);
      expect(mockSocket.emit).toHaveBeenCalledWith('authenticated', expect.objectContaining({ success: true }));
    });
  });

  describe('handleJoinRide', () => {
    it('should join ride room for authenticated user', async () => {
      // Authenticate first
      gateway['connectedClients'].set('socket123', {
        socket: mockSocket as Socket,
        userId: 'user123',
        role: 'passenger',
      });

      const result = await gateway.handleJoinRide(mockSocket as Socket, { rideId: 'ride123' });

      expect(result.success).toBe(true);
      expect(mockSocket.join).toHaveBeenCalledWith('ride:ride123');
    });

    it('should fail for unauthenticated user', async () => {
      const result = await gateway.handleJoinRide(mockSocket as Socket, { rideId: 'ride123' });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Not authenticated');
    });
  });

  describe('handleLeaveRide', () => {
    it('should leave ride room', async () => {
      gateway['connectedClients'].set('socket123', {
        socket: mockSocket as Socket,
        userId: 'user123',
        role: 'passenger',
      });

      const result = await gateway.handleLeaveRide(mockSocket as Socket, { rideId: 'ride123' });

      expect(result.success).toBe(true);
      expect(mockSocket.leave).toHaveBeenCalledWith('ride:ride123');
    });
  });

  describe('handleLocationUpdate', () => {
    it('should broadcast location to ride room', async () => {
      gateway['connectedClients'].set('socket123', {
        socket: mockSocket as Socket,
        userId: 'rider123',
        role: 'rider',
      });

      const locationData = {
        rideId: 'ride123',
        location: { lat: 12.9716, lng: 77.5946, speed: 30 },
      };

      const result = await gateway.handleLocationUpdate(mockSocket as Socket, locationData);

      expect(result.success).toBe(true);
      expect(mockSocket.to).toHaveBeenCalledWith('ride:ride123');
    });

    it('should fail for unauthenticated user', async () => {
      const result = await gateway.handleLocationUpdate(mockSocket as Socket, {
        rideId: 'ride123',
        location: { lat: 12.9716, lng: 77.5946 },
      });

      expect(result.success).toBe(false);
    });
  });

  describe('handleRideStatusUpdate', () => {
    it('should broadcast status update to ride room', async () => {
      gateway['connectedClients'].set('socket123', {
        socket: mockSocket as Socket,
        userId: 'rider123',
        role: 'rider',
      });

      const result = await gateway.handleRideStatusUpdate(mockSocket as Socket, {
        rideId: 'ride123',
        status: 'in_progress',
      });

      expect(result.success).toBe(true);
      expect(mockServer.to).toHaveBeenCalledWith('ride:ride123');
    });
  });

  describe('handleETARequest', () => {
    it('should return ETA for authenticated user', async () => {
      gateway['connectedClients'].set('socket123', {
        socket: mockSocket as Socket,
        userId: 'user123',
        role: 'passenger',
      });

      const result = await gateway.handleETARequest(mockSocket as Socket, { rideId: 'ride123' });

      expect(result.success).toBe(true);
      expect(result.eta).toBeDefined();
    });
  });

  describe('handleChatMessage', () => {
    it('should broadcast message to ride room', async () => {
      gateway['connectedClients'].set('socket123', {
        socket: mockSocket as Socket,
        userId: 'user123',
        role: 'passenger',
      });

      const result = await gateway.handleChatMessage(mockSocket as Socket, {
        rideId: 'ride123',
        message: 'Hello rider!',
      });

      expect(result.success).toBe(true);
      expect(mockServer.to).toHaveBeenCalledWith('ride:ride123');
    });
  });

  describe('emitToUser', () => {
    it('should emit to specific user', () => {
      gateway['userSocketMap'].set('user123', 'socket123');

      gateway.emitToUser('user123', 'testEvent', { data: 'test' });

      expect(mockServer.to).toHaveBeenCalledWith('socket123');
    });

    it('should not emit if user not connected', () => {
      gateway.emitToUser('nonexistent', 'testEvent', { data: 'test' });

      expect(mockServer.to).not.toHaveBeenCalled();
    });
  });

  describe('emitToRide', () => {
    it('should emit to ride room', () => {
      gateway.emitToRide('ride123', 'testEvent', { data: 'test' });

      expect(mockServer.to).toHaveBeenCalledWith('ride:ride123');
    });
  });

  describe('broadcastRideRequest', () => {
    it('should broadcast to all connected riders', () => {
      gateway['connectedClients'].set('socket1', {
        socket: { id: 'socket1' } as Socket,
        userId: 'rider1',
        role: 'rider',
      });
      gateway['connectedClients'].set('socket2', {
        socket: { id: 'socket2' } as Socket,
        userId: 'user2',
        role: 'passenger',
      });

      const rideRequest = {
        rideId: 'ride123',
        pickup: { lat: 12.9716, lng: 77.5946, address: 'MG Road' },
        dropoff: { lat: 12.9352, lng: 77.6245, address: 'Koramangala' },
        vehicleType: 'bike',
        estimatedFare: 100,
      };

      gateway.broadcastRideRequest(rideRequest);

      // Should emit only to rider sockets
      expect(mockServer.to).toHaveBeenCalledWith('socket1');
      expect(mockServer.to).not.toHaveBeenCalledWith('socket2');
    });
  });
});
