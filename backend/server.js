const express = require('express');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const clientRoutes = require('./routes/client');
const projectRoutes = require('./routes/project');
const taskRoutes = require('./routes/task');
const invoiceRoutes = require('./routes/invoice');
const fileRoutes = require('./routes/file');
const aiRoutes = require('./routes/ai');
const messageRoutes = require('./routes/message');
const { errorHandler } = require('./middleware/error');
const http = require('http');
const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const Project = require('./models/Project');
const Client = require('./models/Client');
const Message = require('./models/Message');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

connectDB();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000", // Adjust for your frontend
    methods: ["GET", "POST"]
  }
});

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/ai', aiRoutes);

app.use(errorHandler);

// Socket.io authentication middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return next(new Error('Authentication error'));
    }
    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Authentication error'));
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.user.name);

  // Join project room
  socket.on('joinProject', async (projectId) => {
    try {
      // Verify user has access to project
      const project = await Project.findById(projectId);
      if (!project) {
        socket.emit('error', 'Project not found');
        return;
      }
      if (socket.user.role === 'client') {
        const client = await Client.findOne({ _id: project.clientId, clientUserId: socket.user._id });
        if (!client) {
          socket.emit('error', 'Access denied');
          return;
        }
      } else {
        const client = await Client.findOne({ _id: project.clientId, userId: socket.user._id });
        if (!client) {
          socket.emit('error', 'Access denied');
          return;
        }
      }

      socket.join(projectId);
      console.log(`User ${socket.user.name} joined project ${projectId}`);

      // Send recent messages
      const messages = await Message.find({ projectId })
        .populate('senderId', 'name')
        .sort({ createdAt: -1 })
        .limit(50);
      socket.emit('loadMessages', messages.reverse());
    } catch (error) {
      socket.emit('error', 'Failed to join project');
    }
  });

  // Handle sending message
  socket.on('sendMessage', async (data) => {
    try {
      const { projectId, message, attachments } = data;

      // Verify access
      const project = await Project.findById(projectId);
      if (!project) {
        socket.emit('error', 'Project not found');
        return;
      }
      if (socket.user.role === 'client') {
        const client = await Client.findOne({ _id: project.clientId, clientUserId: socket.user._id });
        if (!client) {
          socket.emit('error', 'Access denied');
          return;
        }
      } else {
        const client = await Client.findOne({ _id: project.clientId, userId: socket.user._id });
        if (!client) {
          socket.emit('error', 'Access denied');
          return;
        }
      }

      // Save message
      const newMessage = await Message.create({
        senderId: socket.user._id,
        projectId,
        message,
        attachments: attachments || [],
      });

      // Populate user info
      await newMessage.populate('senderId', 'name');

      // Emit to room
      io.to(projectId).emit('receiveMessage', newMessage);
    } catch (error) {
      socket.emit('error', 'Failed to send message');
    }
  });

  // Leave project room
  socket.on('leaveProject', (projectId) => {
    socket.leave(projectId);
    console.log(`User ${socket.user.name} left project ${projectId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.user.name);
  });
});

const PORT = process.env.PORT || 5000;

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Make sure only one backend instance is running.`);
    process.exit(1);
  }

  console.error('Server error:', error);
  process.exit(1);
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Handle graceful shutdown
process.on('SIGTERM', () => {
  server.close(() => {
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  server.close(() => {
    process.exit(0);
  });
});
