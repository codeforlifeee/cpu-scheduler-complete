import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRoomStore } from '../context/roomStore'
import { useAuthStore } from '../context/authStore'
import toast from 'react-hot-toast'
import { Plus, Users, Clock, Play } from 'lucide-react'

const Dashboard = () => {
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [roomName, setRoomName] = useState('')
  const [roomPassword, setRoomPassword] = useState('')
  const [joinRoomId, setJoinRoomId] = useState('')
  const [joinPassword, setJoinPassword] = useState('')

  const { rooms, getRooms, createRoom, joinRoom } = useRoomStore()
  const { user, token } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    getRooms()
  }, [])

  const handleCreateRoom = async (e) => {
    e.preventDefault()

    if (!roomName) {
      toast.error('Please enter a room name')
      return
    }

    const result = await createRoom({
      name: roomName,
      password: roomPassword || undefined
    })

    if (result.success) {
      toast.success('Room created successfully!')
      setShowCreateModal(false)
      setRoomName('')
      setRoomPassword('')
      getRooms()
      navigate(`/visualizer/${result.room.roomId}`)
    } else {
      toast.error(result.message)
    }
  }

  const handleJoinRoom = async (e) => {
    e.preventDefault()

    if (!joinRoomId) {
      toast.error('Please enter a room ID')
      return
    }

    const result = await joinRoom(joinRoomId, joinPassword)

    if (result.success) {
      toast.success('Joined room successfully!')
      setShowJoinModal(false)
      setJoinRoomId('')
      setJoinPassword('')
      getRooms()
      navigate(`/visualizer/${joinRoomId}`)
    } else {
      toast.error(result.message)
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your rooms and start visualizing CPU scheduling algorithms
        </p>
      </div>

      {/* Action Buttons */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <button
          onClick={() => setShowCreateModal(true)}
          className="card p-6 hover:shadow-lg transition-shadow duration-300 text-left"
        >
          <div className="flex items-center mb-4">
            <Plus className="w-8 h-8 text-primary-600 dark:text-primary-400" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white ml-3">
              Create Room
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-300">
            Start a new collaborative session
          </p>
        </button>

        <button
          onClick={() => setShowJoinModal(true)}
          className="card p-6 hover:shadow-lg transition-shadow duration-300 text-left"
        >
          <div className="flex items-center mb-4">
            <Users className="w-8 h-8 text-green-600 dark:text-green-400" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white ml-3">
              Join Room
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-300">
            Join an existing room with ID
          </p>
        </button>

        <Link
          to="/visualizer"
          className="card p-6 hover:shadow-lg transition-shadow duration-300 text-left"
        >
          <div className="flex items-center mb-4">
            <Play className="w-8 h-8 text-purple-600 dark:text-purple-400" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white ml-3">
              Solo Mode
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-300">
            Practice algorithms individually
          </p>
        </Link>
      </div>

      {/* Recent Rooms */}
      <div className="card">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Your Rooms
          </h2>
        </div>

        <div className="p-6">
          {rooms.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                No rooms yet. Create your first room to get started!
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {rooms.map((room) => (
                <div key={room._id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {room.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Room ID: {room.roomId} • {room.participants.length} participants
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        Created {new Date(room.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Link
                      to={`/visualizer/${room.roomId}`}
                      className="btn-primary"
                    >
                      Enter Room
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Room Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="card max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Create New Room
              </h3>

              <form onSubmit={handleCreateRoom} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Room Name
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Enter room name"
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Password (Optional)
                  </label>
                  <input
                    type="password"
                    className="input-field"
                    placeholder="Leave empty for public room"
                    value={roomPassword}
                    onChange={(e) => setRoomPassword(e.target.value)}
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Create Room
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Join Room Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="card max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Join Room
              </h3>

              <form onSubmit={handleJoinRoom} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Room ID
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Enter room ID"
                    value={joinRoomId}
                    onChange={(e) => setJoinRoomId(e.target.value.toUpperCase())}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Password (if required)
                  </label>
                  <input
                    type="password"
                    className="input-field"
                    placeholder="Enter room password"
                    value={joinPassword}
                    onChange={(e) => setJoinPassword(e.target.value)}
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowJoinModal(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Join Room
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
