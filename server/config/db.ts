import mongoose from 'mongoose';

export interface DatabaseStatus {
  mode: 'mongodb-atlas' | 'local-json-fallback';
  connected: boolean;
  message: string;
}

let dbStatus: DatabaseStatus = {
  mode: 'local-json-fallback',
  connected: false,
  message: 'MONGODB_URI not configured; using persistent server-side JSON store.',
};

export async function connectDatabase(): Promise<DatabaseStatus> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    dbStatus = {
      mode: 'local-json-fallback',
      connected: false,
      message: 'MONGODB_URI not configured; using persistent server-side JSON store.',
    };
    return dbStatus;
  }

  if (mongoose.connection.readyState === 1) {
    dbStatus = {
      mode: 'mongodb-atlas',
      connected: true,
      message: 'Connected to MongoDB Atlas.',
    };
    return dbStatus;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    dbStatus = {
      mode: 'mongodb-atlas',
      connected: true,
      message: 'Connected to MongoDB Atlas.',
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown connection error';
    dbStatus = {
      mode: 'local-json-fallback',
      connected: false,
      message: `MongoDB Atlas connection unavailable (${reason}); running with server-side fallback store.`,
    };
  }
  return dbStatus;
}

export function getDatabaseStatus(): DatabaseStatus {
  return dbStatus;
}
