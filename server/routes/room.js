const express = require('express');
const auth = require('../middleware/auth');
const { createRoom, joinRoom, getRooms, updateRoom, deleteRoom } = require('../controllers/room');

const router = express.Router();

router.use(auth); // All room routes require authentication

router.post('/create', createRoom);
router.post('/join', joinRoom);
router.get('/', getRooms);
router.put('/:roomId', updateRoom);
router.delete('/:roomId', deleteRoom);

module.exports = router;
