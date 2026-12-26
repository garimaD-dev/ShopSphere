const { default: mongoose } = require('mongoose');
const mmongoose=require('mongoose');

async function connectToDB(){
    try{
        await mongoose.connect(process.env.MONGODB_URL);
        console.log("Connect to MongoDB");
    }
    catch(error){
        console.error("Error connecting to MongoDB", error);
    }
}

module.exports = connectToDB;