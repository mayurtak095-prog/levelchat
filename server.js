const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Serve static files from 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// In‑memory storage of last 50 messages
let messages = [];

// Level icons and colours
const levelStyles = {
    'Young Adult': { icon: '🧑', color: '#4caf50' },
    'Mature': { icon: '👨', color: '#2196f3' },
    'Older': { icon: '👴', color: '#9c27b0' }
};

io.on('connection', (socket) => {
    console.log('A user connected');

    // When a new user joins, send them the last 50 messages
    socket.emit('chat history', messages);

    // Listen for a new chat message
    socket.on('chat message', (data) => {
        const { username, level, text } = data;
        if (!text || text.trim() === '') return;
        if (!username || !level) return;

        const messageObj = {
            id: Date.now(),
            username,
            level,
            text: text.substring(0, 500), // limit length
            timestamp: new Date().toLocaleTimeString(),
            style: levelStyles[level] || levelStyles['Young Adult']
        };
        messages.push(messageObj);
        // Keep only last 100 messages in memory
        if (messages.length > 100) messages.shift();

        // Broadcast to all connected users
        io.emit('new message', messageObj);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});