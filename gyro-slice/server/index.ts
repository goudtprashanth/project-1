import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

// In-memory Room & Leaderboard Storage
interface RoomData {
  roomId: string;
  desktopSocketId: string;
  mobileSocketId?: string;
  createdAt: number;
}

interface LeaderboardEntry {
  name: string;
  score: number;
  mode: string;
  combo: number;
  date: string;
}

const rooms = new Map<string, RoomData>();
const leaderboard: LeaderboardEntry[] = [
  { name: 'NinjaMaster', score: 850, mode: 'gyro', combo: 7, date: '2026-09-02' },
  { name: 'HandNinja', score: 620, mode: 'finger', combo: 5, date: '2026-09-02' },
  { name: 'NoseHero', score: 490, mode: 'nose', combo: 4, date: '2026-09-02' },
];

function generateRoomId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = 'GYRO-';
  for (let i = 0; i < 4; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

// REST Endpoints
app.post('/api/rooms', (_req, res) => {
  const roomId = generateRoomId();
  return res.json({ roomId });
});

app.get('/api/rooms/:roomId', (req, res) => {
  const room = rooms.get(req.params.roomId.toUpperCase());
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  return res.json({ roomId: room.roomId, mobileConnected: !!room.mobileSocketId });
});

app.get('/api/leaderboard', (_req, res) => {
  return res.json(leaderboard.sort((a, b) => b.score - a.score).slice(0, 10));
});

app.post('/api/game/results', (req, res) => {
  const { name, score, mode, combo } = req.body;
  if (typeof score === 'number' && score > 0) {
    leaderboard.push({
      name: name || 'Anonymous',
      score,
      mode: mode || 'gyro',
      combo: combo || 1,
      date: new Date().toISOString().split('T')[0],
    });
  }
  return res.json({ success: true, leaderboard: leaderboard.sort((a, b) => b.score - a.score).slice(0, 10) });
});

// Serve frontend build if exists
import fs from 'fs';
const distPath = fs.existsSync(path.join(__dirname, 'index.html'))
  ? __dirname
  : path.join(__dirname, '../dist');
app.use(express.static(distPath));
app.get('*', (_req, res, next) => {
  if (res.headersSent) return next();
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) next();
  });
});

// Socket.IO Real-Time Pairing & Motion Gateway
io.on('connection', (socket: Socket) => {
  // Desktop creates room
  socket.on('room:create', () => {
    const roomId = generateRoomId();
    rooms.set(roomId, {
      roomId,
      desktopSocketId: socket.id,
      createdAt: Date.now(),
    });
    socket.join(roomId);
    socket.emit('room:created', { roomId });
  });

  // Mobile joins room
  socket.on('room:join', (payload: { roomId: string }) => {
    const cleanRoomId = payload.roomId.trim().toUpperCase();
    const room = rooms.get(cleanRoomId);

    if (!room) {
      socket.emit('room:error', { message: 'Invalid Room ID. Please check the code.' });
      return;
    }

    room.mobileSocketId = socket.id;
    socket.join(cleanRoomId);
    socket.emit('room:joined', { roomId: cleanRoomId });

    // Notify desktop that mobile has connected!
    io.to(room.desktopSocketId).emit('mobile:connected', { socketId: socket.id });
  });

  // Mobile streams motion updates to desktop
  socket.on('controller:motion', (data: { roomId: string; x: number; y: number; active: boolean; timestamp: number }) => {
    if (!data.roomId) return;
    const cleanRoomId = data.roomId.trim().toUpperCase();
    // Broadcast motion payload directly to room desktop
    socket.to(cleanRoomId).emit('controller:motion', data);
  });

  // Handle game start synchronization
  socket.on('game:start', (data: { roomId: string }) => {
    if (!data.roomId) return;
    const cleanRoomId = data.roomId.trim().toUpperCase();
    io.to(cleanRoomId).emit('game:started');
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    for (const [roomId, room] of rooms.entries()) {
      if (room.desktopSocketId === socket.id) {
        if (room.mobileSocketId) {
          io.to(room.mobileSocketId).emit('desktop:disconnected');
        }
        rooms.delete(roomId);
      } else if (room.mobileSocketId === socket.id) {
        room.mobileSocketId = undefined;
        io.to(room.desktopSocketId).emit('mobile:disconnected');
      }
    }
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`[FRUITS RUSH SERVER] Running on port ${PORT}`);
});
