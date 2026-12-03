import mongoose from 'mongoose';

const DB_NAME = 'glownest';

let listenersRegistered = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_URI is not configured in backend/.env');
  }

  if (!listenersRegistered) {
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err.message);
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected.');
    });
    listenersRegistered = true;
  }

  await mongoose.connect(uri, {
    dbName: DB_NAME,
    serverSelectionTimeoutMS: 10000,
  });

  return mongoose.connection;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export async function checkDBHealth() {
  const readyState = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  if (readyState !== 1) {
    return {
      status: states[readyState] || 'unknown',
      database: DB_NAME,
      healthy: false,
    };
  }

  try {
    await mongoose.connection.db.admin().ping();
    return {
      status: 'connected',
      database: mongoose.connection.name || DB_NAME,
      healthy: true,
    };
  } catch (err) {
    return {
      status: 'error',
      database: DB_NAME,
      healthy: false,
      error: err.message,
    };
  }
}
