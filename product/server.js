require('dotenv').config();
const app=require('./src/app');
const connectToDB=require('./src/db/db');
const {connect}=require('./src/broker/broker');

connectToDB();
connect();


app.listen(3001,()=>{
    console.log("Server is running on port 3001");
})