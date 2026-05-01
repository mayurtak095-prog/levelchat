const socket = io();

// Retrieve anonymous identity from localStorage
let username = localStorage.getItem('levelchat_username');
let level = localStorage.getItem('levelchat_level');

if (!username || !level) {
    // No identity -> redirect to signup
    window.location.href = '/index.html';
}

// Display user badge in header
const userBadge = document.getElementById('userBadge');
if (userBadge) {
    let icon = '🧑';
    if (level === 'Mature') icon = '👨';
    if (level === 'Older') icon = '👴';
    userBadge.innerHTML = `${icon} ${username} · ${level}`;
}

const messagesContainer = document.getElementById('messages');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');

// Helper to append a message to the chat
function addMessageToChat(msg, isOwn = false) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');
    if (isOwn) messageDiv.classList.add('own-message');
    
    // border-left color according to level
    let levelColor = '#4caf50';
    if (msg.level === 'Mature') levelColor = '#2196f3';
    if (msg.level === 'Older') levelColor = '#9c27b0';
    messageDiv.style.borderLeftColor = levelColor;
    
    let levelIcon = '🧑';
    if (msg.level === 'Mature') levelIcon = '👨';
    if (msg.level === 'Older') levelIcon = '👴';
    
    messageDiv.innerHTML = `
        <div class="meta">
            <span class="username">${levelIcon} ${escapeHtml(msg.username)}</span>
            <span class="level">${msg.level}</span>
            <span class="time">${msg.timestamp || new Date().toLocaleTimeString()}</span>
        </div>
        <div class="text">${escapeHtml(msg.text)}</div>
    `;
    messagesContainer.appendChild(messageDiv);
    // Auto-scroll
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Simple escape to prevent XSS
function escapeHtml(str) {
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// Load chat history from server
socket.on('chat history', (history) => {
    messagesContainer.innerHTML = ''; // clear loading message
    if (history.length === 0) {
        const info = document.createElement('div');
        info.className = 'info-message';
        info.innerText = '✨ Be the first to say something!';
        messagesContainer.appendChild(info);
    } else {
        history.forEach(msg => {
            const isOwn = (msg.username === username);
            addMessageToChat(msg, isOwn);
        });
    }
});

// New message from anyone
socket.on('new message', (msg) => {
    const isOwn = (msg.username === username);
    addMessageToChat(msg, isOwn);
});

// Send message
function sendMessage() {
    const text = messageInput.value.trim();
    if (!text) return;
    socket.emit('chat message', {
        username: username,
        level: level,
        text: text
    });
    messageInput.value = '';
    messageInput.focus();
}

sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// Logout / new identity
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('levelchat_username');
        localStorage.removeItem('levelchat_level');
        window.location.href = '/index.html';
    });
}