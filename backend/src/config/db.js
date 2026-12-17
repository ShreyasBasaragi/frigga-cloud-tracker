import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI, or fall back to an in-memory
 * MongoDB instance when USE_IN_MEMORY_DB=true or local MongoDB is unavailable.
 */
export async function connectDB({ uri, useInMemory = false } = {}) {
  if (mongoose.connection.readyState === 1) {
    return { mode: memoryServer ? 'memory' : 'external' };
  }

  if (useInMemory) {
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    return { mode: 'memory', uri: memUri };
  }

  const targetUri = uri || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/frigga_pulse';

  try {
    await mongoose.connect(targetUri, { serverSelectionTimeoutMS: 3000 });
    return { mode: 'external', uri: targetUri };
  } catch (err) {
    if (process.env.ALLOW_MEMORY_FALLBACK === 'true') {
      console.warn(
        `[db] Could not connect to ${targetUri} (${err.message}). Falling back to mongodb-memory-server.`
      );
      memoryServer = await MongoMemoryServer.create();
      const memUri = memoryServer.getUri();
      await mongoose.connect(memUri);
      return { mode: 'memory', uri: memUri };
    }
    throw err;
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
