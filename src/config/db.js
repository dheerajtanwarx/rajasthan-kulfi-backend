import mongoose from "mongoose";

/**
 * Connect to MongoDB. Caches the connection so hot-reloads / repeated
 * imports don't open a new pool every time.
 */
let cached = global._mongoose;
if (!cached) cached = global._mongoose = { conn: null, promise: null };

export async function connectDB() {
  if (cached.conn) return cached.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set in the environment.");

  if (!cached.promise) {
    mongoose.set("strictQuery", true);
    cached.promise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 15000 })
      .then((m) => {
        console.log(`✅  MongoDB connected: ${m.connection.host}/${m.connection.name}`);
        return m;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
