const mongoose = require("mongoose");
const connectDB=async () =>{
    try{
        await mongoose.connect(process.env.MONGO_URL);
        console.log("mongoDB conncet successfully");
    }
    catch(error){
      console.error("mongoDB ERROR:",error.message);
      process.exit(1);
    }
};
module.exports= connectDB;