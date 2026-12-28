const { subscribeToQueue } = require("./broker")
const sendEmail=require('../email');


module.exports=function(){
    subscribeToQueue("AUTH_NOTIFICATION.USER_CREATED",async(data)=>{
        console.log("Received data from queue", data);

        const emailHTMLTemplate=`
    <h1>Welcome to Our Service</h1>
    <p>Dear ${data.fullName.firstName + " " + (data.fullName.lastName || " ")} ,</p>
    <p>Thank you for registering with us. We are excited to have you on board !</p>
    <p>Rabbit Mq implement chuhiyaaaaaaaaaaa</p>
    <p>Best regards, <br/> The Team</p>
    `;

    await sendEmail(data.email, "Welcome to Our Service","Thank you for registering with us", emailHTMLTemplate);
    })

    
}



