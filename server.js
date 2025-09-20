const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(server, {
    cors: {
      origin: '*', // Allow all origins for dev; restrict in production
    },
  });

  // Handle WebSocket connections
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join a default room
    socket.join('general');

    // Handle incoming messages
    socket.on('chatMessage', (msg) => {
      // Broadcast to all clients in 'general' room
      io.to('general').emit('message', {
        id: socket.id,
        text: msg.text,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  server.listen(3000, (err) => {
    if (err) throw err;
    console.log('> Ready on http://localhost:3000');
  });
});