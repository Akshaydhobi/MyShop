const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "myshop"
    });

    console.log("MyShop MongoDB connected successfully");
  } catch (error) {
    console.error("MyShop MongoDB ERROR:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;