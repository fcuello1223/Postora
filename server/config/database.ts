import mongoose from "mongoose";

const connectToDatabase = async () => {
  try {
    mongoose.connection.on("connected", async () => {
      console.log("Connected successfully to MongoDB Database!");
    });
    await mongoose.connect(process.env.MONGODB_URI!);
  } catch (error: any) {
    console.error(error);
    process.exit(1);
  }
};

export default connectToDatabase;
