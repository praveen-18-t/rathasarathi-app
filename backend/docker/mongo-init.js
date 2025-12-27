// MongoDB initialization script
// This runs when the container first starts

// Switch to the application database
db = db.getSiblingDB('ratha_sarathi');

// Create collections with validators
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['phone'],
      properties: {
        phone: {
          bsonType: 'string',
          description: 'Phone number is required'
        }
      }
    }
  }
});

db.createCollection('vehicles');
db.createCollection('rides');
db.createCollection('rentals');
db.createCollection('payments');
db.createCollection('wallets');
db.createCollection('transactions');
db.createCollection('notifications');

// Create indexes
db.users.createIndex({ phone: 1 }, { unique: true });
db.users.createIndex({ email: 1 }, { sparse: true });
db.users.createIndex({ roles: 1 });
db.users.createIndex({ createdAt: -1 });

db.vehicles.createIndex({ ownerId: 1 });
db.vehicles.createIndex({ type: 1, isAvailable: 1 });
db.vehicles.createIndex({ 'location.city': 1 });
db.vehicles.createIndex({ 'location.lat': 1, 'location.lng': 1 });
db.vehicles.createIndex({ model: 'text', description: 'text' });

db.rides.createIndex({ passengerId: 1 });
db.rides.createIndex({ riderId: 1 });
db.rides.createIndex({ status: 1, createdAt: -1 });
db.rides.createIndex({ 'pickup.lat': 1, 'pickup.lng': 1 });

db.rentals.createIndex({ vehicleId: 1 });
db.rentals.createIndex({ renterId: 1 });
db.rentals.createIndex({ ownerId: 1 });
db.rentals.createIndex({ status: 1, createdAt: -1 });
db.rentals.createIndex({ startDate: 1, endDate: 1 });

db.payments.createIndex({ userId: 1 });
db.payments.createIndex({ type: 1 });
db.payments.createIndex({ status: 1 });
db.payments.createIndex({ razorpayOrderId: 1 }, { sparse: true });
db.payments.createIndex({ createdAt: -1 });

db.wallets.createIndex({ userId: 1 }, { unique: true });

db.transactions.createIndex({ userId: 1, createdAt: -1 });
db.transactions.createIndex({ walletId: 1 });

db.notifications.createIndex({ userId: 1, isRead: 1, createdAt: -1 });
db.notifications.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

print('Database initialized successfully!');
