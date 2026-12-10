import http from "http";
import { Server } from "socket.io";

const server = http.createServer();

const io = new Server(server);


io.on("connection", (socket)=>
{
console.log("A user connected");

socket.on("send_message",(data)=>
{
    console.log("Message received:",data)
    io.emit("receive_message",{
        message:data.message,
        response:"Message received successfully"
    });
})

socket.on("disconnect",()=>{
    console.log("A user disconnected")
}
)

});