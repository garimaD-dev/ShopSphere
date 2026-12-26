require('dotenv').config();
const app=require('./src/app');


app.listen(3005, ()=>{
    console.log("ai-buddy service is running on port 3005");
})