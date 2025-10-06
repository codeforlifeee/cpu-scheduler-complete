const Room = require('../models/Room');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const createRoom = async (req, res) => {
  try {
    const { name, password } = req.body;
    const roomId = uuidv4().slice(0, 8).toUpperCase();

    let hashedPassword = null;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 12);
    }

    const room = new Room({
      roomId,
      name,
      password: hashedPassword,
      createdBy: req.user._id,
      participants: [req.user._id]
    });

    await room.save();

    res.status(201).json({
      message: 'Room created successfully',
      room: {
        id: room._id,
        roomId: room.roomId,
        name: room.name,
        hasPassword: !!password,
        createdBy: room.createdBy,
        participants: room.participants
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const joinRoom = async (req, res) => {
  try {
    const { roomId, password } = req.body;

    const room = await Room.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Check password if room has one
    if (room.password && (!password || !(await bcrypt.compare(password, room.password)))) {
      return res.status(400).json({ message: 'Invalid room password' });
    }

    // Add user to participants if not already there
    if (!room.participants.includes(req.user._id)) {
      room.participants.push(req.user._id);
      await room.save();
    }

    res.json({
      message: 'Joined room successfully',
      room: {
        id: room._id,
        roomId: room.roomId,
        name: room.name,
        createdBy: room.createdBy,
        participants: room.participants,
        processes: room.processes,
        algorithm: room.algorithm,
        parameters: room.parameters,
        results: room.results
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find({
      participants: req.user._id,
      isActive: true
    }).populate('createdBy', 'name email').sort({ updatedAt: -1 });

    res.json({ rooms });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const updates = req.body;

    const room = await Room.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (!room.participants.includes(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to update this room' });
    }

    Object.assign(room, updates);
    await room.save();

    res.json({ message: 'Room updated successfully', room });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteRoom = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only room creator can delete the room' });
    }

    room.isActive = false;
    await room.save();

    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createRoom,
  joinRoom,
  getRooms,
  updateRoom,
  deleteRoom
};
