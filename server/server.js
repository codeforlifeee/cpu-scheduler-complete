const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const roomRoutes = require('./routes/room');
const authMiddleware = require('./middleware/auth');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URI,
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URI,
  credentials: true
}));
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/room', roomRoutes);

// Socket.IO handling
const activeRooms = new Map();

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (token) {
    try {
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  } else {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.userId);

  socket.on('join-room', (roomData) => {
    const { roomId, password } = roomData;
    socket.join(roomId);

    if (!activeRooms.has(roomId)) {
      activeRooms.set(roomId, {
        processes: [],
        algorithm: 'FCFS',
        parameters: {},
        results: null,
        users: new Set()
      });
    }

    activeRooms.get(roomId).users.add(socket.userId);

    // Send current room state to the newly joined user
    socket.emit('room-state', activeRooms.get(roomId));

    // Notify others in the room
    socket.to(roomId).emit('user-joined', { userId: socket.userId });
  });

  socket.on('update-processes', (data) => {
    const { roomId, processes } = data;
    if (activeRooms.has(roomId)) {
      activeRooms.get(roomId).processes = processes;
      socket.to(roomId).emit('processes-updated', processes);
    }
  });

  socket.on('update-algorithm', (data) => {
    const { roomId, algorithm, parameters } = data;
    if (activeRooms.has(roomId)) {
      activeRooms.get(roomId).algorithm = algorithm;
      activeRooms.get(roomId).parameters = parameters;
      socket.to(roomId).emit('algorithm-updated', { algorithm, parameters });
    }
  });

  socket.on('simulation-results', (data) => {
    const { roomId, results } = data;
    if (activeRooms.has(roomId)) {
      activeRooms.get(roomId).results = results;
      socket.to(roomId).emit('results-updated', results);
    }
  });

  socket.on('start-simulation', (roomId) => {
    socket.to(roomId).emit('simulation-started');
  });

  socket.on('stop-simulation', (roomId) => {
    socket.to(roomId).emit('simulation-stopped');
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.userId);
    // Clean up user from active rooms
    activeRooms.forEach((room, roomId) => {
      if (room.users.has(socket.userId)) {
        room.users.delete(socket.userId);
        if (room.users.size === 0) {
          activeRooms.delete(roomId);
        }
      }
    });
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
