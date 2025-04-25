import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect("mongodb://localhost/gestorhorarios");
    console.log(">>>> DB is connected");
  } catch (error) {
    console.error("Error connecting to DB:", error);
  }
};
