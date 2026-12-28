require('dotenv').config();

const app=require('./src/app');


app.listen(3007,()=>{
    console.log("server is running port 3007");
})