require('dotenv').config();

const app=require('./src/app');
const connectToDB=require('./src/db/db');

connectToDB();


app.listen(3007,()=>{
    console.log("server is running port 3007");
})