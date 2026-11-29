import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URL;
    console.log("URI exists:", !!mongoUri);

    if (!mongoUri) {
      throw new Error("MONGODB_URL is not defined");
    }

    await mongoose.connect(mongoUri);

    console.log("✅ MongoDB connected successfully");
  } catch (error: any) {
    console.error("❌ MongoDB connection error:", error);
  }
};

export default connectDB
