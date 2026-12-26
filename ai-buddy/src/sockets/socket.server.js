const {Server}=require('socket.io');
const jwt=require('jsonwebtoken');
const cookie=require('cookie');
const agent=require('../agents/agent');

async function initSocketServer(httpServer){
    const io=new Server(httpServer,{}); //a new socketio server instance will be created

    io.use((socket, next)=>{
        const cookies=socket.handshake.headers?.cookie;
        const parsedCoookie= cookies ? cookie.parseCookie(cookies) :{};
        const token=parsedCoookie.tokenOfUser;
        
        if(!token){
            return next(new Error('Token not provided '));
        }

        try{
            const decoded=jwt.verify(token, process.env.JWT_SECRET);
            socket.user=decoded;
            socket.token=token;

            next();
        }
        catch(err) {
            next(new Error('Invalid token'));
    
        }
    })

    io.on('connection', (socket)=>{
        console.log(socket.user, socket.token);
        //console.log('a user connected');

        socket.on('message',async(data)=>{
            console.log("Received message :", data);

            const agentResponse= await agent.invoke({
                messages:[
                    {
                        role:"user",
                        content:data
                    }
                ]
            },{
                metadata:{
                    token:socket.token
                }
            })
            console.log("Agent response", agentResponse);

            const lastMessage= agentResponse.messages[agentResponse.messages.length-1];
            socket.emit('message', lastMessage.content);
        })
    })
}


module.exports=initSocketServer;