require('dotenv').config();

const app=require('./src/app');
const connectToDB=require('./src/db/db');
const {connect}=require('./src/broker/broker');
const listener=require('./src/broker/listener');

connectToDB();

connect().then(()=>{
    listener();
})

app.listen(3007,()=>{
    console.log("server is running port 3007");
})