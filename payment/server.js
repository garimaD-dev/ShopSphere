require('dotenv').config();
const app=require('./src/app');
const connectToDB=require('./src/db/db');

connectToDB();


app.listen(3004, ()=>{
    console.log("Server is running on pot 3004");
})