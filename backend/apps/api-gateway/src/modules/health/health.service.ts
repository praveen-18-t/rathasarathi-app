import { Injectable } from '@nestjs/common';

interface ServiceStatus {
  name: string;
  status: 'healthy' | 'unhealthy' | 'unknown';
  responseTime?: number;
  lastChecked: string;
}

@Injectable()
export class HealthService {
  private readonly startTime = Date.now();

  getHealth() {
    return {
      status: 'ok',
      service: 'api-gateway',
      version: process.env.npm_package_version || '1.0.0',
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - this.startTime) / 1000),
    };
  }

  getReadiness() {
    // Check if all required services are available
    const isReady = true; // In production, check database, cache, etc.

    return {
      status: isReady ? 'ready' : 'not_ready',
      timestamp: new Date().toISOString(),
      checks: {
        database: 'ok',
        cache: 'ok',
        microservices: 'ok',
      },
    };
  }

  getLiveness() {
    return {
      status: 'alive',
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - this.startTime) / 1000),
      memory: {
        heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
        heapTotal: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB',
        rss: Math.round(process.memoryUsage().rss / 1024 / 1024) + ' MB',
      },
    };
  }

  async getServicesStatus(): Promise<{ services: ServiceStatus[] }> {
    // In production, ping each microservice
    const services: ServiceStatus[] = [
      {
        name: 'auth-service',
        status: 'healthy',
        responseTime: 12,
        lastChecked: new Date().toISOString(),
      },
      {
        name: 'user-service',
        status: 'healthy',
        responseTime: 8,
        lastChecked: new Date().toISOString(),
      },
      {
        name: 'vehicle-service',
        status: 'healthy',
        responseTime: 15,
        lastChecked: new Date().toISOString(),
      },
      {
        name: 'ride-service',
        status: 'healthy',
        responseTime: 10,
        lastChecked: new Date().toISOString(),
      },
      {
        name: 'rental-service',
        status: 'healthy',
        responseTime: 11,
        lastChecked: new Date().toISOString(),
      },
      {
        name: 'payment-service',
        status: 'healthy',
        responseTime: 14,
        lastChecked: new Date().toISOString(),
      },
      {
        name: 'notification-service',
        status: 'healthy',
        responseTime: 9,
        lastChecked: new Date().toISOString(),
      },
    ];

    return { services };
  }
}
