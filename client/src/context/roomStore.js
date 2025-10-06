import { create } from 'zustand'
import axios from 'axios'
import io from 'socket.io-client'

const API_URL = import.meta.env.VITE_API_URL

const useRoomStore = create((set, get) => ({
  rooms: [],
  currentRoom: null,
  socket: null,
  processes: [],
  algorithm: 'FCFS',
  parameters: { timeQuantum: 4 },
  results: null,
  isSimulating: false,
  connectedUsers: [],

  setRooms: (rooms) => set({ rooms }),
  setCurrentRoom: (room) => set({ currentRoom: room }),
  setProcesses: (processes) => set({ processes }),
  setAlgorithm: (algorithm) => set({ algorithm }),
  setParameters: (parameters) => set({ parameters }),
  setResults: (results) => set({ results }),
  setSimulating: (isSimulating) => set({ isSimulating }),
  setConnectedUsers: (users) => set({ connectedUsers: users }),

  // Socket connection
  connectSocket: (token) => {
    const socket = io(API_URL, {
      auth: { token }
    })

    socket.on('connect', () => {
      console.log('Connected to server')
    })

    socket.on('room-state', (roomState) => {
      set({
        processes: roomState.processes || [],
        algorithm: roomState.algorithm || 'FCFS',
        parameters: roomState.parameters || { timeQuantum: 4 },
        results: roomState.results || null
      })
    })

    socket.on('processes-updated', (processes) => {
      set({ processes })
    })

    socket.on('algorithm-updated', ({ algorithm, parameters }) => {
      set({ algorithm, parameters })
    })

    socket.on('results-updated', (results) => {
      set({ results })
    })

    socket.on('simulation-started', () => {
      set({ isSimulating: true })
    })

    socket.on('simulation-stopped', () => {
      set({ isSimulating: false })
    })

    socket.on('user-joined', (data) => {
      console.log('User joined room:', data.userId)
    })

    socket.on('disconnect', () => {
      console.log('Disconnected from server')
    })

    set({ socket })
    return socket
  },

  disconnectSocket: () => {
    const { socket } = get()
    if (socket) {
      socket.disconnect()
      set({ socket: null })
    }
  },

  // Room operations
  createRoom: async (roomData) => {
    try {
      const response = await axios.post('/api/room/create', roomData)
      return { success: true, room: response.data.room }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to create room' 
      }
    }
  },

  joinRoom: async (roomId, password = '') => {
    try {
      const response = await axios.post('/api/room/join', { roomId, password })
      const room = response.data.room

      set({ currentRoom: room })

      // Join socket room
      const { socket } = get()
      if (socket) {
        socket.emit('join-room', { roomId, password })
      }

      return { success: true, room }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to join room' 
      }
    }
  },

  getRooms: async () => {
    try {
      const response = await axios.get('/api/room')
      set({ rooms: response.data.rooms })
      return { success: true }
    } catch (error) {
      return { success: false, message: 'Failed to fetch rooms' }
    }
  },

  // Real-time updates
  updateProcesses: (processes) => {
    const { socket, currentRoom } = get()
    set({ processes })

    if (socket && currentRoom) {
      socket.emit('update-processes', { 
        roomId: currentRoom.roomId, 
        processes 
      })
    }
  },

  updateAlgorithm: (algorithm, parameters = {}) => {
    const { socket, currentRoom } = get()
    set({ algorithm, parameters })

    if (socket && currentRoom) {
      socket.emit('update-algorithm', { 
        roomId: currentRoom.roomId, 
        algorithm, 
        parameters 
      })
    }
  },

  updateResults: (results) => {
    const { socket, currentRoom } = get()
    set({ results })

    if (socket && currentRoom) {
      socket.emit('simulation-results', { 
        roomId: currentRoom.roomId, 
        results 
      })
    }
  },

  startSimulation: () => {
    const { socket, currentRoom } = get()
    set({ isSimulating: true })

    if (socket && currentRoom) {
      socket.emit('start-simulation', currentRoom.roomId)
    }
  },

  stopSimulation: () => {
    const { socket, currentRoom } = get()
    set({ isSimulating: false })

    if (socket && currentRoom) {
      socket.emit('stop-simulation', currentRoom.roomId)
    }
  },

  // Cleanup
  leaveRoom: () => {
    set({ 
      currentRoom: null, 
      processes: [], 
      results: null, 
      isSimulating: false 
    })
  }
}))

export { useRoomStore }
