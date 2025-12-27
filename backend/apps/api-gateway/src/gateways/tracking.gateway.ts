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
import { Logger, UseGuards, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';

interface LocationUpdate {
  lat: number;
  lng: number;
  heading?: number;
  speed?: number;
  accuracy?: number;
  timestamp?: number;
}

interface RideRoomData {
  rideId: string;
  passengerId: string;
  riderId: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  namespace: '/tracking',
})
export class TrackingGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(TrackingGateway.name);
  private connectedClients: Map<string, { socket: Socket; userId: string; role: string }> = new Map();
  private rideRooms: Map<string, RideRoomData> = new Map();
  private userSocketMap: Map<string, string> = new Map(); // userId -> socketId

  constructor(
    @Inject('RIDE_SERVICE') private readonly rideService: ClientProxy,
  ) {}

  afterInit(server: Server) {
    this.logger.log('Tracking WebSocket Gateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    const clientData = this.connectedClients.get(client.id);
    if (clientData) {
      this.userSocketMap.delete(clientData.userId);
      this.connectedClients.delete(client.id);
    }
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('authenticate')
  async handleAuthenticate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string; role: string; token?: string },
  ) {
    try {
      // In production, validate the token here
      // For now, we'll trust the client data
      this.connectedClients.set(client.id, {
        socket: client,
        userId: data.userId,
        role: data.role,
      });
      this.userSocketMap.set(data.userId, client.id);

      this.logger.log(`User ${data.userId} authenticated as ${data.role}`);
      
      client.emit('authenticated', { success: true, userId: data.userId });
      return { success: true };
    } catch (error) {
      this.logger.error(`Authentication failed: ${error.message}`);
      client.emit('authenticated', { success: false, error: error.message });
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('joinRide')
  async handleJoinRide(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { rideId: string },
  ) {
    try {
      const clientData = this.connectedClients.get(client.id);
      if (!clientData) {
        return { success: false, error: 'Not authenticated' };
      }

      // Join the ride room
      const roomName = `ride:${data.rideId}`;
      client.join(roomName);

      this.logger.log(`User ${clientData.userId} joined ride room: ${data.rideId}`);
      
      // Notify others in the room
      client.to(roomName).emit('userJoined', {
        userId: clientData.userId,
        role: clientData.role,
        rideId: data.rideId,
      });

      return { success: true, rideId: data.rideId };
    } catch (error) {
      this.logger.error(`Failed to join ride: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('leaveRide')
  async handleLeaveRide(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { rideId: string },
  ) {
    try {
      const clientData = this.connectedClients.get(client.id);
      const roomName = `ride:${data.rideId}`;
      
      client.leave(roomName);

      if (clientData) {
        client.to(roomName).emit('userLeft', {
          userId: clientData.userId,
          role: clientData.role,
          rideId: data.rideId,
        });
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('updateLocation')
  async handleLocationUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { rideId: string; location: LocationUpdate },
  ) {
    try {
      const clientData = this.connectedClients.get(client.id);
      if (!clientData) {
        return { success: false, error: 'Not authenticated' };
      }

      const roomName = `ride:${data.rideId}`;
      
      // Broadcast location to all in the ride room except sender
      client.to(roomName).emit('locationUpdate', {
        userId: clientData.userId,
        role: clientData.role,
        rideId: data.rideId,
        location: {
          ...data.location,
          timestamp: data.location.timestamp || Date.now(),
        },
      });

      // Also update location in the ride service
      try {
        await firstValueFrom(
          this.rideService
            .send('ride.updateLocation', {
              rideId: data.rideId,
              userId: clientData.userId,
              location: data.location,
            })
            .pipe(timeout(3000)),
        );
      } catch (error) {
        // Don't fail the location update if service call fails
        this.logger.warn(`Failed to persist location: ${error.message}`);
      }

      return { success: true };
    } catch (error) {
      this.logger.error(`Location update failed: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('rideStatusUpdate')
  async handleRideStatusUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { rideId: string; status: string; additionalData?: any },
  ) {
    try {
      const clientData = this.connectedClients.get(client.id);
      if (!clientData) {
        return { success: false, error: 'Not authenticated' };
      }

      const roomName = `ride:${data.rideId}`;
      
      // Broadcast status update to all in the room
      this.server.to(roomName).emit('rideStatusChanged', {
        rideId: data.rideId,
        status: data.status,
        updatedBy: clientData.userId,
        role: clientData.role,
        additionalData: data.additionalData,
        timestamp: Date.now(),
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('requestETA')
  async handleETARequest(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { rideId: string },
  ) {
    try {
      const clientData = this.connectedClients.get(client.id);
      if (!clientData) {
        return { success: false, error: 'Not authenticated' };
      }

      // Calculate ETA from ride service
      try {
        const eta = await firstValueFrom(
          this.rideService
            .send('ride.getETA', { rideId: data.rideId })
            .pipe(timeout(5000)),
        );

        return { success: true, eta };
      } catch (error) {
        // Return mock ETA if service fails
        return {
          success: true,
          eta: {
            estimatedMinutes: 10,
            estimatedArrival: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
            distanceRemaining: 5.5,
          },
        };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('sendMessage')
  async handleChatMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { rideId: string; message: string },
  ) {
    try {
      const clientData = this.connectedClients.get(client.id);
      if (!clientData) {
        return { success: false, error: 'Not authenticated' };
      }

      const roomName = `ride:${data.rideId}`;
      
      // Broadcast message to all in the room
      this.server.to(roomName).emit('newMessage', {
        rideId: data.rideId,
        senderId: clientData.userId,
        senderRole: clientData.role,
        message: data.message,
        timestamp: Date.now(),
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Server-side methods to emit events

  emitToUser(userId: string, event: string, data: any) {
    const socketId = this.userSocketMap.get(userId);
    if (socketId) {
      this.server.to(socketId).emit(event, data);
    }
  }

  emitToRide(rideId: string, event: string, data: any) {
    const roomName = `ride:${rideId}`;
    this.server.to(roomName).emit(event, data);
  }

  broadcastRideRequest(data: {
    rideId: string;
    pickup: { lat: number; lng: number; address: string };
    dropoff: { lat: number; lng: number; address: string };
    vehicleType: string;
    estimatedFare: number;
  }) {
    // Broadcast to all connected riders
    this.connectedClients.forEach((clientData, socketId) => {
      if (clientData.role === 'rider') {
        this.server.to(socketId).emit('newRideRequest', data);
      }
    });
  }
}
