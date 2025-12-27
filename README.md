# 🚀 Ratha Sarathi

> Peer-to-Peer Vehicle Rental + Ride Service Platform

## 📱 Project Structure

```
ratha-sarathi/
├── mobile/                 # Flutter Mobile App
├── backend/                # NestJS Microservices
│   ├── api-gateway/        # API Gateway Service
│   ├── auth-service/       # Authentication Service
│   ├── user-service/       # User Management
│   ├── vehicle-service/    # Vehicle Management
│   ├── ride-service/       # Ride Booking Service
│   ├── rental-service/     # Rental Management
│   ├── payment-service/    # Payment Processing
│   └── notification-service/ # FCM Notifications
├── shared/                 # Shared DTOs & Interfaces
├── docker/                 # Docker Configurations
└── k8s/                    # Kubernetes Manifests
```

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Mobile | Flutter 3.x |
| Backend | NestJS + TypeScript |
| Database | MongoDB + Redis + ElasticSearch |
| Auth | Firebase Auth (Phone OTP) |
| Payments | Razorpay (2% commission) |
| Maps | Google Maps / Mapbox |
| Notifications | Firebase Cloud Messaging |
| DevOps | Docker + Kubernetes |

## 🚀 Quick Start

### Prerequisites
- Flutter SDK 3.x
- Node.js 18+
- Docker & Docker Compose
- MongoDB
- Redis

### Mobile App
```bash
cd mobile
flutter pub get
flutter run
```

### Backend Services
```bash
cd backend
docker-compose up -d
```

## 💰 Payment Model

```
OWNER PRICE          = P
PLATFORM FEE (2%)    = P * 0.02
USER PAYS            = P + (P * 0.02)
OWNER RECEIVES       = P
```

## 📄 License

MIT License - Ratha Sarathi © 2024
