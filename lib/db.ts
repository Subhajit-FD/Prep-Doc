import mongoose from "mongoose"

let mongodb_uri = process.env.MONGODB_URI

if (!mongodb_uri) throw new Error("Please provide mongodb uri")

let cached = global.mongoose

if (!cached) {
  cached = global.mongoose = { connection: null, promise: null }
}

async function connectDB() {
  if (cached.connection) {
    return cached.connection
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(mongodb_uri as string)
      .then((mongoose) => mongoose.connection)
  }

  try {
    cached.connection = await cached.promise
  } catch (error) {
    throw error;
  }

  return cached.connection
}

export default connectDB
