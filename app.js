const express = require('express');
const path = require('path');
const http = require('http');
const { Server } = require("socket.io");

const app = express();
const PORT = process.env.PORT || 3001;
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname,'public')));

let socketsConnected = new Set();
io.on('connection',onConnected);

function onConnected(socket){
    console.log("New user is connected -> ",socket.id);
    socketsConnected.add(socket.id);

    io.emit("clients-total",socketsConnected.size);

    socket.on('disconnect', ()=> {
        console.log('User Disconnected ->', socket.id);
        socketsConnected.delete(socket.id);
        io.emit("clients-total",socketsConnected.size);
    })

    socket.on('message', (data) => {
        console.log(data);
        socket.broadcast.emit('chat-message',data);
    })

    socket.on('feedback', (data) => {
        socket.broadcast.emit('feedback',data);
    })
}

server.listen(PORT,()=>console.log("Server Started at PORT -> 3001"));